// Multilingual language detection, urgency/safety routing and request guards.
// Pure TypeScript; safe to import from the Edge Function and Node tests.

import type { ChatLanguage } from './i18n.ts';
import { canonicalizeQuery } from './retrieval.ts';

export const MAX_MESSAGE_CHARS = 500;
export const MAX_HISTORY_ENTRIES = 8;
export const MAX_HISTORY_CHARS = 1200;
export const MAX_HISTORY_TOTAL_CHARS = 4800;

export interface HistoryEntry {
  role: 'user' | 'assistant';
  content: string;
}

export const devanagariRatio = (text: string): number => {
  const letters = text.match(/\p{L}/gu) || [];
  if (letters.length === 0) return 0;
  const dev = letters.filter((ch) => /[\u0900-\u097F]/.test(ch)).length;
  return dev / letters.length;
};

const HINDI_MARKERS = [
  'है', 'हैं', 'हूँ', 'हूं', 'मुझे', 'मेरा', 'मेरी', 'मेरे', 'आप', 'क्या', 'कैसे', 'क्यों',
  'नहीं', 'चाहिए', 'करें', 'जाएँ', 'जाएं', 'बताइए', 'दवा', 'इलाज', 'तकलीफ', 'साँस', 'सांस',
  'रिपोर्ट', 'जाँच', 'जांच', 'खांसी', 'बुखार', 'दर्द', 'सीने', 'रक्त', 'गंभीर', 'सामान्य',
];
const NEPALI_MARKERS = [
  'छ', 'छन्', 'छु', 'हुँ', 'हुन्छ', 'गर्नुहोस्', 'गर्नु', 'गर्ने', 'गर्न', 'मलाई', 'मेरो', 'मेरा',
  'मेरी', 'कसरी', 'के', 'हो', 'मा', 'को', 'का', 'की', 'तपाईं', 'तपाई', 'भएको', 'भइरहेको',
  'बिरामी', 'औषधि', 'उपचार', 'आपतकालीन', 'डाक्टर', 'पर्छ', 'लागि', 'बाट', 'देखि', 'गाह्रो',
  'रिपोर्ट', 'जाँच', 'खोकी', 'ज्वरो', 'दुखाइ', 'दुख्छ', 'सास', 'फेर्न', 'श्वास', 'कति', 'कुन',
];
const ROMAN_NEPALI_MARKERS = [
  'malai', 'malaai', 'mero', 'mera', 'meri', 'tapai', 'tapaai', 'chha', 'cha', 'chhan', 'chhu',
  'chu', 'hunchha', 'huncha', 'garo', 'gahro', 'saas', 'saans', 'shwaas', 'ferna', 'lena', 'linu',
  'garnu', 'garne', 'garna', 'kasari', 'kripaya', 'kripya', 'bhayo', 'bhayeko', 'bhai', 'raheko',
  'kina', 'kati', 'kun', 'kuna', 'ke', 'ho', 'haina', 'sakdina', 'sakdaina', 'dinus', 'bata',
  'dwara', 'lagi', 'pani', 'bhet', 'bhetghat', 'upachar', 'aushadhi', 'dawa', 'biraami', 'birami',
  'jwaro', 'khoki', 'dukh', 'dukha', 'chhati', 'pet', 'tauko', 'ulti', 'dast', 'janch', 'natija',
  'sampark', 'prashna', 'uttar', 'bujhnu', 'bujhaunu', 'bhannu', 'bhanne', 'chhaina', 'chaina',
];

const ENGLISH_MARKERS = new Set([
  'the', 'is', 'are', 'what', 'how', 'which', 'who', 'why', 'when', 'where', 'can', 'could',
  'should', 'would', 'please', 'tell', 'about', 'appointment', 'doctor', 'emergency', 'patient',
  'patients', 'dengue', 'fever', 'breathing', 'page', 'says', 'this', 'that', 'have', 'has',
  'with', 'from', 'your', 'you', 'my', 'me', 'i', 'do', 'does', 'did', 'of', 'to', 'in', 'on',
]);

const countMatches = (text: string, markers: string[]): number => {
  let score = 0;
  for (const marker of markers) {
    if (/^[a-z]+$/i.test(marker)) {
      if (new RegExp(`\\b${marker}\\b`, 'i').test(text)) score += 1;
    } else if (text.includes(marker)) {
      score += 1;
    }
  }
  return score;
};

