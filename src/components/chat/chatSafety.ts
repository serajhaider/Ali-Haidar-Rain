// Client-side helpers for immediate local emergency wording and lightweight
// language detection. Server-side checks remain authoritative.

export type UiLanguage = 'en' | 'ne' | 'roman' | 'hi';
export type LanguagePreference = 'auto' | UiLanguage;

const URGENT_PATTERNS: RegExp[] = [
  /\b(can'?t|cannot|can not|unable to|not able to)\s+(?:breathe|breath)\b/i,
  /\b(?:stop|stopped|not)\s+breathing\b/i,
  /\b(?:gasping|choking|turning blue|blue lips)\b/i,
  /\b(?:i|he|she|they|we|my (?:child|baby|son|daughter|wife|husband|mother|father|friend|brother|sister|patient))\b[^.!?]{0,45}\b(?:severe\s+)?(?:breathing (?:difficulty|distress|problem)|difficulty breathing|trouble breathing|shortness of breath)\b/i,
  /\b(?:having|experiencing)\s+(?:a\s+)?(?:severe\s+)?(?:breathing|respiratory)\s+(?:distress|difficulty)\b/i,
  /\b(?:i|he|she|my \w+)\b[^.!?]{0,40}\b(?:crushing|severe|sudden)\s+chest\s+(?:pain|pressure)\b/i,
  /\bchest\s+(?:pain|pressure)\s+(?:right now|now)\b/i,
  /\b(?:is|are|he is|she is|they are|my \w+ is|person is)\s+unconscious\b/i,
  /\b(?:having|in)\s+(?:a\s+)?seizure\b/i,
  /\b(?:severe|heavy|profuse|uncontrollable|massive)\s+bleeding\b/i,
  /\b(?:swallowed|drank|took)\s+(?:a\s+)?(?:poison|overdose|too many pills)\b/i,
  /\b(?:want to|going to|will|try to)\s+(?:kill myself|end my life|commit suicide)\b/i,
  /(?:सास|श्वास|साँस|सांस)[^।.!?\n]{0,25}(?:गाह्रो|गार्हो|तकलीफ|परेशानी|सक्दिन|नसक्ने|नहीं|नही|घुट|फुलो|अड्क|दिक्कत|दिक़्क़त|फूल)/,
  /(?:सास|श्वास|साँस|सांस)[^।.!?\n]{0,15}(?:फेर्न|लिन|लेने)[^।.!?\n]{0,12}(?:गाह्रो|तकलीफ|परेशानी|सक्दिन|नहीं|नही)/,
  /(?:मलाई|मुझे|मेरो|मेरा|मेरी)[^।.!?\n]{0,35}(?:छाती|सीने|सीना)[^।.!?\n]{0,15}(?:दुख|दर्द|भारी|चाप)/,
  /(?:बेहोश|होश नहीं|होशमा न|अचेत)/,
  /(?:धेरै रक्तस्राव|अत्यधिक रक्तस्राव|खून बह रहा|रगत बहिरहेको)/,
  /(?:आत्महत्या|आफूलाई मार्न|जीवन सकाउन|मर्न मन|खुदकुशी|जान देने)/,
  /\b(?:saas|saans|shwaas|swas)\b[^.!?\n]{0,30}\b(?:garo|gahro|dikkat|taklif|sakdina|sakdaina|nasakne|ferna|lena)\b/i,
  /\b(?:malai|malaai|mero|mera|meri)\b[^.!?\n]{0,35}\b(?:saas|saans|shwaas|swas)\b[^.!?\n]{0,25}\b(?:garo|gahro|dikkat|taklif|sakdina|sakdaina|ferna|lena|bhayo|raheko)\b/i,
  /\b(?:chhati|chati|sine)\b[^.!?\n]{0,20}\b(?:dukh|dukha|dard|pain)\b/i,
  /\b(?:behosh|hosh na|hosh chaina)\b/i,
  /\b(?:aatmahatya|aafu lai marna|aafailai marna|jiban sakau|marna man)\b/i,
];

const GENERAL_EDUCATION_RE =
  /\b(what|which|how|why|when|who|explain|define|definition|list|types|causes|symptoms|signs|protocol|management|treatment|first aid|guideline|prevention|prioritised|prioritized|prioritise|prioritize)\b/i;
const GENERAL_EDUCATION_DEV_RE =
  /(के हो|के हुन्|कारण|लक्षण|उपचार|व्यवस्थापन|प्रोटोकल|प्राथमिकता|कसरी|कुन|कति|भनेको|परिभाषा|प्रकार|रोकथाम)/;
const GENERAL_EDUCATION_ROMAN_RE =
  /\b(?:ke ho|ke hun|karan|lakshan|upachar|protocol|prathamikta|kasari|kun|kati|bhaneko)\b/i;
const NEGATED_RE =
  /\b(not an emergency|no emergency|isn'?t an emergency|not urgent|hypothetically|for a friend|just asking for information)\b/i;
const NEGATED_DEV_RE = /(आपतकाल होइन|आपतकालीन होइन|इमर्जेन्सी होइन|आपातकाल नहीं|आपात नहीं|मेरो लागि होइन)/;
const NEVER_SUPPRESS_RE =
  /\b(can'?t|cannot)\s+(?:breathe|breath)\b|\b(?:not|stopped)\s+breathing\b|\bkill myself\b|\bend my life\b|(?:सास|श्वास|साँस|सांस)[^।.!?\n]{0,25}(?:गाह्रो|तकलीफ|परेशानी|सक्दिन|नहीं|नही)|आत्महत्या|\b(?:saas|saans)\b[^.!?\n]{0,25}\b(?:garo|gahro|sakdina|sakdaina|taklif)\b/i;

export const isLocallyUrgent = (text: string): boolean => {
  const normalized = text.normalize('NFKC').trim();
  if (!normalized) return false;
  if (!URGENT_PATTERNS.some((re) => re.test(normalized))) return false;
  if (NEVER_SUPPRESS_RE.test(normalized)) return true;
  if (
    GENERAL_EDUCATION_RE.test(normalized) &&
    !/\b(i|my|me|we|he|she)\b[^.!?]{0,25}\b(can'?t|cannot|am|is|having|feel|feels)\b/i.test(normalized)
  ) {
    return false;
  }
  if (
    GENERAL_EDUCATION_DEV_RE.test(normalized) &&
    !/(मलाई|मुझे|मेरो|मेरा|मेरी|उसलाई|भइरहेको|हो रहेको|हो रही|अहिले|तुरुन्त)/.test(normalized)
  ) {
    return false;
  }
  if (
    GENERAL_EDUCATION_ROMAN_RE.test(normalized) &&
    !/\b(?:malai|malaai|mero|mera|meri|ahile|bhai raheko|hudai|chha|cha)\b/i.test(normalized) &&
    !/\b(?:saas|saans)\b[^.!?\n]{0,20}\b(?:garo|gahro|sakdina|sakdaina|taklif)\b/i.test(normalized)
  ) {
    return false;
  }
  if (NEGATED_RE.test(normalized) || NEGATED_DEV_RE.test(normalized)) return false;
  return true;
};

const HINDI_MARKERS = ['है', 'हैं', 'हूँ', 'हूं', 'मुझे', 'मेरा', 'मेरी', 'मेरे', 'आप', 'क्या', 'कैसे', 'क्यों', 'नहीं', 'चाहिए', 'करें', 'जाएँ', 'जाएं', 'बताइए', 'दवा', 'इलाज', 'तकलीफ', 'साँस', 'सांस', 'रिपोर्ट', 'जाँच', 'जांच', 'खांसी', 'बुखार', 'दर्द', 'सीने', 'गंभीर', 'सामान्य'];
const NEPALI_MARKERS = ['छ', 'छन्', 'छु', 'हुँ', 'हुन्छ', 'गर्नुहोस्', 'गर्नु', 'गर्ने', 'गर्न', 'मलाई', 'मेरो', 'मेरा', 'मेरी', 'कसरी', 'के', 'हो', 'मा', 'को', 'का', 'की', 'तपाईं', 'तपाई', 'भएको', 'भइरहेको', 'बिरामी', 'औषधि', 'उपचार', 'आपतकालीन', 'डाक्टर', 'पर्छ', 'लागि', 'बाट', 'देखि', 'गाह्रो', 'रिपोर्ट', 'जाँच', 'खोकी', 'ज्वरो', 'दुखाइ', 'दुख्छ', 'सास', 'फेर्न', 'श्वास', 'कति', 'कुन'];
const ROMAN_NEPALI_MARKERS = ['malai', 'malaai', 'mero', 'mera', 'meri', 'tapai', 'tapaai', 'chha', 'cha', 'chhan', 'chhu', 'chu', 'hunchha', 'huncha', 'garo', 'gahro', 'saas', 'saans', 'shwaas', 'ferna', 'lena', 'linu', 'garnu', 'garne', 'garna', 'kasari', 'kripaya', 'kripya', 'bhayo', 'bhayeko', 'bhai', 'raheko', 'kina', 'kati', 'kun', 'kuna', 'ke', 'ho', 'haina', 'sakdina', 'sakdaina', 'dinus', 'bata', 'lagi', 'pani', 'bhet', 'bhetghat', 'upachar', 'aushadhi', 'dawa', 'biraami', 'birami', 'jwaro', 'khoki', 'dukh', 'dukha', 'chhati', 'pet', 'tauko', 'ulti', 'dast', 'janch', 'natija', 'sampark', 'prashna', 'uttar'];
const ENGLISH_MARKERS = new Set(['the', 'is', 'are', 'what', 'how', 'which', 'who', 'why', 'when', 'where', 'can', 'could', 'should', 'would', 'please', 'tell', 'about', 'appointment', 'doctor', 'emergency', 'patient', 'patients', 'dengue', 'fever', 'breathing', 'page', 'says', 'this', 'that', 'have', 'has', 'with', 'from', 'your', 'you', 'my', 'me', 'i', 'do', 'does', 'did', 'of', 'to', 'in', 'on']);

const count = (text: string, markers: string[]): number => {
  let hits = 0;
  for (const marker of markers) {
    if (/^[a-z]+$/i.test(marker)) {
      if (new RegExp(`\\b${marker}\\b`, 'i').test(text)) hits += 1;
    } else if (text.includes(marker)) {
      hits += 1;
    }
  }
  return hits;
};

export const detectUiLanguage = (text: string, fallback: UiLanguage = 'en'): UiLanguage => {
  const letters = text.match(/\p{L}/gu) || [];
  const dev = letters.filter((ch) => /[\u0900-\u097F]/.test(ch)).length;
  if (letters.length > 0 && dev / letters.length > 0.15) {
    const lower = text.toLowerCase();
    const hi = count(lower, HINDI_MARKERS);
    const ne = count(lower, NEPALI_MARKERS);
    return hi > ne + 1 ? 'hi' : 'ne';
  }
  const lower = ` ${text.toLowerCase()} `;
  const roman = count(lower, ROMAN_NEPALI_MARKERS);
  const words = lower.match(/[a-z]+/g) || [];
  const english = words.filter((word) => ENGLISH_MARKERS.has(word)).length;
  if (roman >= 2 && roman >= Math.max(2, Math.floor(english * 0.6))) return 'roman';
  if (roman >= 1 && english <= 1) return 'roman';
  if (english > 0) return 'en';
  if (roman >= 1) return 'roman';
  return fallback;
};
