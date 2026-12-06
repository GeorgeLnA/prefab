// Website forms: the public endpoint the forms post to, and the notification email.

import { db, type Row } from './db.ts';
import { env } from './env.ts';
import { HttpError, json, readJson, type RequestContext } from './http.ts';
import { logEvent } from './events.ts';
import { inBackground } from './background.ts';
import { renderEmail, sendMail, show, submittedAt } from './email.ts';

const MAX_BODY_BYTES = 64 * 1024;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9+()\-.\s]{5,40}$/;

/** The hidden field real visitors never see. Anything in it means a bot filled the form. */
export const HONEYPOT_FIELD = 'company_website';

// --- rate limit -----------------------------------------------------------------------------

const WINDOW_MS = 10 * 60 * 1000;
const recent = new Map<string, number[]>();

function rateLimitPer10Min(): number {
  const n = Number(env('SUBMISSION_LIMIT_PER_10_MIN'));
  return Number.isFinite(n) && n > 0 ? n : 5;
}

/** True if this address has sent too many forms in the last ten minutes. Counts this attempt. */
function overLimit(ip: string, now = Date.now()): boolean {
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  times.push(now);
  recent.set(ip, times);
  if (recent.size > 10_000) {
    for (const [key, list] of recent) if (list.every((t) => now - t >= WINDOW_MS)) recent.delete(key);
  }
  return times.length > rateLimitPer10Min();
}

export function resetRateLimits(): void {
  recent.clear();
}

// --- validation -----------------------------------------------------------------------------

type FormType = 'contact' | 'design_request' | 'quote' | 'floor_plan' | 'review';
const FORM_TYPES: FormType[] = ['contact', 'design_request', 'quote', 'floor_plan', 'review'];

export const FORM_LABEL: Record<string, string> = {
  contact: 'Contact form',
  design_request: 'Design request',
  quote: 'Quote request',
  floor_plan: 'Floor plan request',
  review: 'Customer review',
};

function text(body: Record<string, unknown>, field: string, max: number, label: string, required = false): string | null {
  const value = body[field];
  if (value === undefined || value === null || value === '') {
    if (required) throw new HttpError(400, `Please fill in ${label}.`);
    return null;
  }
  if (typeof value !== 'string' && typeof value !== 'number') throw new HttpError(400, `${label} is not in the expected format.`);
  const s = String(value).trim();
  if (!s) {
    if (required) throw new HttpError(400, `Please fill in ${label}.`);
    return null;
  }
  if (s.length > max) throw new HttpError(400, `${label} is too long (${max} characters at most).`);
  return s;
}

/** Design form answers: a flat object of short values. */
function designPayload(value: unknown): Record<string, unknown> | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'object' || Array.isArray(value)) throw new HttpError(400, 'The design details are not in the expected format.');
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length > 80 || JSON.stringify(value).length > 20_000) throw new HttpError(400, 'The design details are too long.');
  const out: Record<string, unknown> = {};
  for (const [key, v] of entries) {
    if (key.length > 60) continue;
    if (v === null || typeof v === 'boolean' || typeof v === 'number') out[key] = v;
    else if (typeof v === 'string') out[key] = v.slice(0, 2000);
    else throw new HttpError(400, 'The design details are not in the expected format.');
  }
  return out;
}

export interface CleanSubmission {
  form_type: 'contact' | 'design_request' | 'quote' | 'floor_plan';
  name: string;
  email: string;
  phone: string | null;
  message: string | null;
  project_type: string | null;
  budget: string | null;
  source_slug: string | null;
  context: string | null;
  payload: Record<string, unknown> | null;
}

export function validateSubmission(body: Record<string, unknown>): CleanSubmission {
  const formType = body.form_type as FormType;
  if (!FORM_TYPES.includes(formType)) throw new HttpError(400, 'Unknown form.');

  const name = text(body, 'name', 200, 'your name', true)!;
  const email = text(body, 'email', 254, 'your email address', true)!.toLowerCase();
  if (!EMAIL.test(email)) throw new HttpError(400, 'That email address does not look right.');
  const phone = text(body, 'phone', 40, 'your phone number', formType === 'design_request');
  if (phone && !PHONE.test(phone)) throw new HttpError(400, 'That phone number does not look right.');

  const base = { name, email, phone, message: null, project_type: null, budget: null, source_slug: null, context: null, payload: null };

  switch (formType) {
    case 'contact':
      return {
        ...base,
        form_type: 'contact',
        message: text(body, 'message', 5000, 'your message'),
        project_type: text(body, 'project_type', 200, 'the house'),
        budget: text(body, 'budget', 100, 'the budget'),
      };
    case 'design_request':
      return {
        ...base,
        form_type: 'design_request',
        message: text(body, 'message', 5000, 'your comments'),
        budget: text(body, 'budget', 100, 'the budget'),
        payload: designPayload(body.payload),
      };
    case 'quote':
    case 'floor_plan':
      return {
        ...base,
        form_type: formType,
        message: text(body, 'message', 5000, 'your message'),
        source_slug: text(body, 'source_slug', 200, 'the page'),
        context: text(body, 'context', 500, 'the context'),
      };
    case 'review': {
      const rating = Number(body.rating);
      if (!Number.isFinite(rating) || rating < 1 || rating > 5 || (rating * 2) % 1 !== 0) {
        throw new HttpError(400, 'Choose a star rating from 1 to 5.');
      }
      const reviewText = text(body, 'text', 5000, 'your review', true)!;
      const house = text(body, 'house', 200, 'the home');
      const area = text(body, 'area', 200, 'the area');
      const showAs = body.show_as === 'first_name' ? 'first_name' : 'anonymous';
      // A review is only SENT to the team; nothing is published automatically. Everything needed
      // to check and publish it is written into the message, so it reads in full everywhere.
      const firstName = name.split(/\s+/)[0] || 'Homeowner';
      const who = showAs === 'first_name' ? firstName : 'Homeowner';
      const attribution = area ? `${who}, ${area}` : who;
      return {
        ...base,
        form_type: 'contact',
        project_type: 'Customer review',
        context: 'review',
        message: [
          'CUSTOMER REVIEW (not published until you add it to the site)',
          `Rating: ${rating} out of 5`,
          `Home: ${house || 'not given'}`,
          `Show as: ${attribution}`,
          'Agreed to publish: yes',
          '',
          reviewText,
        ].join('\n'),
        payload: { rating, house, area, show_as: showAs, attribution, consent_to_publish: true },
      };
    }
  }
}

