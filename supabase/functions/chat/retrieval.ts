// Retrieval, multilingual normalization and citation helpers for the chat
// Edge Function. Kept free of Deno-specific globals so the logic can be
// unit-tested with Node.

import { PDF_CORPUS_META, PDF_PASSAGES, type PdfPassage } from './corpus.ts';
import { SITE_PASSAGES, type SitePassage } from './site-corpus.ts';

export const TOP_K = 5;
export const MAX_CONTEXT_CHARS = 4600;

export type ChatScope = 'all' | 'pdf' | 'site' | 'mixed';
export type CorpusScope = 'all' | 'pdf' | 'site';

export interface UnifiedPassage {
  id: string;
  source: 'pdf' | 'site';
  sourceType: 'pdf' | 'site';
  documentId: string;
  documentVersion: string;
  page?: number;
  printedPage?: string | null;
  section: string;
  title: string;
  text: string;
  route?: string;
  url?: string;
  extractionMethod: string;
  reviewStatus: string;
  audience: 'public_education' | 'approved_site';
  contributingPages: number[];
}

const fromPdf = (p: PdfPassage): UnifiedPassage => ({
  id: p.id,
  source: 'pdf',
  sourceType: 'pdf',
  documentId: p.documentId,
  documentVersion: p.documentVersion,
  page: p.page,
  printedPage: p.printedPage ?? null,
  section: p.section || 'Emergency Health Service Package',
  title: p.title,
  text: p.text,
  extractionMethod: p.extractionMethod,
  reviewStatus: p.reviewStatus,
  audience: 'public_education',
  contributingPages: p.contributingPages?.length ? p.contributingPages : [p.page],
});

const fromSite = (p: SitePassage): UnifiedPassage => ({
  id: p.id,
  source: 'site',
  sourceType: 'site',
  documentId: 'website',
  documentVersion: 'current-public-site',
  section: p.title,
  title: p.title,
  text: p.text,
  route: p.route,
  url: p.url,
  extractionMethod: 'approved_site_content',
  reviewStatus: 'approved_public_content',
  audience: 'approved_site',
  contributingPages: [],
});

// Only reviewed, explicitly public-education PDF passages are exposed to
// retrieval. Clinical-internal passages, figure/dosing material and
// quarantined extraction artefacts are never searched for public answers.
export const PUBLIC_PDF_PASSAGES: UnifiedPassage[] = PDF_PASSAGES
  .filter((p) => p.audience === 'public_education' && p.reviewStatus !== 'quarantined')
  .map(fromPdf);

export const APPROVED_SITE_PASSAGES: UnifiedPassage[] = SITE_PASSAGES.map(fromSite);

export const RETRIEVABLE_PASSAGES: UnifiedPassage[] = [
  ...PUBLIC_PDF_PASSAGES,
  ...APPROVED_SITE_PASSAGES,
];

// Small, reviewable terminology map used to search the English PDF from
// Nepali / Hindi / Roman Nepali wording without creating new clinical facts.
export interface TerminologyEntry {
  canonical: string;
  aliases: string[];
}

