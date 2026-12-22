// Supabase Edge Function: send-notification
// Purpose: send appointment/contact notification emails to the doctor.
// All email provider credentials stay server-side (never VITE_ prefixed).
//
// Required secrets (set with `supabase secrets set ...`):
//   RESEND_API_KEY              - Resend API key
//   NOTIFICATION_FROM_EMAIL     - verified sender, e.g. "Dr. Ali Haidar Rain Portal <auth@yourdomain>"
//   DOCTOR_EMAIL                - recipient address for clinic notifications

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

const escapeHtml = (value: unknown): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const clean = (value: unknown, max = 2000): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

const hits = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 10 * 60_000;

const isRateLimited = (ip: string): boolean => {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
};

const row = (label: string, value: unknown) =>
  `<p style="margin:0 0 10px 0;font-size:14px;line-height:1.6;color:#2e2a25;"><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value || 'Not provided')}</p>`;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return json({ success: false, error: 'Method not allowed' }, 405);
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (isRateLimited(ip)) {
    return json({ success: false, error: 'Too many requests' }, 429);
  }

  let body: { type?: unknown; payload?: Record<string, unknown> };
  try {
    body = await req.json();
  } catch {
    return json({ success: false, error: 'Invalid JSON body' }, 400);
  }

  const type = body.type === 'contact' ? 'contact' : body.type === 'appointment' ? 'appointment' : null;
  const payload = body.payload && typeof body.payload === 'object' ? body.payload : null;
  if (!type || !payload) {
    return json({ success: false, error: 'Invalid notification request' }, 400);
  }

  const resendApiKey = Deno.env.get('RESEND_API_KEY');
  const fromEmail = Deno.env.get('NOTIFICATION_FROM_EMAIL');
  const doctorEmail = Deno.env.get('DOCTOR_EMAIL');
  if (!resendApiKey || !fromEmail || !doctorEmail) {
    return json({ success: false, error: 'Email provider is not configured' }, 503);
  }

  const submittedAt = new Date().toLocaleString('en-US', { timeZone: 'Asia/Kathmandu' });
  let subject = '';
  let html = '';

  if (type === 'appointment') {
    const patientName = clean(payload.patient_name, 120);
    const email = clean(payload.email, 255);
    const phone = clean(payload.phone, 30);
    const date = clean(payload.preferred_date, 30);
    const time = clean(payload.preferred_time, 60);
    const reason = clean(payload.reason, 255);
    const message = clean(payload.message, 3000);

    subject = `New Appointment Enquiry - ${patientName || 'Patient'}`;
    html = `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;">
        <h2 style="color:#182b6f;">New Appointment Enquiry</h2>
        ${row('Patient', patientName)}
        ${row('Email', email)}
        ${row('Phone', phone)}
        ${row('Preferred date', date)}
        ${row('Preferred time', time)}
        ${row('Reason', reason)}
        ${row('Message', message)}
        <p style="margin:18px 0 0 0;font-size:12px;color:#756d62;">Submitted: ${escapeHtml(submittedAt)} (NPT)</p>
      </div>`;
  } else {
    const name = clean(payload.name, 120);
    const email = clean(payload.email, 255);
    const phone = clean(payload.phone, 30);
    const contactSubject = clean(payload.subject, 200);
    const message = clean(payload.message, 5000);

    subject = `Contact Message - ${contactSubject || name || 'Website enquiry'}`;
    html = `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;">
        <h2 style="color:#182b6f;">New Contact Message</h2>
        ${row('Name', name)}
        ${row('Email', email)}
        ${row('Phone', phone)}
        ${row('Subject', contactSubject)}
        ${row('Message', message)}
        <p style="margin:18px 0 0 0;font-size:12px;color:#756d62;">Submitted: ${escapeHtml(submittedAt)} (NPT)</p>
      </div>`;
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [doctorEmail],
        reply_to: clean(payload.email, 255) || undefined,
        subject,
        html,
      }),
    });

    if (!response.ok) {
      console.error('Resend request failed with status', response.status);
      return json({ success: false, error: 'Email delivery failed' }, 502);
    }

    return json({ success: true });
  } catch (err) {
    console.error('send-notification exception:', err instanceof Error ? err.message : 'unknown');
    return json({ success: false, error: 'Email delivery failed' }, 502);
  }
});