// --- storing --------------------------------------------------------------------------------

export async function insertSubmission(s: CleanSubmission): Promise<Row> {
  const [row] = await db().query(
    `insert into submissions (form_type, name, email, phone, message, project_type, budget, source_slug, context, payload)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::text::jsonb) returning *`,
    [s.form_type, s.name, s.email, s.phone, s.message, s.project_type, s.budget, s.source_slug, s.context, s.payload ? JSON.stringify(s.payload) : null]
  );
  return row;
}

export async function handleSubmission(req: Request, ctx: RequestContext): Promise<Response> {
  const body = await readJson(req, MAX_BODY_BYTES);

  const trap = body[HONEYPOT_FIELD];
  if (typeof trap === 'string' && trap.trim()) {
    await logEvent('form_blocked', false, `Form ignored: the hidden anti-spam field was filled (${String(body.form_type ?? 'unknown form')})`);
    // Looks like success to the bot, so it does not try another way in.
    return json({ ok: true }, 201);
  }
  if (overLimit(ctx.ip)) {
    await logEvent('form_blocked', false, 'Form refused: too many from one address in ten minutes');
    throw new HttpError(429, 'Too many messages in a short time. Please try again in a few minutes, or email prefabhomes.uk@gmail.com.');
  }

  const clean = validateSubmission(body);
  const row = await insertSubmission(clean);
  const label = row.context === 'review' ? FORM_LABEL.review : FORM_LABEL[clean.form_type];
  await logEvent('form_received', true, `${label} from ${clean.name}`);
  inBackground(notifySubmission(row).catch(() => undefined));
  return json({ ok: true, id: row.id }, 201);
}

// --- email ----------------------------------------------------------------------------------

const formatKey = (key: string) =>
  key
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^./, (c) => c.toUpperCase());

export function submissionEmail(s: Row, to: string) {
  const isReview = s.context === 'review';
  const label = isReview ? FORM_LABEL.review : (FORM_LABEL[String(s.form_type)] ?? String(s.form_type));
  const payload = (s.payload ?? {}) as Record<string, unknown>;
  const skip = new Set(['name', 'email', 'phone', 'message', 'budget']);
  const designRows: Array<[string, unknown]> =
    s.form_type === 'design_request' ? Object.entries(payload).filter(([k]) => !skip.has(k)).map(([k, v]) => [formatKey(k), v]) : [];

  const { html, text: plain } = renderEmail({
    eyebrow: isReview ? 'New review' : 'New submission',
    title: label,
    contact: [
      ['Full name', s.name],
      ['Email', s.email],
      ['Phone', s.phone],
      ['Submitted', submittedAt(s.created_at as string)],
    ],
    messageLabel: isReview ? 'Review' : 'Project details',
    message: show(s.message),
    sections: [
      {
        title: 'Form fields',
        rows: isReview
          ? []
          : [
              ['House', s.project_type],
              ['Budget', s.budget],
              ['Page', s.source_slug],
              ['Context', s.context],
            ],
      },
      { title: 'Design request details', rows: designRows },
    ],
    footer: 'Prefab Homes · Website form',
  });
  return { to, subject: `${label}: ${show(s.name)}`, html, text: plain, replyTo: show(s.email) || undefined };
}

export async function notifySubmission(s: Row): Promise<void> {
  try {
    const to = env('NOTIFY_EMAIL');
    if (!to) throw new Error('No inbox to send to: set NOTIFY_EMAIL in the server settings');
    await sendMail(submissionEmail(s, to));
    await db().query('update submissions set email_sent_at = now(), email_error = null where id = $1', [s.id]);
    await logEvent('email', true, `Form email sent for ${show(s.name)}`);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    await db().query('update submissions set email_error = $2 where id = $1', [s.id, message.slice(0, 300)]);
    await logEvent('email', false, `Form email failed: ${message}`);
    throw e;
  }
}