export const TERMINOLOGY_MAP: TerminologyEntry[] = [
  { canonical: 'emergency', aliases: ['emergency', 'emergencies', 'aapatkaal', 'aapatkaalin', 'aapatkal', 'aapatkalin', 'आपतकाल', 'आपतकालीन', 'आपातकाल', 'आपातकालीन', 'इमर्जेन्सी', 'इमरजेंसी'] },
  { canonical: 'priority', aliases: ['priority', 'prioritise', 'prioritised', 'prioritize', 'prioritized', 'prioritisation', 'prioritization', 'triage', 'प्राथमिकता', 'प्राथमिकताको', 'अग्राधिकार', 'prachamikta', 'prathamikta', 'prachamikataa'] },
  { canonical: 'patient', aliases: ['patient', 'patients', 'बिरामी', 'रोगी', 'बिरामीहरू', 'बिरामीको', 'मरीज', 'मरीजों', 'biraami', 'birami', 'rogi'] },
  { canonical: 'care', aliases: ['care', 'healthcare', 'हेरचाह', 'देखभाल', 'उपचार', 'herachah', 'dekhbhal'] },
  { canonical: 'treatment', aliases: ['treatment', 'treat', 'therapy', 'उपचार', 'इलाज', 'opchar', 'upchar', 'upachar', 'ilaj'] },
  { canonical: 'protocol', aliases: ['protocol', 'guideline', 'guidelines', 'प्रोटोकल', 'निर्देशिका', 'मापदण्ड'] },
  { canonical: 'breathing', aliases: ['breath', 'breathing', 'breathe', 'shortness of breath', 'सास', 'श्वास', 'सांस', 'दम', 'saas', 'saans', 'shwaas', 'swas'] },
  { canonical: 'difficulty', aliases: ['difficulty', 'difficult', 'trouble', 'गाह्रो', 'गाह्रो', 'तकलीफ', 'परेशानी', 'कठिन', 'dikkat', 'taklif', 'garo', 'gahro', 'kathin'] },
  { canonical: 'doctor', aliases: ['doctor', 'dr', 'physician', 'डाक्टर', 'डक्टर', 'चिकित्सक', 'daaktar', 'daktar', 'chikitsak'] },
  { canonical: 'appointment', aliases: ['appointment', 'appointments', 'book', 'booking', 'schedule', 'अपोइन्टमेन्ट', 'अपॉइंटमेंट', 'भेटघाट', 'bhetghat', 'bhet'] },
  { canonical: 'contact', aliases: ['contact', 'message', 'फोन', 'सम्पर्क', 'इमेल', 'sampark', 'samparka'] },
  { canonical: 'dengue', aliases: ['dengue', 'डेंगु', 'डेंगी', 'डेंगू', 'dengu', 'dengi'] },
  { canonical: 'fever', aliases: ['fever', 'ज्वरो', 'बुखार', 'ज्वर', 'jwaro', 'bukhar'] },
  { canonical: 'danger', aliases: ['danger', 'dangerous', 'warning', 'खतरा', 'खतरनाक', 'चेतावनी', 'khatara', 'khatarnak', 'chetnawani'] },
  { canonical: 'sign', aliases: ['sign', 'signs', 'symptom', 'symptoms', 'लक्षण', 'संकेत', 'lakshan', 'lakshyan', 'sanket'] },
  { canonical: 'child', aliases: ['child', 'children', 'paediatric', 'pediatric', 'बच्चा', 'बाल', 'बालबालिका', 'bachcha', 'baccha'] },
  { canonical: 'pregnancy', aliases: ['pregnant', 'pregnancy', 'गर्भवती', 'गर्भ', 'pregnan'] },
  { canonical: 'burn', aliases: ['burn', 'burns', 'जले', 'पोले', 'जलन'] },
  { canonical: 'snake', aliases: ['snake', 'सर्प', 'साँप', 'साप'] },
  { canonical: 'poison', aliases: ['poison', 'poisoning', 'विष', 'जहर', 'bish', 'vis', 'zeher'] },
  { canonical: 'nepal', aliases: ['nepal', 'नेपाल', 'नेपालमा', 'नेपालमें'] },
  { canonical: 'common', aliases: ['common', 'general', 'सामान्य', 'आम', 'साधारण', 'samanya', 'samany'] },
  { canonical: 'cva', aliases: ['cva', 'cerebrovascular accident', 'cerebrovascular', 'stroke', 'cva definition', 'स्ट्रोक', 'लकवा', 'सेरेब्रोवैस्कुलर', 'सेरेब्रोवैस्कुलर एक्सीडेंट', 'मस्तिष्कीय संवहनी दुर्घटना', 'मस्तिष्क आघात', 'सेरेब्रल स्ट्रोक'] },
  { canonical: 'stroke', aliases: ['stroke', 'स्ट्रोक', 'लकवा', 'paralysis', 'cerebrovascular accident', 'cva', 'मस्तिष्क आघात', 'ब्रेन स्ट्रोक'] },
  { canonical: 'heart attack', aliases: ['heart attack', 'myocardial infarction', 'हार्ट अट्याक', 'हृदयाघात'] },
  { canonical: 'thermal burns', aliases: ['thermal burns', 'thermal burn', 'burns', 'burn', 'तापीय घाउ', 'तापीय जलन', 'थर्मल बर्न', 'थर्मल बर्न्स', 'जले', 'पोले', 'जलन'] },
  { canonical: 'burn', aliases: ['burn', 'burns', 'जले', 'पोले', 'जलन'] },
  { canonical: 'condition', aliases: ['condition', 'conditions', 'conditions list', 'अवस्था', 'अवस्थाहरू', 'स्थिति', 'स्थितियाँ', 'रोग', 'रोगहरू', 'आपतकालीन अवस्था', 'awasthaharu', 'awastha', 'avasthaharu'] },
  { canonical: 'snake', aliases: ['snake', 'सर्प', 'साँप', 'साप'] },
  { canonical: 'poison', aliases: ['poison', 'poisoning', 'विष', 'जहर', 'bish', 'vis', 'zeher'] },
];

