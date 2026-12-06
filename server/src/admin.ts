// Admin routes behind /api/admin: submissions, calls, phone assistant settings, status and log.
// Every route except /admin/login needs the session token that login hands out.

import { db, type Row } from './db.ts';
import { env } from './env.ts';
import { HttpError, corsHeaders, json, readJson } from './http.ts';
import { hmacHex, safeEqual } from './crypto.ts';
import { elevenLabs, elevenLabsFetch } from './elevenlabs.ts';
import { emailConfigured } from './email.ts';
import { logEvent } from './events.ts';
import { notifyCall } from './calls.ts';
import { notifySubmission } from './submissions.ts';
import { isOpenNow, ukNow } from './time.ts';
import { applyLiveBlock, buildBuiltInTools, normalisePhone } from './agent-live.js';

// Loose JSON from the database and ElevenLabs.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;

const SESSION_MS = 12 * 60 * 60 * 1000;
const MIN_PASSWORD_LENGTH = 10;
const MIN_SECRET_LENGTH = 32;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Columns for the call list and reports: everything except the transcript and raw payload.
const CALL_SUMMARY =
  'id, created_at, conversation_id, started_at, duration_secs, direction, caller_number, status, termination_reason, transferred, call_successful, title, summary, outcome, caller_name, caller_email, callback_number, unanswered, cost_credits, has_audio, email_sent_at, email_error, lead_status';
const CALL_DETAIL = `${CALL_SUMMARY}, agent_id, agent_number, call_sid, transcript, evaluation, lead, notes`;
const SUBMISSION_COLUMNS =
  'id, created_at, form_type, name, email, phone, message, project_type, budget, source_slug, context, payload, email_sent_at, email_error';

const LEAD_STATUSES = ['new', 'contacted', 'qualified', 'won', 'lost', 'not_a_lead'];
const OUTCOMES = ['lead', 'enquiry', 'existing_customer', 'supplier_or_sales', 'wrong_number', 'no_conversation', 'failed'];
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

// --- session --------------------------------------------------------------------------------

// Changing the password or the session secret ends every session.
const tokenKey = () => `${env('ADMIN_PASSWORD')}:${env('SESSION_SECRET')}`;

function authProblem(): string | null {
  if (env('ADMIN_PASSWORD').length < MIN_PASSWORD_LENGTH) {
    return `Set ADMIN_PASSWORD (at least ${MIN_PASSWORD_LENGTH} characters) in the server settings.`;
  }
  if (env('SESSION_SECRET').length < MIN_SECRET_LENGTH) {
    return `Set SESSION_SECRET (at least ${MIN_SECRET_LENGTH} characters) in the server settings.`;
  }
  return null;
}

async function login(req: Request): Promise<Response> {
  const problem = authProblem();
  if (problem) return json({ error: problem }, 503);

  // Ten wrong passwords in fifteen minutes locks the door for the rest of that window.
  const [{ count }] = await db().query<{ count: number }>(
    "select count(*)::int as count from events where kind = 'admin_login' and not ok and created_at >= now() - interval '15 minutes'"
  );
  if (count >= 10) return json({ error: 'Too many attempts. Try again in 15 minutes.' }, 429);

  const body = await readJson(req, 4096);
  const given = typeof body.password === 'string' ? body.password : '';
  const key = tokenKey();
  if (!safeEqual(hmacHex(key, given), hmacHex(key, env('ADMIN_PASSWORD')))) {
    await logEvent('admin_login', false, 'Wrong admin password');
    return json({ error: 'Invalid password' }, 401);
  }

  const expiresAt = Date.now() + SESSION_MS;
  const token = `${expiresAt}.${hmacHex(key, `admin:${expiresAt}`)}`;
  await logEvent('admin_login', true, 'Admin signed in');
  return json({ token, expires_at: expiresAt });
}

function requireAdmin(req: Request): void {
  const token = req.headers.get('x-admin-token') ?? '';
  const dot = token.indexOf('.');
  const expiresAt = Number(token.slice(0, dot));
  const valid =
    dot > 0 && !authProblem() && expiresAt > Date.now() && safeEqual(hmacHex(tokenKey(), `admin:${expiresAt}`), token.slice(dot + 1));
  if (!valid) throw new HttpError(401, 'Your session has ended. Log in again.');
}

// --- submissions ----------------------------------------------------------------------------

async function listSubmissions(): Promise<Response> {
  const rows = await db().query(`select ${SUBMISSION_COLUMNS} from submissions order by created_at desc limit 5000`);
  return json({ submissions: rows });
}

