import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { UiLanguage } from '../components/chat/chatSafety';

export interface ChatHistoryEntry {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatSource {
  type: 'pdf' | 'site';
  page?: number;
  label: string;
}

export type ChatResultType =
  | 'answer'
  | 'urgent'
  | 'refusal'
  | 'abstain'
  | 'clarification'
  | 'error';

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

export interface ChatAction {
  label: string;
  href: string;
  kind: 'internal-route';
}

export interface ChatReply {
  reply: string;
  sources: ChatSource[];
  language?: UiLanguage;
  resultType?: ChatResultType;
  citations?: ChatCitation[];
  actions?: ChatAction[];
}

export type ChatErrorCode =
  | 'not_configured'
  | 'rate_limited'
  | 'invalid_message'
  | 'invalid_request'
  | 'unavailable'
  | 'network'
  | 'timeout';

export class ChatError extends Error {
  code: ChatErrorCode;

  constructor(code: ChatErrorCode, message: string) {
    super(message);
    this.name = 'ChatError';
    this.code = code;
  }
}

const FALLBACK_ERROR =
  'The assistant is currently unavailable. Please try again shortly, or use the Contact or Appointment page.';

const MESSAGES: Record<ChatErrorCode, string> = {
  not_configured:
    'The assistant is not configured yet. Please use the Contact or Appointment page for help.',
  rate_limited:
    'You have reached the chat limit for now. Please wait a few minutes, or use the Contact or Appointment page.',
  invalid_message: 'Please enter a shorter question (up to 500 characters).',
  invalid_request: 'That request could not be processed. Please try again.',
  unavailable: FALLBACK_ERROR,
  network:
    'Could not reach the assistant. Please check your connection and try again, or use the Contact or Appointment page.',
  timeout:
    'The assistant took too long to respond. Please retry, or use the Contact or Appointment page.',
};

const ALLOWED_INTERNAL_ROUTES = new Set([
  '/',
  '/about',
  '/experience',
  '/articles',
  '/appointment',
  '/contact',
  '/privacy',
  '/auth/login',
  '/profile',
]);

const isSafeInternalRoute = (value: string): boolean =>
  value.startsWith('/') && !value.startsWith('//') && ALLOWED_INTERNAL_ROUTES.has(value);

const isSafeHttpsUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const parseSources = (raw: unknown): ChatSource[] => {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 6).flatMap((item): ChatSource[] => {
    if (!item || typeof item !== 'object') return [];
    const src = item as { type?: unknown; page?: unknown; label?: unknown };
    if ((src.type !== 'pdf' && src.type !== 'site') || typeof src.label !== 'string') return [];
    const page =
      typeof src.page === 'number' && Number.isInteger(src.page) && src.page > 0
        ? src.page
        : undefined;
    return [{ type: src.type, page, label: src.label.slice(0, 220) }];
  });
};

const parseCitations = (raw: unknown): ChatCitation[] => {
  if (!Array.isArray(raw)) return [];
  const citations: ChatCitation[] = [];
  for (const item of raw.slice(0, 6)) {
    if (!item || typeof item !== 'object') continue;
    const c = item as Record<string, unknown>;
    if (c.type !== 'pdf' && c.type !== 'site') continue;
    if (typeof c.id !== 'string' || typeof c.label !== 'string' || typeof c.title !== 'string') continue;
    const citation: ChatCitation = {
      id: c.id.slice(0, 160),
      type: c.type,
      label: c.label.slice(0, 220),
      title: c.title.slice(0, 260),
      excerpt: typeof c.excerpt === 'string' ? c.excerpt.slice(0, 320) : '',
      url: null,
      linkAvailable: false,
    };
    if (typeof c.section === 'string') citation.section = c.section.slice(0, 220);
    if (typeof c.page === 'number' && Number.isInteger(c.page) && c.page > 0) citation.page = c.page;
    if (typeof c.printedPage === 'string' && c.printedPage.length <= 12) citation.printedPage = c.printedPage;
    if (Array.isArray(c.pages)) {
      citation.pages = c.pages
        .filter((p): p is number => typeof p === 'number' && Number.isInteger(p) && p > 0)
        .slice(0, 8);
    }
    if (typeof c.documentId === 'string') citation.documentId = c.documentId.slice(0, 120);
    if (typeof c.documentVersion === 'string') citation.documentVersion = c.documentVersion.slice(0, 80);
    if (typeof c.openDocumentUnavailableReason === 'string') {
      citation.openDocumentUnavailableReason = c.openDocumentUnavailableReason.slice(0, 140);
    }
    if (c.type === 'pdf') {
      const url = typeof c.url === 'string' && isSafeHttpsUrl(c.url) ? c.url : null;
      citation.url = c.linkAvailable === true ? url : null;
      citation.linkAvailable = Boolean(citation.url);
    } else {
      const route =
        typeof c.route === 'string' && isSafeInternalRoute(c.route)
          ? c.route
          : typeof c.url === 'string' && isSafeInternalRoute(c.url)
            ? c.url
            : undefined;
      if (route) {
        citation.route = route;
        citation.url = route;
        citation.linkAvailable = true;
      }
    }
    citations.push(citation);
  }
  return citations;
};