const PHRASE_ALIASES: Array<{ alias: string; canonical: string }> = TERMINOLOGY_MAP
  .flatMap((entry) => entry.aliases.map((alias) => ({ alias: alias.toLowerCase(), canonical: entry.canonical })))
  .sort((a, b) => b.alias.length - a.alias.length);

export const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'been', 'being', 'but', 'by', 'can', 'could',
  'did', 'do', 'does', 'doing', 'for', 'from', 'had', 'has', 'have', 'having', 'he', 'her',
  'here', 'hers', 'him', 'his', 'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'just',
  'me', 'more', 'most', 'my', 'no', 'not', 'of', 'on', 'or', 'our', 'out', 'please', 'she',
  'should', 'so', 'some', 'such', 'than', 'that', 'the', 'their', 'them', 'then', 'there',
  'these', 'they', 'this', 'those', 'to', 'too', 'us', 'very', 'was', 'we', 'were', 'what',
  'when', 'where', 'which', 'who', 'whom', 'why', 'will', 'with', 'would', 'you', 'your',
  'about', 'tell', 'say', 'says', 'explain', 'give', 'find', 'show', 'list', 'any', 'all',
  'also', 'much', 'many', 'one', 'two', 'may', 'might', 'must', 'need', 'want', 'know',
  // Devanagari / Roman Nepali / Hindi question words and postpositions
  'के', 'को', 'का', 'की', 'मा', 'म', 'र', 'हो', 'छ', 'छन्', 'छिन्', 'गर्न', 'गर्ने', 'गर्नु', 'गर्नुहोस्',
  'कसरी', 'केहो', 'कृपया', 'यो', 'त्यो', 'यस', 'त्यस', 'लाई', 'बाट', 'देखि', 'साथ', 'पनि', 'एक', 'हुन्छ',
  'हुन्', 'भने', 'भए', 'कुन', 'कुनै', 'कति', 'कहाँ', 'कहिले', 'हामी', 'मेरो', 'तपाईं', 'तपाई', 'हुन्छ',
  'kripaya', 'kripya', 'ko', 'ka', 'ki', 'ma', 'ra', 'ho', 'chha', 'cha', 'chhan', 'garna', 'garne',
  'kasari', 'ke', 'keho', 'yo', 'tyo', 'lai', 'bata', 'pani', 'ek', 'hunchha', 'hunchan', 'bhane',
  'mero', 'tapai', 'tapaai', 'kati', 'kun', 'kuna', 'kehi',
  'haru', 'harulail', 'dinchha', 'dincha', 'garchha', 'hunchan', 'bhaeko', 'bhaera', 'garera',
  'garda', 'huda', 'parchha', 'anusaar', 'bare', 'barema', 'lagi', 'tapain', 'hamro', 'uni',
  'yas', 'tyas', 'tara', 'bhaye', 'huna', 'gari', 'pachhi', 'bhitra', 'bahira', 'mathi', 'tala',
  'sanga', 'sanga', 'bina', 'samma', 'jasto', 'jastai', 'jaba', 'taba', 'yadi', 'ki', 'hoina', 'chhaina',
  'chaina', 'malai', 'malaai', 'bhai', 'raheko',
  'ma', 'में', 'मे', 'दी', 'जाती', 'जाता', 'जाते', 'कैसे', 'क्यों', 'किस', 'किसे', 'किसको',
  'हरु', 'हरू', 'हरूलाई', 'लाई', 'देखि', 'द्वारा', 'गर्नुभएको', 'भइरहेको', 'भएको', 'दिइन्छ',
  'दिन्छ', 'दिन्छन्', 'गरिन्छ', 'गर्नुपर्छ', 'लिनुपर्छ', 'खानुपर्छ', 'हुन्छ', 'हुन्', 'छ', 'छन्',
  'छु', 'थियो', 'गरेर', 'गर्दा', 'हुँदा', 'पर्छ', 'पर्दा', 'अनुसार', 'बारे', 'बारेमा', 'लागि',
  'तपाईंको', 'तपाईको', 'हाम्रो', 'तिनी', 'उनी', 'यसको', 'त्यसको', 'यस', 'त्यस', 'अनि', 'किनभने',
  'भन्ने', 'भए', 'हुन', 'गरी', 'गरेपछि', 'पछि', 'अगाडि', 'भित्र', 'बाहिर', 'माथि', 'तल', 'साथ',
  'सँग', 'बिना', 'सम्म', 'जस्तो', 'जस्तै', 'जब', 'तब', 'यदि', 'कि', 'होइन', 'नभए', 'नगर्नुहोस्',
  'कसरी', 'कृपया', 'तपाईं', 'तपाई', 'मलाई', 'मुझे', 'हमें', 'हामीलाई', 'उसलाई', 'उनलाई', 'कहाँ',
  'कहिले', 'कुन', 'कुनै', 'कति', 'कसले', 'केहो', 'के हो', 'हो', 'छ', 'होइन', 'नहीं', 'नही',
  'है', 'हैं', 'हूँ', 'हूं', 'दिइन्छ', 'दी', 'जाती', 'फेर्न', 'लेने', 'रही', 'diinchha',
  'कौन', 'सी', 'क्या',
]);