async function getSubmission(id: string, columns = SUBMISSION_COLUMNS): Promise<Row> {
  if (!UUID.test(id)) throw new HttpError(404, 'Submission not found');
  const [row] = await db().query(`select ${columns} from submissions where id = $1`, [id]);
  if (!row) throw new HttpError(404, 'Submission not found');
  return row;
}

const SUBMISSION_FIELDS: Record<string, number> = {
  name: 200,
  email: 254,
  phone: 40,
  message: 5000,
  project_type: 200,
  budget: 100,
  source_slug: 200,
  context: 500,
};

async function updateSubmission(id: string, req: Request): Promise<Response> {
  await getSubmission(id, 'id');
  const body = await readJson(req, 64 * 1024);
  const sets: string[] = [];
  const params: unknown[] = [id];
  for (const [field, max] of Object.entries(SUBMISSION_FIELDS)) {
    if (!(field in body)) continue;
    const raw = body[field];
    const value = raw === null || raw === undefined ? '' : String(raw).trim();
    if (value.length > max) throw new HttpError(400, `${field.replace('_', ' ')} is too long (${max} characters at most).`);
    if ((field === 'name' || field === 'email') && !value) throw new HttpError(400, `${field} cannot be empty.`);
    params.push(value || null);
    sets.push(`${field} = $${params.length}`);
  }
  if (sets.length === 0) throw new HttpError(400, 'Nothing to update');
  const [row] = await db().query(`update submissions set ${sets.join(', ')} where id = $1 returning ${SUBMISSION_COLUMNS}`, params);
  return json({ submission: row });
}

async function deleteSubmission(id: string): Promise<Response> {
  const row = await getSubmission(id, 'id, name');
  await db().query('delete from submissions where id = $1', [id]);
  await logEvent('submission_deleted', true, `Submission from ${row.name} deleted by admin`);
  return json({ ok: true });
}

async function resendSubmissionEmail(id: string): Promise<Response> {
  const row = await getSubmission(id, '*');
  try {
    await notifySubmission(row);
  } catch (e) {
    throw new HttpError(502, e instanceof Error ? e.message : 'The email could not be sent.');
  }
  return json({ ok: true });
}

// --- calls ----------------------------------------------------------------------------------

async function listCalls(url: URL): Promise<Response> {
  const days = Math.min(365, Math.max(1, Number(url.searchParams.get('days')) || 30));
  const rows = await db().query(
    `select ${CALL_SUMMARY} from calls where created_at >= now() - make_interval(days => $1::int) order by created_at desc limit 5000`,
    [days]
  );
  return json({ calls: rows });
}

async function getCall(id: string, columns = CALL_DETAIL): Promise<Json> {
  if (!UUID.test(id)) throw new HttpError(404, 'Call not found');
  const [row] = await db().query<Json>(`select ${columns} from calls where id = $1`, [id]);
  if (!row) throw new HttpError(404, 'Call not found');
  return row;
}

async function updateCall(id: string, req: Request): Promise<Response> {
  const body = await readJson(req, 64 * 1024);
  const sets: string[] = [];
  const params: unknown[] = [id];
  if (body.lead_status !== undefined) {
    if (!LEAD_STATUSES.includes(String(body.lead_status))) throw new HttpError(400, 'Unknown follow-up status');
    params.push(body.lead_status);
    sets.push(`lead_status = $${params.length}`);
  }
  if (body.outcome !== undefined) {
    if (!OUTCOMES.includes(String(body.outcome))) throw new HttpError(400, 'Unknown outcome');
    params.push(body.outcome);
    sets.push(`outcome = $${params.length}`);
  }
  if (body.notes !== undefined) {
    params.push(String(body.notes ?? '').slice(0, 5000) || null);
    sets.push(`notes = $${params.length}`);
  }
  if (sets.length === 0) throw new HttpError(400, 'Nothing to update');
  await getCall(id, 'id');
  const [row] = await db().query(`update calls set ${sets.join(', ')} where id = $1 returning ${CALL_DETAIL}`, params);
  return json({ call: row });
}

async function deleteCall(id: string, url: URL): Promise<Response> {
  const call = await getCall(id, 'id, conversation_id');
  let remote = 'kept';
  if (url.searchParams.get('everywhere') === '1') {
    // Remove ElevenLabs' copy first: if that fails, our record stays so the erasure can be retried.
    const res = await elevenLabsFetch(`/v1/convai/conversations/${encodeURIComponent(call.conversation_id)}`, { method: 'DELETE' });
    if (!res.ok && res.status !== 404) {
      throw new HttpError(502, `ElevenLabs would not delete its copy (${res.status}). Nothing was deleted.`);
    }
    remote = 'deleted';
  }
  await db().transaction(async (tx) => {
    await tx.query('insert into deleted_calls (conversation_id) values ($1) on conflict do nothing', [call.conversation_id]);
    await tx.query('delete from calls where id = $1', [id]);
  });
  await logEvent(
    'call_deleted',
    true,
    `Call deleted by admin${remote === 'deleted' ? ', including the ElevenLabs copy' : ''}`,
    call.conversation_id
  );
  return json({ ok: true, remote });
}

