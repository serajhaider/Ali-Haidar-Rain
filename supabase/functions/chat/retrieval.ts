// Retrieval and safety helpers for the chat Edge Function.
// Kept free of Deno-specific globals so the logic can be unit-tested with Node.

import { CORPUS_CHUNKS, type CorpusChunk } from './corpus.ts';

export const TOP_K = 6;

// Block requests that seek a diagnosis, prescription, or personal treatment plan.
export const PERSONAL_ADVICE_RE =
  /(\b(diagnose|diagnosis for|what do i have|do i have|what should i take|should i take|how much .* i take|prescribe me|give me (medicine|medication|treatment|dosage)|treat my|personal medical advice)\b)|(\bmy (symptoms?|pain|fever|cough|condition|injury|burn|rash|medication|medicine)\b)|(\bi(?:'m| am| have| feel| am having| am feeling| am suffering from)\b[^?.!]{0,70}\b(pain|fever|cough|cold|headache|chest|breath|bleed|vomit|diarrh|rash|swelling|injur|burn|poison|overdose|sick|ill|dizzy|weak|pregnan|anxiety|depress))|(\b(am i|is this|is it) (having|serious|dangerous|cancer|an emergency|normal)\b)/i;

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'been', 'being', 'but', 'by', 'can', 'could',
  'did', 'do', 'does', 'doing', 'for', 'from', 'had', 'has', 'have', 'having', 'he', 'her',
  'here', 'hers', 'him', 'his', 'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'just',
  'me', 'more', 'most', 'my', 'no', 'not', 'of', 'on', 'or', 'our', 'out', 'please', 'she',
  'should', 'so', 'some', 'such', 'than', 'that', 'the', 'their', 'them', 'then', 'there',
  'these', 'they', 'this', 'those', 'to', 'too', 'us', 'very', 'was', 'we', 'were', 'what',
  'when', 'where', 'which', 'who', 'whom', 'why', 'will', 'with', 'would', 'you', 'your',
  'about', 'tell', 'say', 'says', 'explain', 'give', 'find', 'show', 'list', 'any', 'all',
  'also', 'much', 'many', 'one', 'two', 'may', 'might', 'must', 'need', 'want', 'know',
]);

export const stem = (word: string): string => {
  if (word.length <= 3) return word;
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`;
  if (word.endsWith('ing') && word.length > 5) return word.slice(0, -3);
  if (word.endsWith('ation') && word.length > 6) return word.slice(0, -5);
  if (word.endsWith('ed') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('es') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss') && word.length > 3) return word.slice(0, -1);
  return word;
};

export const tokenize = (text: string): string[] =>
  (text.toLowerCase().match(/[a-z0-9]+/g) || [])
    .filter((token) => token.length >= 2 && !STOPWORDS.has(token))
    .map(stem)
    .filter((token) => token.length >= 2 && !STOPWORDS.has(token));

interface IndexedChunk {
  chunk: CorpusChunk;
  tf: Map<string, number>;
  len: number;
}

interface SearchIndex {
  chunks: IndexedChunk[];
  df: Map<string, number>;
  avgLen: number;
}

let cachedIndex: SearchIndex | null = null;

const getIndex = (): SearchIndex => {
  if (cachedIndex) return cachedIndex;
  const df = new Map<string, number>();
  const chunks: IndexedChunk[] = [];
  let totalLen = 0;

  for (const chunk of CORPUS_CHUNKS) {
    const tokens = tokenize(chunk.text);
    const tf = new Map<string, number>();
    for (const token of tokens) {
      tf.set(token, (tf.get(token) || 0) + 1);
    }
    for (const token of tf.keys()) {
      df.set(token, (df.get(token) || 0) + 1);
    }
    totalLen += tokens.length;
    chunks.push({ chunk, tf, len: tokens.length });
  }

  cachedIndex = {
    chunks,
    df,
    avgLen: chunks.length > 0 ? totalLen / chunks.length : 1,
  };
  return cachedIndex;
};

export interface SearchHit {
  chunk: CorpusChunk;
  score: number;
}

export const searchCorpus = (query: string): { hits: SearchHit[]; coverage: number } => {
  const queryTokens = tokenize(query);
  const uniqueTerms = [...new Set(queryTokens)];
  if (uniqueTerms.length === 0) return { hits: [], coverage: 0 };

  const index = getIndex();
  const matchedTerms = uniqueTerms.filter((term) => index.df.has(term));
  const coverage = matchedTerms.length / uniqueTerms.length;
  if (matchedTerms.length === 0) return { hits: [], coverage };

  const k1 = 1.5;
  const b = 0.75;
  const totalChunks = index.chunks.length;

  const termWeights = new Map<string, number>();
  for (const term of queryTokens) {
    termWeights.set(term, (termWeights.get(term) || 0) + 1);
  }

  const hits: SearchHit[] = [];
  for (const entry of index.chunks) {
    let score = 0;
    for (const [term, qtf] of termWeights) {
      const df = index.df.get(term) || 0;
      const tf = entry.tf.get(term) || 0;
      if (!df || !tf) continue;
      const idf = Math.log(1 + (totalChunks - df + 0.5) / (df + 0.5));
      const denom = tf + k1 * (1 - b + b * (entry.len / index.avgLen));
      score += qtf * idf * ((tf * (k1 + 1)) / denom);
    }
    if (score > 0) {
      hits.push({ chunk: entry.chunk, score });
    }
  }

  hits.sort((a, b) => b.score - a.score);
  return { hits: hits.slice(0, TOP_K), coverage };
};

export interface ChatSource {
  type: 'pdf' | 'site';
  page?: number;
  label: string;
}

export const buildSources = (hits: SearchHit[]): ChatSource[] => {
  const sources: ChatSource[] = [];
  const seen = new Set<string>();
  for (const { chunk } of hits) {
    const key = chunk.source === 'pdf' ? `pdf-${chunk.page}` : `site-${chunk.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (chunk.source === 'pdf') {
      sources.push({
        type: 'pdf',
        page: chunk.page || 0,
        label: `Nepal MoHP Emergency Protocol, p. ${chunk.page}`,
      });
    } else {
      sources.push({
        type: 'site',
        label: chunk.title.replace(/^Website - /, 'Website: '),
      });
    }
    if (sources.length >= 4) break;
  }
  return sources;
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