export const stem = (word: string): string => {
  if (word.length <= 3) return word;
  if (/[^\x00-\x7F]/.test(word)) return word;
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`;
  if (word.endsWith('ation') && word.length > 6) return word.slice(0, -5);
  if (word.endsWith('ing') && word.length > 5) return word.slice(0, -3);
  if (word.endsWith('ed') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('es') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss') && word.length > 3) return word.slice(0, -1);
  return word;
};

export const normalizeText = (text: string): string =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u2018\u2019\u201B]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const escapeRe = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const canonicalizeQuery = (query: string): string => {
  let text = normalizeText(query);
  for (const { alias, canonical } of PHRASE_ALIASES) {
    if (/^[a-z0-9 ' -]+$/i.test(alias)) {
      const re = new RegExp(`\\b${escapeRe(alias)}\\b`, 'g');
      text = text.replace(re, ` ${canonical} `);
    } else if (text.includes(alias)) {
      text = text.split(alias).join(` ${canonical} `);
    }
  }
  return text.replace(/\s+/g, ' ').trim();
};

export const tokenize = (text: string): string[] => {
  const normalized = canonicalizeQuery(text);
  const raw = normalized.match(/[\p{L}\p{M}\p{N}]+/gu) || [];
  const tokens: string[] = [];
  for (const token of raw) {
    const lower = token.toLowerCase();
    if (lower.length < 2 || STOPWORDS.has(lower)) continue;
    // Keep Devanagari tokens (so unknown Hindi/Nepali wording lowers
    // coverage rather than silently disappearing), stem only Latin words.
    const stemmed = stem(lower);
    if (stemmed.length >= 2 && !STOPWORDS.has(stemmed)) tokens.push(stemmed);
  }
  return tokens;
};

// Compatibility export for tests / callers expecting tokenize to use "a-z".
export const tokenizeLatin = (text: string): string[] =>
  (normalizeText(text).match(/[a-z0-9]+/g) || [])
    .filter((token) => token.length >= 2 && !STOPWORDS.has(token))
    .map(stem)
    .filter((token) => token.length >= 2 && !STOPWORDS.has(token));

interface IndexedPassage {
  passage: UnifiedPassage;
  tf: Map<string, number>;
  len: number;
}

interface SearchIndex {
  passages: IndexedPassage[];
  df: Map<string, number>;
  avgLen: number;
}

const indexes: Partial<Record<CorpusScope, SearchIndex>> = {};

const getPassagesForScope = (scope: CorpusScope): UnifiedPassage[] => {
  if (scope === 'pdf') return PUBLIC_PDF_PASSAGES;
  if (scope === 'site') return APPROVED_SITE_PASSAGES;
  return RETRIEVABLE_PASSAGES;
};

const getIndex = (scope: CorpusScope): SearchIndex => {
  if (indexes[scope]) return indexes[scope] as SearchIndex;
  const df = new Map<string, number>();
  const passages: IndexedPassage[] = [];
  let totalLen = 0;

  for (const passage of getPassagesForScope(scope)) {
    // Heading/title tokens are included twice so heading matches are boosted.
    const bodyTokens = tokenizeLatin(passage.text);
    const headingTokens = tokenizeLatin(`${passage.title} ${passage.section || ''}`);
    const tokens = [...bodyTokens, ...headingTokens, ...headingTokens];
    const tf = new Map<string, number>();
    for (const token of tokens) tf.set(token, (tf.get(token) || 0) + 1);
    for (const token of tf.keys()) df.set(token, (df.get(token) || 0) + 1);
    totalLen += tokens.length;
    passages.push({ passage, tf, len: tokens.length });
  }

  const index: SearchIndex = {
    passages,
    df,
    avgLen: passages.length > 0 ? totalLen / passages.length : 1,
  };
  indexes[scope] = index;
  return index;
};

export interface SearchHit {
  passage: UnifiedPassage;
  chunk: UnifiedPassage; // backwards-compatible alias
  score: number;
  matchedTerms: string[];
}

export interface SearchResult {
  hits: SearchHit[];
  coverage: number;
  unionCoverage: number;
  queryTokens: string[];
  canonicalQuery: string;
  scope: CorpusScope;
}

export const searchCorpus = (
  query: string,
  options: { scope?: CorpusScope; topK?: number } = {}
): SearchResult => {
  const scope = options.scope || 'all';
  const topK = options.topK || TOP_K;
  const canonicalQuery = canonicalizeQuery(query);
  const queryTokens = tokenize(query);
  const uniqueTerms = [...new Set(queryTokens)];
  if (uniqueTerms.length === 0) {
    return { hits: [], coverage: 0, unionCoverage: 0, queryTokens: [], canonicalQuery, scope };
  }

  const index = getIndex(scope);
  const matchedTerms = uniqueTerms.filter((term) => index.df.has(term));
  const coverage = matchedTerms.length / uniqueTerms.length;
  if (matchedTerms.length === 0) {
    return { hits: [], coverage, unionCoverage: 0, queryTokens: uniqueTerms, canonicalQuery, scope };
  }

  const k1 = 1.5;
  const b = 0.75;
  const total = index.passages.length;
  const termWeights = new Map<string, number>();
  for (const term of queryTokens) termWeights.set(term, (termWeights.get(term) || 0) + 1);

  const hits: SearchHit[] = [];
  for (const entry of index.passages) {
    let score = 0;
    const matched: string[] = [];
    for (const [term, qtf] of termWeights) {
      const df = index.df.get(term) || 0;
      const tf = entry.tf.get(term) || 0;
      if (!df || !tf) continue;
      matched.push(term);
      const idf = Math.log(1 + (total - df + 0.5) / (df + 0.5));
      const denom = tf + k1 * (1 - b + b * (entry.len / index.avgLen));
      score += qtf * idf * ((tf * (k1 + 1)) / denom);
    }
    if (score > 0) {
      hits.push({ passage: entry.passage, chunk: entry.passage, score, matchedTerms: matched });
    }
  }

  hits.sort((a, b) => b.score - a.score);
  const top = hits.slice(0, topK);
  const union = new Set<string>();
  for (const hit of top.slice(0, 4)) for (const term of hit.matchedTerms) union.add(term);
  const unionCoverage = uniqueTerms.length > 0 ? union.size / uniqueTerms.length : 0;

  return {
    hits: top,
    coverage,
    unionCoverage,
    queryTokens: uniqueTerms,
    canonicalQuery,
    scope,
  };
};

export interface ChatSource {
  type: 'pdf' | 'site';
  page?: number;
  label: string;
}

export interface ChatCitation {
  id: string;
  type: 'pdf' | 'site';
  label: string;
  title: string;
  section?: string;
  page?: number;
  printedPage?: string | null;
  pages?: number[];
  documentId?: string;
  documentVersion?: string;
  url: string | null;
  linkAvailable: boolean;
  excerpt: string;
  route?: string;
  openDocumentUnavailableReason?: string;
}

const MAX_EXCERPT_CHARS = 220;

export const safeExcerpt = (text: string): string => {
  const clean = text
    .replace(/<[^>]*>/g, ' ')
    .replace(/https?:\/\/\S+/gi, '[link removed]')
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length <= MAX_EXCERPT_CHARS) return clean;
  const cut = clean.slice(0, MAX_EXCERPT_CHARS);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 120 ? cut.slice(0, lastSpace) : cut).trim()}…`;
};

