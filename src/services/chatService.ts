import { supabase, isSupabaseConfigured } from '../lib/supabase';

export interface ChatHistoryEntry {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatSource {
  type: 'pdf' | 'site';
  page?: number;
  label: string;
}

export interface ChatReply {
  reply: string;
  sources: ChatSource[];
}

export type ChatErrorCode =
  | 'not_configured'
  | 'rate_limited'
  | 'invalid_message'
  | 'unavailable'
  | 'network';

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
  unavailable: FALLBACK_ERROR,
  network:
    'Could not reach the assistant. Please check your connection and try again, or use the Contact or Appointment page.',
};

const codeFromServer = (value: unknown): ChatErrorCode | null => {
  if (value === 'rate_limited') return 'rate_limited';
  if (value === 'invalid_message') return 'invalid_message';
  if (value === 'not_configured') return 'not_configured';
  if (value === 'upstream_failed') return 'unavailable';
  return null;
};

const readErrorCodeFromContext = async (error: unknown): Promise<ChatErrorCode | null> => {
  const context = (error as { context?: { status?: number; json?: () => Promise<unknown> } } | null)
    ?.context;
  if (!context) return null;
  if (context.status === 429) return 'rate_limited';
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

/**
 * Sends a question to the server-side `chat` Supabase Edge Function.
 * The LLM API key lives only in Edge Function secrets; the browser never
 * talks to the LLM provider directly and never sees any API key.
 */
export const sendChatMessage = async (
  message: string,
  history: ChatHistoryEntry[]
): Promise<ChatReply> => {
  if (!isSupabaseConfigured()) {
    throw new ChatError('not_configured', MESSAGES.not_configured);
  }

  const trimmed = message.trim();
  if (!trimmed || trimmed.length > 500) {
    throw new ChatError('invalid_message', MESSAGES.invalid_message);
  }

  try {
    const { data, error } = await supabase.functions.invoke('chat', {
      body: {
        message: trimmed,
        history: history.slice(-8),
      },
    });

    if (error) {
      const code = (await readErrorCodeFromContext(error)) || 'unavailable';
      throw new ChatError(code, MESSAGES[code]);
    }

    const payload = data as { reply?: unknown; sources?: unknown; error?: unknown } | null;
    if (payload?.error) {
      const code = codeFromServer(payload.error) || 'unavailable';
      throw new ChatError(code, MESSAGES[code]);
    }
    if (!payload || typeof payload.reply !== 'string' || !payload.reply.trim()) {
      throw new ChatError('unavailable', FALLBACK_ERROR);
    }

    const sources: ChatSource[] = Array.isArray(payload.sources)
      ? (payload.sources as unknown[]).flatMap((item): ChatSource[] => {
          if (!item || typeof item !== 'object') return [];
          const src = item as { type?: unknown; page?: unknown; label?: unknown };
          if ((src.type !== 'pdf' && src.type !== 'site') || typeof src.label !== 'string') {
            return [];
          }
          const page = typeof src.page === 'number' ? src.page : undefined;
          return [{ type: src.type, page, label: src.label }];
        })
      : [];

    return { reply: payload.reply.trim(), sources };
  } catch (error) {
    if (error instanceof ChatError) throw error;
    if (error instanceof TypeError) {
      throw new ChatError('network', MESSAGES.network);
    }
    throw new ChatError('unavailable', FALLBACK_ERROR);
  }
};

export const CHAT_ERROR_FALLBACK = FALLBACK_ERROR;