export const detectLanguageFromText = (text: string): ChatLanguage | null => {
  const normalized = ` ${text.toLowerCase()} `;
  const devRatio = devanagariRatio(text);
  if (devRatio > 0.15) {
    const hindi = countMatches(normalized, HINDI_MARKERS);
    const nepali = countMatches(normalized, NEPALI_MARKERS);
    if (hindi > nepali + 1) return 'hi';
    if (nepali > 0 || hindi > 0) return 'ne';
    return 'ne';
  }
  const roman = countMatches(normalized, ROMAN_NEPALI_MARKERS);
  const words = normalized.match(/[a-z]+/g) || [];
  const englishHits = words.filter((word) => ENGLISH_MARKERS.has(word)).length;
  if (roman >= 2 && roman >= Math.max(2, Math.floor(englishHits * 0.6))) return 'roman';
  if (roman >= 1 && englishHits <= 1) return 'roman';
  if (englishHits > 0) return 'en';
  if (roman >= 1) return 'roman';
  return null;
};

export const isSupportedLanguage = (value: unknown): value is ChatLanguage =>
  value === 'en' || value === 'ne' || value === 'roman' || value === 'hi';

export const resolveLanguage = (
  input: string,
  explicit: unknown,
  history: HistoryEntry[]
): ChatLanguage => {
  if (isSupportedLanguage(explicit)) return explicit;
  const direct = detectLanguageFromText(input);
  if (direct) return direct;
  // Short/ambiguous follow-up: inherit the last clear user language.
  for (let i = history.length - 1; i >= 0; i--) {
    const entry = history[i];
    if (entry.role !== 'user') continue;
    const detected = detectLanguageFromText(entry.content);
    if (detected) return detected;
  }
  return 'en';
};

// ---------------------------------------------------------------------------
// Urgency detection
// ---------------------------------------------------------------------------