const parseActions = (raw: unknown): ChatAction[] => {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 3).flatMap((item): ChatAction[] => {
    if (!item || typeof item !== 'object') return [];
    const action = item as { label?: unknown; href?: unknown };
    if (typeof action.label !== 'string' || typeof action.href !== 'string') return [];
    if (!isSafeInternalRoute(action.href)) return [];
    return [{ label: action.label.slice(0, 80), href: action.href, kind: 'internal-route' as const }];
  });
};

const parseResultType = (value: unknown): ChatResultType => {
  if (
    value === 'answer' ||
    value === 'urgent' ||
    value === 'refusal' ||
    value === 'abstain' ||
    value === 'clarification' ||
    value === 'error'
  ) {
    return value;
  }
  return 'answer';
};

const parseLanguage = (value: unknown): UiLanguage | undefined =>
  value === 'en' || value === 'ne' || value === 'roman' || value === 'hi' ? value : undefined;

const codeFromServer = (value: unknown): ChatErrorCode | null => {
  if (value === 'rate_limited') return 'rate_limited';
  if (value === 'invalid_message') return 'invalid_message';
  if (value === 'invalid_request') return 'invalid_request';
  if (value === 'not_configured') return 'not_configured';
  if (value === 'upstream_failed' || value === 'internal_error') return 'unavailable';
  if (value === 'timeout') return 'timeout';
  return null;
};

const readErrorCodeFromContext = async (error: unknown): Promise<ChatErrorCode | null> => {
  const context = (error as { context?: { status?: number; json?: () => Promise<unknown> } } | null)
    ?.context;
  if (!context) return null;
  if (context.status === 429) return 'rate_limited';
  if (context.status === 408 || context.status === 504) return 'timeout';
  if (typeof context.json === 'function') {
    try {
      const data = (await context.json()) as { error?: unknown } | null;
      return codeFromServer(data?.error);
    } catch {
      return null;
    }
  }
  return null;
};

export interface SendChatOptions {
  language?: 'auto' | UiLanguage;
  signal?: AbortSignal;
}

/**
 * Sends a question to the server-side `chat` Supabase Edge Function.
 * The LLM API key lives only in Edge Function secrets; the browser never
 * talks to the LLM provider directly and never sees any API key.
 */
export const sendChatMessage = async (
  message: string,
  history: ChatHistoryEntry[],
  options: SendChatOptions = {}
): Promise<ChatReply> => {
  if (!isSupabaseConfigured()) {
    throw new ChatError('not_configured', MESSAGES.not_configured);
  }

  const trimmed = message.trim();
  if (!trimmed || trimmed.length > 500) {
    throw new ChatError('invalid_message', MESSAGES.invalid_message);
  }

  const timeoutController = new AbortController();
  let timedOut = false;
  const timer = window.setTimeout(() => {
    timedOut = true;
    timeoutController.abort();
  }, 32_000);
  const onUserAbort = () => timeoutController.abort();
  if (options.signal) {
    if (options.signal.aborted) timeoutController.abort();
    else options.signal.addEventListener('abort', onUserAbort, { once: true });
  }

  try {
    const { data, error } = await supabase.functions.invoke('chat', {
      body: {
        message: trimmed,
        history: history.slice(-8).map((entry) => ({
          role: entry.role,
          content: entry.content.slice(0, 1200),
        })),
        language: options.language || 'auto',
      },
      signal: timeoutController.signal,
    });

    if (timedOut) throw new ChatError('timeout', MESSAGES.timeout);
    if (options.signal?.aborted) throw new ChatError('timeout', MESSAGES.timeout);

    if (error) {
      const code = (await readErrorCodeFromContext(error)) || 'unavailable';
      throw new ChatError(code, MESSAGES[code]);
    }

    const payload = data as
      | {
          reply?: unknown;
          sources?: unknown;
          citations?: unknown;
          actions?: unknown;
          language?: unknown;
          resultType?: unknown;
          error?: unknown;
        }
      | null;
    if (payload?.error) {
      const code = codeFromServer(payload.error) || 'unavailable';
      throw new ChatError(code, MESSAGES[code]);
    }
    if (!payload || typeof payload.reply !== 'string' || !payload.reply.trim()) {
      throw new ChatError('unavailable', FALLBACK_ERROR);
    }

    return {
      reply: payload.reply.trim().slice(0, 5000),
      sources: parseSources(payload.sources),
      citations: parseCitations(payload.citations),
      actions: parseActions(payload.actions),
      language: parseLanguage(payload.language),
      resultType: parseResultType(payload.resultType),
    };
  } catch (error) {
    if (error instanceof ChatError) throw error;
    if (timedOut) throw new ChatError('timeout', MESSAGES.timeout);
    const serverCode = await readErrorCodeFromContext(error);
    if (serverCode) throw new ChatError(serverCode, MESSAGES[serverCode]);
    if (error instanceof TypeError) {
      throw new ChatError('network', MESSAGES.network);
    }
    // Supabase wraps network failures in FunctionsFetchError (no HTTP context).
    if (error instanceof Error && error.name === 'FunctionsFetchError') {
      throw new ChatError('network', MESSAGES.network);
    }
    throw new ChatError('unavailable', FALLBACK_ERROR);
  } finally {
    window.clearTimeout(timer);
    if (options.signal) options.signal.removeEventListener('abort', onUserAbort);
  }
};

export const CHAT_ERROR_FALLBACK = FALLBACK_ERROR;