export const pdfPublicUrlForPage = (page: number): string | null => {
  const base = (PDF_CORPUS_META as { publicPdfUrl?: string | null }).publicPdfUrl;
  if (typeof base !== 'string' || !/^https:\/\//i.test(base)) return null;
  return `${base.split('#')[0]}#page=${page}`;
};

export const buildSources = (passages: UnifiedPassage[]): ChatSource[] => {
  const sources: ChatSource[] = [];
  const seen = new Set<string>();
  for (const passage of passages) {
    const key = passage.source === 'pdf' ? `pdf-${passage.page}` : `site-${passage.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (passage.source === 'pdf') {
      sources.push({
        type: 'pdf',
        page: passage.page || 0,
        label: `MoHP Nepal · 2078 · PDF p. ${passage.page}`,
      });
    } else {
      sources.push({ type: 'site', label: passage.title });
    }
    if (sources.length >= 5) break;
  }
  return sources;
};

export const buildCitations = (passages: UnifiedPassage[]): ChatCitation[] => {
  const citations: ChatCitation[] = [];
  const seen = new Set<string>();
  for (const passage of passages) {
    if (seen.has(passage.id)) continue;
    seen.add(passage.id);
    if (passage.source === 'pdf') {
      const page = passage.page || 0;
      const url = page > 0 ? pdfPublicUrlForPage(page) : null;
      citations.push({
        id: passage.id,
        type: 'pdf',
        label: `MoHP Nepal · 2078 · PDF p. ${page}`,
        title: 'Standard Treatment Protocol of Emergency Health Service Package (2078)',
        section: passage.section,
        page,
        printedPage: passage.printedPage ?? null,
        pages: passage.contributingPages?.length ? passage.contributingPages : [page],
        documentId: passage.documentId,
        documentVersion: passage.documentVersion,
        url,
        linkAvailable: Boolean(url),
        excerpt: safeExcerpt(passage.text),
        openDocumentUnavailableReason: url ? undefined : 'Verified public PDF URL is not configured',
      });
    } else {
      citations.push({
        id: passage.id,
        type: 'site',
        label: passage.title.replace(/^Website(?:\s+article)?:\s*/, ''),
        title: passage.title,
        section: passage.section,
        url: passage.route || null,
        linkAvailable: Boolean(passage.route),
        excerpt: safeExcerpt(passage.text),
        route: passage.route,
      });
    }
    if (citations.length >= 5) break;
  }
  return citations;
};

export const stripEchoedQuestion = (reply: string, question: string): string => {
  let cleaned = reply.trim();
  const normalizedQuestion = question.trim().replace(/[?!.]+$/g, '');
  if (normalizedQuestion.length >= 12) {
    const escaped = normalizedQuestion.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    cleaned = cleaned.replace(new RegExp(escaped, 'gi'), ' ');
  }
  cleaned = cleaned.replace(
    /^(you asked|you're asking|you are asking|your question (?:is|was)|regarding your question|to answer your question)\s*[:,]?\s*/i,
    ''
  );
  return cleaned.replace(/\s{2,}/g, ' ').replace(/^[\s,:;\-"?]+/, '').trim();
};