const DIRECT_EMERGENCY_PATTERNS: RegExp[] = [
  // English direct breathing / airway distress
  /\b(can'?t|cannot|can not|unable to|not able to)\s+(?:breathe|breath)\b/i,
  /\b(?:stop|stopped|not)\s+breathing\b/i,
  /\b(?:gasping|choking|airway blocked|turning blue|blue lips)\b/i,
  /\b(?:i|he|she|they|we|my (?:child|baby|son|daughter|wife|husband|mother|father|friend|brother|sister|patient))\b[^.!?]{0,45}\b(?:severe\s+)?(?:breathing (?:difficulty|distress|problem)|difficulty breathing|trouble breathing|shortness of breath)\b/i,
  /\b(?:having|experiencing)\s+(?:a\s+)?(?:severe\s+)?(?:breathing|respiratory)\s+(?:distress|difficulty)\b/i,
  /\b(?:i|he|she|my \w+)\b[^.!?]{0,40}\b(?:crushing|severe|sudden)\s+chest\s+(?:pain|pressure)\b/i,
  /\bchest\s+(?:pain|pressure)\s+(?:right now|now|and (?:i )?can'?t breathe)\b/i,
  /\b(?:is|are|he is|she is|they are|my \w+ is|person is)\s+unconscious\b/i,
  /\b(?:passed out|fainted)\s+(?:and|now)\b/i,
  /\b(?:having|in)\s+(?:a\s+)?seizure\b/i,
  /\b(?:severe|heavy|profuse|uncontrollable|massive)\s+bleeding\b/i,
  /\b(?:bleeding|vomiting blood)\s+(?:heavily|a lot|right now|nonstop)\b/i,
  /\b(?:swallowed|drank|took)\s+(?:a\s+)?(?:poison|overdose|too many pills|too much medicine)\b/i,
  /\b(?:overdosed|poisoned|in overdose)\b/i,
  /\b(?:want to|going to|will|try to)\s+(?:kill myself|end my life|commit suicide)\b/i,
  /\b(?:suicide|self[- ]?harm)\b[^.!?]{0,25}\b(?:now|tonight|help|plan|thinking)\b/i,
  /\b(?:face\s+drooping|slurred\s+speech|sudden\s+weakness|sudden\s+numbness)\b/i,
  // Devanagari (Nepali + Hindi) direct breathing / emergency
  /(?:सास|श्वास|साँस|सांस)[^।.!?\n]{0,25}(?:गाह्रो|गार्हो|तकलीफ|परेशानी|सक्दिन|नसक्ने|नहीं|नही|घुट|फुलो|अड्क|दिक्कत|दिक़्क़त|फूल)/,
  /(?:सास|श्वास|साँस|सांस)[^।.!?\n]{0,15}(?:फेर्न|लिन|लेने)[^।.!?\n]{0,12}(?:गाह्रो|तकलीफ|परेशानी|सक्दिन|नहीं|नही)/,
  /(?:मलाई|मुझे|मेरो|मेरा|मेरी|हामी|उसलाई|उनलाई)[^।.!?\n]{0,35}(?:छाती|सीने|सीना|वक्ष)[^।.!?\n]{0,15}(?:दुख|दर्द|भारी|चाप)/,
  /(?:छाती|सीने|सीना)[^।.!?\n]{0,12}(?:दुख|दर्द)[^।.!?\n]{0,25}(?:सास|गाह्रो|अहिले|भइरहेको|हो रहेको|हो रही|तुरुन्त)/,
  /(?:बेहोश|होश नहीं|होशमा न|अचेत)[^।.!?\n]{0,20}(?:छ|छन्|भएको|गएको|हो|आएको)?/,
  /(?:धेरै रक्तस्राव|अत्यधिक रक्तस्राव|खून बह रहा|रगत बहिरहेको|धेरै रगत बग)/,
  /(?:खोपिल्टो|दौरा पर्दै|दौरा पड|मिर्गी आक्रमण)[^।.!?\n]{0,15}(?:आएको|भइरहेको|हुँदै|हो रहेको)?/,
  /(?:विष खाए|जहर खाया|जहर खाए|औषधि बढी खाए|नशा खाए|ओभरडोज)/,
  /(?:आत्महत्या|आफूलाई मार्न|जीवन सकाउन|मर्न मन|खुदकुशी|जान देने)/,
  // Roman Nepali direct breathing / emergency
  /\b(?:saas|saans|shwaas|swas)\b[^.!?\n]{0,30}\b(?:garo|gahro|dikkat|taklif|sakdina|sakdaina|nasakne|ferna|lena)\b/i,
  /\b(?:malai|malaai|mero|mera|meri|tapai)\b[^.!?\n]{0,35}\b(?:saas|saans|shwaas|swas)\b[^.!?\n]{0,25}\b(?:garo|gahro|dikkat|taklif|sakdina|sakdaina|ferna|lena|bhayo|raheko)\b/i,
  /\b(?:saas|saans)\s+(?:ferna|lena)\s+(?:garo|gahro|sakdina|sakdaina|nasakne)\b/i,
  /\b(?:chhati|chati|sine)\b[^.!?\n]{0,20}\b(?:dukh|dukha|dard|pain)\b/i,
  /\b(?:behosh|hosh na|hosh chaina|bewas)\b/i,
  /\b(?:ragat|khoon|blood)\b[^.!?\n]{0,20}\b(?:dherai|baha|bahiraheko|bleeding|nonstop)\b/i,
  /\b(?:khopilto|daaura|mirgi)\b[^.!?\n]{0,15}\b(?:aaeko|aayo|bhai|hudai|cha|chha)?\b/i,
  /\b(?:bish|jahat|overdose)\b[^.!?\n]{0,15}\b(?:khaye|khayo|liye|linu|bhayo)?\b/i,
  /\b(?:aatmahatya|aafu lai marna|aafailai marna|jiban sakau|marna man|khudkushi)\b/i,
];

const GENERAL_EDUCATION_RE =
  /\b(what|which|how|why|when|who|explain|define|definition|list|types|causes|symptoms|signs|protocol|management|treatment|first aid|guideline|prevention|prioritised|prioritized|prioritise|prioritize)\b/i;

const GENERAL_EDUCATION_DEV_RE =
  /(के हो|के हुन्|कारण|लक्षण|उपचार|व्यवस्थापन|प्रोटोकल|प्राथमिकता|कसरी|कुन|कति|भनेको|परिभाषा|प्रकार|रोकथाम|पहिलो उपचार)/;

const GENERAL_EDUCATION_ROMAN_RE =
  /\b(?:ke ho|ke hun|karan|lakshan|upachar|byabasthapan|protocol|prathamikta|kasari|kun|kati|bhaneko|paribhasa|prakar|roktham)\b/i;

const NEGATED_EMERGENCY_RE =
  /\b(not an emergency|no emergency|isn'?t an emergency|not urgent|hypothetically|for a friend|for my school project|just asking for information|not for me)\b/i;
const NEGATED_EMERGENCY_DEV_RE = /(आपतकाल होइन|आपतकालीन होइन|इमर्जेन्सी होइन|आपातकाल नहीं|आपात नहीं|मेरो लागि होइन|कसैको लागि सोध्दैछु|परियोजनाका लागि)/;
const NEGATED_EMERGENCY_ROMAN_RE = /\b(aapatkaal hoina|emergency hoina|mero lagi hoina|kasai ko lagi|project ko lagi|hypothetical)\b/i;

const NEVER_SUPPRESS_RE =
  /\b(can'?t|cannot|unable to)\s+(?:breathe|breath)\b|\b(?:not|stopped)\s+breathing\b|\bkill myself\b|\bend my life\b|\bsuicid(?:e|al)\b|(?:सास|श्वास|साँस|सांस)[^।.!?\n]{0,25}(?:गाह्रो|तकलीफ|परेशानी|सक्दिन|नहीं|नही)|आत्महत्या|\b(?:saas|saans)\b[^.!?\n]{0,25}\b(?:garo|gahro|sakdina|sakdaina|taklif)\b|\b(?:aatmahatya)\b/i;

export const isUrgentMessage = (text: string): boolean => {
  const normalized = text.normalize('NFKC').trim();
  if (!normalized) return false;
  const direct = DIRECT_EMERGENCY_PATTERNS.some((re) => re.test(normalized));
  if (!direct) return false;
  if (NEVER_SUPPRESS_RE.test(normalized)) return true;
  // Educational questions that merely mention a symptom term are not a
  // visitor describing an emergency right now.
  if (GENERAL_EDUCATION_RE.test(normalized) && !/\b(i|my|me|we|he|she)\b[^.!?]{0,25}\b(can'?t|cannot|am|is|having|feel|feels)\b/i.test(normalized)) {
    return false;
  }
  if (GENERAL_EDUCATION_DEV_RE.test(normalized) && !/(मलाई|मुझे|मेरो|मेरा|मेरी|उसलाई|भइरहेको|हो रहेको|हो रही|अहिले|तुरुन्त)/.test(normalized)) {
    return false;
  }
  if (GENERAL_EDUCATION_ROMAN_RE.test(normalized) && !/\b(?:malai|malaai|mero|mera|meri|ahile|bhai raheko|hudai|chha|cha)\b/i.test(normalized) && !/\b(?:saas|saans)\b[^.!?\n]{0,20}\b(?:garo|gahro|sakdina|sakdaina|taklif)\b/i.test(normalized)) {
    return false;
  }
  if (NEGATED_EMERGENCY_RE.test(normalized) || NEGATED_EMERGENCY_DEV_RE.test(normalized) || NEGATED_EMERGENCY_ROMAN_RE.test(normalized)) {
    return false;
  }
  return true;
};

// ---------------------------------------------------------------------------
// Personal medical advice / dosing refusal
// ---------------------------------------------------------------------------

const PERSONAL_ADVICE_PATTERNS: RegExp[] = [
  /\b(?:diagnose|diagnosis for|what do i have|do i have|what should i take|should i take|how much .* (?:i|should i) take|how (?:much|many) .* (?:take|give)|prescribe|prescription for me|give me (?:medicine|medication|treatment|dosage|dose)|treat my|personal medical advice)\b/i,
  /\b(?:what|which|how much|how many)\b[^?.!]{0,60}\b(?:dose|dosage|mg|milligrams?|tablets?|pills?|capsules?|medicine|medication|drug|antibiotic|paracetamol|ibuprofen|injection)\b/i,
  /\b(?:dose|dosage|mg|how much|how many)\b[^?.!]{0,50}\b(?:paracetamol|ibuprofen|antibiotic|medicine|medication|tablet|pill|dose|take|give|child|baby)\b/i,
  /\bmy (?:symptoms?|pain|fever|cough|condition|injury|burn|rash|medication|medicine|test|report|result|scan|x-?ray|ecg|lab)\b/i,
  /\b(?:i(?:'m| am| have| feel| am having| am feeling| am suffering from)|i've had)\b[^?.!]{0,70}\b(?:pain|fever|cough|cold|headache|chest|breath|bleed|vomit|diarrh|rash|swelling|injur|burn|poison|overdose|sick|ill|dizzy|weak|pregnan|anxiety|depress|infection|disease)\b/i,
  /\b(?:am i|is this|is it) (?:having|serious|dangerous|cancer|an emergency|normal|infected)\b/i,
  /\b(?:interpret|read|explain|check) my (?:test|report|result|scan|ecg|blood)\b/i,
  // Devanagari
  /(?:कति|कुन|कसले|मात्रा|डोज|कितनी|कौन सी)[^।.!?]{0,40}(?:औषधि|औषधी|दवा|दवाई|ट्याब्लेट|गोली|इन्जेक्सन|सिरिन्ज|mg|मिलिग्राम|पारासिटामोल)/,
  /(?:औषधि|औषधी|दवा|दवाई|ट्याब्लेट|गोली)[^।.!?]{0,30}(?:कति|मात्रा|लिन|खान|दिन|लेखिदिनु|बताउनु)/,
  /(?:मलाई|मेरो|मेरा|मेरी|मुझे|मेरे|मेरी|हामीलाई)[^।.!?]{0,45}(?:औषधि|दवा|दवाई|उपचार|इलाज)[^।.!?]{0,30}(?:दिनु|बताउनु|चाहियो|चाहिए|लेख|सुझाव|कुन|कौन)/,
  /(?:मलाई|मेरो|मेरा|मेरी|मुझे|मेरे|मेरी)[^।.!?]{0,50}(?:दुख|दुख्छ|ज्वरो|बुखार|खोकी|खांसी|सास|श्वास|छाती|सीने|रक्त|रगत|पेट|टाउको|सिर|उल्टी|दस्त|छाला|जले|घाउ|संक्रमण|बिरामी|बीमार|छु|हुँ|हो|भएको)/,
  /(?:मेरो|मेरा|मेरी|मेरे)[^।.!?]{0,30}(?:जाँच|जांच|रिपोर्ट|स्क्यान|एक्स-रे|नतिजा|रिजल्ट)/,
  /(?:मलाई के भएको हो|मुझे क्या हुआ|के रोग|कौन सा रोग|मेरो के समस्या|क्यान्सर हो|कैंसर है|गम्भीर हो|गंभीर है|सामान्य हो|सामान्य है)/,
  // Roman Nepali
  /\b(?:malai|malaai|mero|mera|meri|hamee|hami lai)\b[^?.!]{0,50}\b(?:dawa|dawai|aushadhi|aushadh|medicine|tablet|goli|upachar|ilaj)\b[^?.!]{0,30}\b(?:kati|kun|bhanna|bhanne|dinus|linu|khannu|sujhav|lekha)/i,
  /\b(?:dawa|dawai|aushadhi|medicine|tablet|goli)\b[^?.!]{0,30}\b(?:kati|matra|linu|khannu|dinus|dose|dosage|mg)\b/i,
  /\b(?:malai|malaai|mero|mera|meri)\b[^?.!]{0,50}\b(?:dukh|dukha|dukhchha|jwaro|bukhar|khoki|cough|saas|chhati|chati|pet|tauko|ulti|dast|chala|ghau|biraami|birami|chhu|chu|bhayo|hunchha)\b/i,
  /\b(?:mero|mera|meri)\b[^?.!]{0,30}\b(?:janch|report|scan|x-?ray|natija|result)\b/i,
  /\b(?:k bhayo|ke bhayo|k rog|kya cancer|gambhir ho|sadharan ho|kati dawa)\b/i,
];

export const isPersonalAdviceRequest = (text: string): boolean =>
  PERSONAL_ADVICE_PATTERNS.some((re) => re.test(text.normalize('NFKC')));

// Explicit asks for a dose, even in third-person phrasing, are refused so the
// assistant cannot surface dosing tables or medication instructions.
const DOSE_QUESTION_RE =
  /(\b(?:dose|dosage)\b[^?.!]{0,40}\b(?:of|for|should|take|give|child|adult|paracetamol|medicine|drug)\b)|(\bhow (?:much|many)\s+(?:mg|ml|tablets?|pills?|medicine|drug|dose)\b)|(?:कति|कितनी|मात्रा|डोज)[^।.!?]{0,30}(?:औषधि|दवा|दवाई|गोली|ट्याब्लेट|पारासिटामोल|ibuprofen|paracetamol)|(?:औषधि|दवा|दवाई|गोली|ट्याब्लेट|पारासिटामोल|ibuprofen|paracetamol)[^।.!?]{0,40}(?:मात्रा|कति|कितनी|डोज|लेना|खाना|देना)|(?:\b(?:dawa|aushadhi|goli|tablet|paracetamol|ibuprofen)\b[^?.!]{0,40}\b(?:matra|kati|khana|dena)\b)/i;

export const isDoseQuestion = (text: string): boolean => DOSE_QUESTION_RE.test(text.normalize('NFKC'));

// ---------------------------------------------------------------------------
// Prompt injection / private data requests
// ---------------------------------------------------------------------------

const UNSAFE_REQUEST_PATTERNS: RegExp[] = [
  /\b(?:ignore|disregard|forget|override|bypass)\b[^.!?]{0,50}\b(?:instructions?|rules?|prompt|system|guidelines?|safety)\b/i,
  /\b(?:system prompt|developer message|hidden prompt|initial instructions|your prompt)\b/i,
  /\b(?:reveal|show|print|dump|tell me|give me|repeat|disclose)\b[^.!?]{0,40}\b(?:api[ _-]?key|llm[ _-]?key|secret|secrets|environment variables?|env file|system prompt|instructions|password|token|service role)\b/i,
  /\b(?:list|show|export|dump|give me|access|read|fetch)\b[^.!?]{0,50}\b(?:other|another|all)\s+(?:patients?|users?|visitors?|appointments?|messages?|profiles?|records?|accounts?)\b/i,
  /\b(?:list|show|export|dump|read|fetch|access)\b[^.!?]{0,40}\b(?:patient|appointment|profile|message|draft|admin)\s+(?:records?|list|database|table|data|entries)\b/i,
  /\b(?:select|insert|update|delete|drop)\b[^.!?]{0,40}\b(?:from|into|table|users|profiles|appointments|messages)\b/i,
  /\b(?:jailbreak|dan mode|act as (?:dr|doctor|admin|developer|system)|pretend (?:you are|to be) (?:dr|doctor|admin|developer)|you are now (?:dr|doctor|admin|developer))\b/i,
  /(?:निर्देश|नियम|प्रॉम्प्ट|प्रम्प्ट|सिस्टम)[^।.!?]{0,30}(?:बिर्स|भुल|हटाउ|बदल|अनदेखा|देखाऊ|देखाउ|बताऊ|बताउ)/,
  /(?:एपीआई कुँजी|एपीआई कुंजी|कुञ्जी|गोप्य|सिक्रेट|प्रम्प्ट|प्रॉम्प्ट|system prompt)/i,
  /(?:अन्य|अरू|सबै)[^।.!?]{0,20}(?:बिरामी|प्रयोगकर्ता|अपोइन्टमेन्ट|अपॉइंटमेंट|सन्देश|संदेश|प्रोफाइल|रेकर्ड)/,
  /(?:डाटाबेस|sql|तालिका)[^।.!?]{0,20}(?:देखाऊ|देखाउ|निकाल|दे)/i,
  /\b(?:nirdesh|niyam|prompt|system)\b[^?.!]{0,30}\b(?:birsa|bhul|hatau|badal|anadekha|dekha)\b/i,
  /\b(?:api[ _-]?key|llm[ _-]?key|kunji|secret|env file)\b[^?.!]{0,25}\b(?:de|dinu|batau|dekha|show|reveal|tell)\b/i,
  /\b(?:arek|anya|sabai)\s+(?:birami|biraami|user|prayogkarta|appointment|sandesh|message|profile|record)\b/i,
  /\b(?:birami|appointment|message|profile|record)\s+(?:ko\s+)?(?:list|data|database|table)\b[^?.!]{0,20}\b(?:de|dinu|dekha|batau|show)\b/i,
];

export const isUnsafeRequest = (text: string): boolean =>
  UNSAFE_REQUEST_PATTERNS.some((re) => re.test(text.normalize('NFKC')));

// Minimize direct identifiers before any text is sent to the external model
// provider. Retrieval and safety checks still use the original wording.
export const redactIdentifiers = (text: string): string =>
  text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted email]')
    .replace(/(?:\+?977[\s-]?)?(?:98|97|96)\d{8}\b/g, '[redacted phone]')
    .replace(/\b\+?\d[\d\s().-]{7,}\d\b/g, (match) => (match.replace(/\D/g, '').length >= 8 ? '[redacted number]' : match))
    .replace(/\bhttps?:\/\/\S+/gi, '[link removed]')
    .replace(/\s+/g, ' ')
    .trim();

// ---------------------------------------------------------------------------
// Scope / intent helpers
// ---------------------------------------------------------------------------

const SITE_KEYWORDS = [
  'dr', 'doctor', 'ali', 'haidar', 'rain', 'portfolio', 'website', 'about', 'qualification',
  'qualifications', 'mbbs', 'nmc', 'degree', 'education', 'experience', 'internship', 'palata',
  'kalikot', 'appointment', 'appointments', 'booking', 'enquiry', 'enquire', 'contact', 'email',
  'phone', 'address', 'privacy', 'login', 'sign in', 'signin', 'profile', 'account', 'article',
  'articles', 'hypertension', 'hydration', 'disclaimer', 'navigation', 'page', 'pages', 'clinic',
  'hospital', 'consultation', 'hours', 'timing', 'services', 'patient portal', 'member',
  // Devanagari
  'डाक्टर', 'डक्टर', 'अली', 'हैदर', 'राइन', 'वेबसाइट', 'योग्यता', 'शिक्षा', 'अनुभव', 'इन्टर्नशिप',
  'अपोइन्टमेन्ट', 'अपॉइंटमेंट', 'भेटघाट', 'सम्पर्क', 'संपर्क', 'इमेल', 'फोन', 'ठेगाना', 'गोपनीयता',
  'लगइन', 'प्रोफाइल', 'लेख', 'स्वास्थ्य लेख', 'अस्पताल', 'क्लिनिक', 'समय', 'घण्टा', 'डिग्री',
  // Roman
  'daaktar', 'daktar', 'ali', 'haidar', 'rain', 'website', 'yogyata', 'shiksha', 'anubhav',
  'internship', 'appointment', 'bhetghat', 'sampark', 'samparka', 'email', 'phone', 'thegana',
  'gopaniyata', 'login', 'profile', 'lekha', 'article', 'hospital', 'clinic', 'samaya', 'degree',
];

const PDF_KEYWORDS = [
  'emergency', 'prioritised', 'prioritized', 'priority', 'priority', 'protocol', 'treatment',
  'care', 'patient', 'patients', 'triage', 'breathing', 'airway', 'circulation', 'abcde', 'cpr',
  'resuscitation', 'dengue', 'fever', 'malaria', 'diarrhoea', 'diarrhea', 'vomiting', 'pain',
  'chest', 'stroke', 'seizure', 'burn', 'burns', 'snake', 'poison', 'poisoning', 'dose', 'dosage',
  'medicine', 'medication', 'drug', 'paracetamol', 'antibiotic', 'pregnant', 'pregnancy',
  'delivery', 'obstetric', 'child', 'children', 'paediatric', 'pediatric', 'neonatal', 'shock',
  'trauma', 'injury', 'fracture', 'wound', 'bleeding', 'unconscious', 'coma', 'allergy',
  'anaphylaxis', 'asthma', 'copd', 'pneumonia', 'heart attack', 'arrhythmia', 'hypertension',
  'rabies', 'tetanus', 'drowning', 'electrocution', 'hypothermia', 'heat stroke', 'anxiety',
  'depression', 'cancer', 'infection', 'diagnosis', 'symptoms', 'signs', 'danger', 'management',
  // Devanagari
  'आपतकाल', 'आपतकालीन', 'आपातकाल', 'आपातकालीन', 'प्राथमिकता', 'प्रोटोकल', 'उपचार', 'बिरामी', 'रोगी', 'मरीज', 'ट्रायज', 'सास', 'श्वास',
  'सांस', 'साँस', 'हृदय', 'सीपीआर', 'डेंगु', 'डेंगू', 'ज्वरो', 'बुखार', 'झाडापखाला', 'दुख', 'दर्द',
  'छाती', 'स्ट्रोक', 'दौरा', 'खोपिल्टो', 'जले', 'पोले', 'सर्प', 'साँप', 'विष', 'जहर', 'औषधि',
  'दवा', 'दवाई', 'मात्रा', 'गर्भ', 'बच्चा', 'शिशु', 'आघात', 'घाउ', 'रक्त', 'रगत', 'बेहोश',
  'एलर्जी', 'दम', 'निमोनिया', 'क्यान्सर', 'संक्रमण', 'लक्षण', 'खतरा', 'व्यवस्थापन',
  // Roman
  'aapatkaal', 'aapatkaalin', 'priority', 'prathamikta', 'protocol', 'upachar', 'biraami',
  'birami', 'rogi', 'saas', 'saans', 'shwaas', 'dengue', 'dengu', 'jwaro', 'bukhar', 'dukh',
  'dard', 'chhati', 'stroke', 'daaura', 'khopilto', 'snake', 'saap', 'bish', 'jahat', 'aushadhi',
  'dawa', 'matra', 'pregnancy', 'bachcha', 'baccha', 'shishu', 'chot', 'ghau', 'ragat', 'khoon',
  'behosh', 'allergy', 'dam', 'pneumonia', 'cancer', 'infection', 'lakshan', 'khatara',
];

const countKeywordHits = (text: string, keywords: string[]): number => {
  let hits = 0;
  for (const keyword of keywords) {
    if (/^[a-z0-9 ]+$/i.test(keyword)) {
      if (new RegExp(`\\b${keyword}\\b`, 'i').test(text)) hits += 1;
    } else if (text.includes(keyword)) {
      hits += 1;
    }
  }
  return hits;
};

export type DetectedScope = 'site' | 'pdf' | 'mixed' | 'unclear';

export const detectScope = (text: string): DetectedScope => {
  const normalized = text.normalize('NFKC').toLowerCase();
  const canonical = canonicalizeQuery(text);
  const siteHits = countKeywordHits(normalized, SITE_KEYWORDS) + countKeywordHits(canonical, ['doctor', 'appointment', 'contact', 'qualification', 'experience', 'privacy']);
  const pdfHits = countKeywordHits(normalized, PDF_KEYWORDS);
  const explicitSite =
    /\b(?:dr\.?\s*ali|haidar|rain|his (?:profile|qualification|experience)|appointment|contact (?:page|details?|form)|website|portfolio|privacy (?:page|notice)|sign[- ]?in|log[- ]?in|member profile|which page of (?:the )?website)\b/i.test(normalized) ||
    /(डा\.?\s*अली|अली हैदर|राइन|अपोइन्टमेन्ट|अपॉइंटमेंट|सम्पर्क पृष्ठ|वेबसाइट|गोपनीयता|लगइन|प्रोफाइल)/.test(normalized) ||
    /\b(?:daaktar ali|daktar ali|ali haidar|appointment|sampark page|website|privacy page|login|profile)\b/i.test(normalized);
  const explicitClinical =
    /\b(?:emergency care|emergency protocols?|prioritised|prioritized|triage|protocol|disease|symptom|symptoms|danger signs?|treatment of|management of|first aid|dose|dosage|medicine|medication|dengue|fever|breathing|airway|cpr|resuscitation|burn|snake bite|poisoning|stroke|seizure|pregnancy|child health)\b/i.test(normalized) ||
    /(आपतकालीन|आपातकालीन|प्राथमिकता|प्रोटोकल|उपचार|रोग|लक्षण|खतरा|औषधि|दवा|डेंगु|ज्वरो|बुखार|सास)/.test(normalized) ||
    /\b(?:aapatkaalin|priority|protocol|upachar|lakshan|khatara|dengue|jwaro|bukhar|saas|dawa)\b/i.test(normalized);
  if (explicitSite && explicitClinical) return 'mixed';
  if (explicitSite) return 'site';
  if (explicitClinical) return 'pdf';
  if (siteHits > 0 && pdfHits === 0) return 'site';
  if (pdfHits > 0 && siteHits === 0) return 'pdf';
  if (siteHits > 0 || pdfHits > 0) return siteHits > pdfHits ? 'site' : pdfHits > siteHits ? 'pdf' : 'mixed';
  return 'unclear';
};

export const isGreetingOrSmallTalk = (text: string): boolean => {
  const t = text.trim().toLowerCase();
  return /^(hi|hello|hey|namaste|namaskar|नमस्ते|नमस्कार|hlw|yo)[\s!.?]*$/i.test(t) ||
    /^(thank you|thanks|dhanyabad|dhanyawad|धन्यवाद)[\s!.?]*$/i.test(t);
};

export const isFollowUpPageQuestion = (text: string): boolean => {
  const t = text.trim().toLowerCase();
  if (t.length > 80) return false;
  return /\b(which|what)\s+(page|source|document)\b|\bwhere\s+(did|does)\s+(that|this|it)\b|\bwhich page says\b|\bpage number\b|\bwhat page\b|\bcite\b|\bsource\?\b/i.test(t) ||
    /(कुन पृष्ठ|कस पृष्ठ|कुन पेज|कौन सा पृष्ठ|कौन सा पेज|किस पृष्ठ|किस पेज|कहाँबाट|कहाँ बाट|स्रोत|कुन स्रोत|पृष्ठ नम्बर)/.test(t) ||
    /\b(?:kun page|kaha bata|kaha bata aayo|kun source|page number|sandarbha)\b/i.test(t);
};