async function callAudio(id: string): Promise<Response> {
  const call = await getCall(id, 'conversation_id');
  const res = await elevenLabsFetch(`/v1/convai/conversations/${encodeURIComponent(call.conversation_id)}/audio`);
  if (!res.ok || !res.body) throw new HttpError(502, 'ElevenLabs has no recording for this call.');
  return new Response(res.body, {
    headers: { ...corsHeaders(), 'Content-Type': res.headers.get('content-type') ?? 'audio/mpeg', 'Cache-Control': 'private, no-store' },
  });
}

async function resendCallEmail(id: string): Promise<Response> {
  const call = await getCall(id, '*');
  try {
    await notifyCall(call, { force: true });
  } catch (e) {
    throw new HttpError(502, e instanceof Error ? e.message : 'The email could not be sent.');
  }
  return json({ ok: true });
}

// --- settings -------------------------------------------------------------------------------

const SETTINGS_COLUMNS =
  'updated_at, transfers_enabled, transfer_number, hours, team_notes, notify_email, notify_on, synced_at, sync_error';

async function loadSettings(): Promise<Json> {
  await db().query('insert into voice_settings (id) values (1) on conflict (id) do nothing');
  const [row] = await db().query<Json>(`select ${SETTINGS_COLUMNS} from voice_settings where id = 1`);
  return row;
}

function validateSettings(body: Json, current: Json): Json {
  const next: Json = {};

  if (body.hours !== undefined) {
    const hours: Json = {};
    for (const day of DAYS) {
      const value = body.hours?.[day] ?? null;
      if (value === null) {
        hours[day] = null;
        continue;
      }
      const ok = /^\d{2}:\d{2}$/.test(value.open ?? '') && /^\d{2}:\d{2}$/.test(value.close ?? '') && value.open < value.close;
      if (!ok) throw new HttpError(400, `Opening hours for ${day} need an opening time before the closing time.`);
      hours[day] = { open: value.open, close: value.close };
    }
    next.hours = hours;
  }

  if (body.transfer_number !== undefined) {
    const raw = String(body.transfer_number ?? '').trim();
    const number = raw ? normalisePhone(raw) : null;
    if (raw && !number) throw new HttpError(400, 'The hand-over number must be a full phone number, for example +447495788669.');
    next.transfer_number = number;
  }
  if (body.transfers_enabled !== undefined) next.transfers_enabled = Boolean(body.transfers_enabled);
  const enabled = next.transfers_enabled ?? current.transfers_enabled;
  const number = next.transfer_number !== undefined ? next.transfer_number : current.transfer_number;
  if (enabled && !number) throw new HttpError(400, 'Add the number to put callers through to, or switch hand-over off.');

  if (body.team_notes !== undefined) next.team_notes = String(body.team_notes ?? '').slice(0, 2000);
  if (body.notify_email !== undefined) {
    const email = String(body.notify_email ?? '').trim();
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new HttpError(400, 'That email address does not look right.');
    next.notify_email = email;
  }
  if (body.notify_on !== undefined) {
    if (!['all', 'leads', 'none'].includes(body.notify_on)) throw new HttpError(400, 'Unknown email setting');
    next.notify_on = body.notify_on;
  }
  return next;
}

