// Supabase Edge Function: chat
// Purpose: multilingual, safety-routed, citation-grounded public assistant for
// Dr. Ali Haidar Rain's website and the MoHP 2078 emergency care protocol PDF.
//
// Required secret:
//   LLM_API_KEY   - API key for an OpenAI-compatible chat completions endpoint
// Optional secrets:
//   LLM_PROVIDER  - 'openai' | 'gemini' (default: 'openai')
//   LLM_MODEL     - model name (default: 'gpt-4o-mini' for OpenAI, 'gemini-3.5-flash-lite' for Gemini)
//   LLM_API_URL   - full chat-completions URL (default varies by provider)
//   GEMINI_ENABLED - 'true' to enable Gemini provider (default: 'false')
//   CHAT_ALLOWED_ORIGINS - comma-separated browser origins allowed to call
//                          this public function (recommended in production)
//                          Example: http://localhost:3000,https://your-domain.com

import { runChatPipeline, validateChatRequest } from './pipeline.ts';

const RATE_LIMIT = 15;
const RATE_WINDOW_MS = 5 * 60_000;
const MAX_BODY_CHARS = 12_000;

const baseHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};

const allowedOrigin = (origin: string | null): string | null => {
  if (!origin) return null;
  const configured = (Deno.env.get('CHAT_ALLOWED_ORIGINS') || '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  if (configured.length > 0) {
    return configured.includes(origin) ? origin : null;
  }
  try {
    const parsed = new URL(origin);
    if (parsed.protocol === 'https:') return origin;
    if (parsed.protocol === 'http:' && (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')) {
      return origin;
    }
  } catch {
    return null;
  }
  return null;
};

const corsHeadersFor = (origin: string | null) => {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '600',
    Vary: 'Origin',
  };
  const allowed = allowedOrigin(origin);
  if (allowed) headers['Access-Control-Allow-Origin'] = allowed;
  return headers;
};

const json = (body: unknown, status: number, origin: string | null) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...baseHeaders, ...corsHeadersFor(origin) },
  });

// Shared durable rate limit: 15 requests / 5 minutes / hashed-IP via the
// existing `consume_chat_rate_limit` Postgres function. Falls back to a
// best-effort in-memory per-isolate limit if the database call is unavailable.
const hitsByIp = new Map<string, { count: number; resetAt: number }>();
let lastSweep = Date.now();

const isRateLimitedInMemory = (ip: string): boolean => {
  const now = Date.now();
  if (now - lastSweep > RATE_WINDOW_MS) {
    for (const [key, value] of hitsByIp) {
      if (value.resetAt < now) hitsByIp.delete(key);
    }
    lastSweep = now;
  }
  const entry = hitsByIp.get(ip);
  if (!entry || entry.resetAt < now) {
    hitsByIp.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
};

const hashIp = async (ip: string): Promise<string> => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
};

/** Returns true if allowed, false if limited, or null when the durable check is unavailable. */
const checkDurableRateLimit = async (ip: string): Promise<boolean | null> => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceRoleKey) return null;
  try {
    const keyHash = await hashIp(ip);
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/consume_chat_rate_limit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
      },
      body: JSON.stringify({
        p_key: keyHash,
        p_limit: RATE_LIMIT,
        p_window_seconds: Math.floor(RATE_WINDOW_MS / 1000),
      }),
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return null;
    const allowed = await response.json();
    return typeof allowed === 'boolean' ? allowed : null;
  } catch {
    return null;
  }
};

Deno.serve(async (req: Request) => {
  const origin = req.headers.get('origin');

  if (req.method === 'OPTIONS') {
    if (origin && !allowedOrigin(origin)) {
      return json({ error: 'origin_not_allowed' }, 403, origin);
    }
    return new Response(null, { status: 204, headers: corsHeadersFor(origin) });
  }
  if (req.method !== 'POST') {
    return json({ error: 'method_not_allowed' }, 405, origin);
  }
  if (origin && !allowedOrigin(origin)) {
    return json({ error: 'origin_not_allowed' }, 403, origin);
  }
  const contentType = req.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return json({ error: 'unsupported_media_type' }, 415, origin);
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const durableLimit = await checkDurableRateLimit(ip);
  const rateLimited = durableLimit === null ? isRateLimitedInMemory(ip) : !durableLimit;
  if (rateLimited) {
    return json({ error: 'rate_limited' }, 429, origin);
  }

  let rawBody: unknown;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY_CHARS) {
      return json({ error: 'payload_too_large' }, 413, origin);
    }
    rawBody = JSON.parse(text);
  } catch {
    return json({ error: 'invalid_json' }, 400, origin);
  }

  const validated = validateChatRequest(rawBody);
  if (!validated.ok) {
    return json({ error: validated.error }, 400, origin);
  }

  try {
    const result = await runChatPipeline({
      ...validated.value,
      llm: {
        llmApiKey: Deno.env.get('LLM_API_KEY'),
        llmApiUrl: Deno.env.get('LLM_API_URL'),
        llmModel: Deno.env.get('LLM_MODEL'),
        provider: (Deno.env.get('LLM_PROVIDER') as 'openai' | 'gemini') || 'openai',
        geminiEnabled: Deno.env.get('GEMINI_ENABLED') === 'true',
      },
    });
    return json(result.body, result.status, origin);
  } catch {
    // Never expose stack traces, prompts, provider details or secrets.
    return json({ error: 'internal_error', resultType: 'error' }, 500, origin);
  }
});