/** Write hours, hand-over and notes into the assistant's prompt and tools. Returns an error message or null. */
async function syncAssistant(settings: Json): Promise<string | null> {
  const agentId = env('ELEVENLABS_AGENT_ID');
  if (!env('ELEVENLABS_API_KEY') || !agentId) {
    return 'The assistant is not connected yet (ELEVENLABS_API_KEY or ELEVENLABS_AGENT_ID is missing).';
  }
  try {
    const path = `/v1/convai/agents/${encodeURIComponent(agentId)}`;
    const agent = await elevenLabs<Json>(path);
    const prompt: string = agent.conversation_config?.agent?.prompt?.prompt ?? '';
    if (!prompt) return 'The assistant has no prompt yet. Run the set-up script first.';
    await elevenLabs(path, {
      method: 'PATCH',
      body: {
        conversation_config: {
          agent: { prompt: { prompt: applyLiveBlock(prompt, settings), built_in_tools: buildBuiltInTools(settings) } },
        },
      },
    });
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
}

async function saveSettings(req: Request): Promise<Response> {
  const current = await loadSettings();
  const updates = validateSettings(await readJson(req, 64 * 1024), current);
  const merged = { ...current, ...updates };
  const syncError = await syncAssistant(merged);

  const sets: string[] = ['updated_at = now()', 'sync_error = $1'];
  const params: unknown[] = [syncError];
  if (!syncError) sets.push('synced_at = now()');
  for (const [key, value] of Object.entries(updates)) {
    params.push(key === 'hours' ? JSON.stringify(value) : value);
    sets.push(`${key} = $${params.length}${key === 'hours' ? '::text::jsonb' : ''}`);
  }
  const [row] = await db().query(`update voice_settings set ${sets.join(', ')} where id = 1 returning ${SETTINGS_COLUMNS}`, params);
  await logEvent(
    'settings',
    !syncError,
    syncError ? `Saved, but the assistant was not updated: ${syncError}` : 'Settings saved and written into the assistant'
  );
  return json({ settings: row });
}

// --- status and log -------------------------------------------------------------------------

async function status(): Promise<Response> {
  const settings = await loadSettings();
  const configured = {
    elevenlabs_api_key: Boolean(env('ELEVENLABS_API_KEY')),
    agent_id: Boolean(env('ELEVENLABS_AGENT_ID')),
    webhook_secret: Boolean(env('ELEVENLABS_WEBHOOK_SECRET')),
    email: emailConfigured(),
  };

  let agent: { name: string; phone_numbers: string[] } | null = null;
  let agentError: string | null = null;
  if (configured.elevenlabs_api_key && configured.agent_id) {
    try {
      const data = await elevenLabs<Json>(`/v1/convai/agents/${encodeURIComponent(env('ELEVENLABS_AGENT_ID'))}`);
      agent = {
        name: data.name ?? 'Unnamed agent',
        phone_numbers: (data.phone_numbers ?? []).map((p: Json) => p.phone_number).filter(Boolean),
      };
    } catch (e) {
      agentError = e instanceof Error ? e.message : String(e);
    }
  }

  const [[lastCall], [lastEvent]] = await Promise.all([
    db().query<{ created_at: string }>('select created_at from calls order by created_at desc limit 1'),
    db().query<{ created_at: string }>('select created_at from events order by created_at desc limit 1'),
  ]);

  return json({
    configured,
    agent,
    agent_error: agentError,
    last_call_at: lastCall?.created_at ?? null,
    last_event_at: lastEvent?.created_at ?? null,
    open_now: isOpenNow(settings.hours),
    uk_time: ukNow().label,
  });
}

async function listEvents(): Promise<Response> {
  const rows = await db().query('select * from events order by created_at desc, id desc limit 100');
  return json({ events: rows });
}

// --- router ---------------------------------------------------------------------------------

/** `path` is the part after /api, e.g. "/admin/calls/123". */
export async function handleAdmin(req: Request, path: string, url: URL): Promise<Response> {
  if (path === '/admin/login' && req.method === 'POST') return login(req);
  requireAdmin(req);

  const method = req.method;
  if (path === '/admin/submissions' && method === 'GET') return listSubmissions();
  if (path === '/admin/calls' && method === 'GET') return listCalls(url);
  if (path === '/admin/settings' && method === 'GET') return json({ settings: await loadSettings() });
  if (path === '/admin/settings' && method === 'PUT') return saveSettings(req);
  if (path === '/admin/status' && method === 'GET') return status();
  if (path === '/admin/events' && method === 'GET') return listEvents();

  const submission = path.match(/^\/admin\/submissions\/([^/]+)(\/email)?$/);
  if (submission) {
    const [, id, sub] = submission;
    if (!sub && method === 'PATCH') return updateSubmission(id, req);
    if (!sub && method === 'DELETE') return deleteSubmission(id);
    if (sub === '/email' && method === 'POST') return resendSubmissionEmail(id);
  }

  const call = path.match(/^\/admin\/calls\/([^/]+)(\/audio|\/email)?$/);
  if (call) {
    const [, id, sub] = call;
    if (!sub && method === 'GET') return json({ call: await getCall(id) });
    if (!sub && method === 'PATCH') return updateCall(id, req);
    if (!sub && method === 'DELETE') return deleteCall(id, url);
    if (sub === '/audio' && method === 'GET') return callAudio(id);
    if (sub === '/email' && method === 'POST') return resendCallEmail(id);
  }
  throw new HttpError(404, 'Not found');
}
