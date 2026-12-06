// Turning an ElevenLabs conversation into a stored call, and emailing it.
// Used by the end-of-call webhook and by the missed-call catch-up, so both store calls the same way.

import { db, type Row } from './db.ts';
import { env } from './env.ts';
import { logEvent } from './events.ts';
import { inBackground } from './background.ts';
import { renderEmail, sendMail, show } from './email.ts';
import { formatUk } from './time.ts';

// Loose JSON as ElevenLabs sends it.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Json = Record<string, any>;

/** Analysis values such as "", "unknown" or "not provided" mean nothing was collected. */
function clean(value: unknown): string | number | boolean | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'boolean' || typeof value === 'number') return value;
  const s = String(value).trim();
  if (!s) return null;
  if (/^(n\/?a|none|null|undefined|unknown|unclear|-+|not (provided|given|mentioned|specified|stated|applicable|known|discussed))\.?$/i.test(s)) {
    return null;
  }
  return s;
}

const asText = (v: unknown): string | null => {
  const c = clean(v);
  return c === null ? null : String(c);
};

function wasTransferred(turns: Json[]): boolean {
  for (const turn of turns) {
    for (const result of turn.tool_results ?? []) {
      if (result?.tool_name !== 'transfer_to_number') continue;
      if (result.is_error || JSON.stringify(result).includes('transfer_to_number_error')) continue;
      return true;
    }
  }
  return false;
}

function deriveOutcome(status: string, userTurns: number, collected: Json): string {
  if (status === 'failed') return 'failed';
  if (userTurns === 0) return 'no_conversation';
  const type = String(collected.caller_type ?? '').toLowerCase();
  if (type === 'supplier_or_sales' || type === 'wrong_number' || type === 'existing_customer') return type;
  if (collected.is_lead === true || String(collected.is_lead).toLowerCase() === 'true') return 'lead';
  return 'enquiry';
}

/** The call fields that come from ElevenLabs. The team's own fields are never in here. */
export function toRow(data: Json): Json {
  const meta: Json = data.metadata ?? {};
  const phone: Json = meta.phone_call ?? {};
  const analysis: Json = data.analysis ?? {};
  const vars: Json = data.conversation_initiation_client_data?.dynamic_variables ?? {};
  const turns: Json[] = Array.isArray(data.transcript) ? data.transcript : [];

  const collected: Json = {};
  for (const [key, item] of Object.entries<Json>(analysis.data_collection_results ?? {})) {
    collected[key] = clean(item?.value);
  }

  const evaluation: Json = {};
  for (const [key, item] of Object.entries<Json>(analysis.evaluation_criteria_results ?? {})) {
    evaluation[key] = { result: item?.result ?? 'unknown', rationale: item?.rationale ?? '' };
  }

  const transcript = turns
    .filter((t) => typeof t.message === 'string' && t.message.trim())
    .map((t) => ({
      role: t.role === 'user' ? 'user' : 'agent',
      message: String(t.message).trim(),
      at: Math.max(0, Math.round(Number(t.time_in_call_secs) || 0)),
    }));
  const userTurns = transcript.filter((t) => t.role === 'user').length;

  const callerNumber = asText(phone.external_number) ?? asText(vars.system__caller_id);
  const email = asText(collected.caller_email)?.toLowerCase().replace(/\s+/g, '') ?? null;

  return {
    conversation_id: String(data.conversation_id),
    agent_id: data.agent_id ?? null,
    started_at: meta.start_time_unix_secs ? new Date(meta.start_time_unix_secs * 1000).toISOString() : null,
    duration_secs: Number.isFinite(meta.call_duration_secs) ? Math.round(meta.call_duration_secs) : null,
    direction: phone.direction ?? null,
    caller_number: callerNumber,
    agent_number: asText(phone.agent_number) ?? asText(vars.system__called_number),
    call_sid: asText(phone.call_sid) ?? asText(vars.system__call_sid),
    status: data.status ?? null,
    termination_reason: asText(meta.termination_reason),
    transferred: wasTransferred(turns),
    call_successful: analysis.call_successful ?? null,
    title: asText(analysis.call_summary_title),
    summary: asText(analysis.transcript_summary),
    transcript,
    evaluation,
    cost_credits: Number.isFinite(meta.cost) ? meta.cost : null,
    has_audio: Boolean(data.has_audio),
    outcome: deriveOutcome(String(data.status ?? ''), userTurns, collected),
    caller_name: asText(collected.caller_name),
    caller_email: email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? email : null,
    callback_number: asText(collected.callback_number) ?? callerNumber,
    lead: collected,
    unanswered: asText(collected.unanswered_questions),
    raw: data,
  };
}

const JSONB = new Set(['transcript', 'evaluation', 'lead', 'raw']);
const NOT_A_LEAD = ['supplier_or_sales', 'wrong_number', 'no_conversation', 'failed'];

export function shouldEmail(notifyOn: string, outcome: string): boolean {
  if (notifyOn === 'none') return false;
  if (outcome === 'no_conversation' || outcome === 'failed') return false;
  if (notifyOn === 'leads') return outcome === 'lead' || outcome === 'existing_customer';
  return true;
}

/**
 * Store a call, or refresh it if ElevenLabs delivers it again. A repeat delivery updates the call
 * fields and leaves the team's follow-up status, notes and email record alone. Calls the team
 * has deleted stay deleted.
 */
export async function storeCall(data: Json, source: 'webhook' | 'catch-up'): Promise<{ stored: boolean; call?: Json }> {
  const conversationId = String(data.conversation_id ?? '');
  if (!conversationId) return { stored: false };
  const [deleted] = await db().query('select 1 from deleted_calls where conversation_id = $1', [conversationId]);
  if (deleted) return { stored: false };

  const row = toRow(data);
  const insert: Json = { ...row, lead_status: NOT_A_LEAD.includes(row.outcome) ? 'not_a_lead' : 'new' };
  const cols = Object.keys(insert);
  const params = cols.map((c) => (JSONB.has(c) ? JSON.stringify(insert[c]) : insert[c]));
  const values = cols.map((c, i) => (JSONB.has(c) ? `$${i + 1}::text::jsonb` : `$${i + 1}`));
  const updates = Object.keys(row)
    .filter((c) => c !== 'conversation_id')
    .map((c) => `${c} = excluded.${c}`);

  const [saved] = await db().query<Json>(
    `insert into calls (${cols.join(', ')}) values (${values.join(', ')})
     on conflict (conversation_id) do update set ${updates.join(', ')}
     returning *, (xmax = 0) as inserted`,
    params
  );
  const isNew = Boolean(saved.inserted);
  delete saved.inserted;

  await logEvent(
    'call_received',
    true,
    `${String(saved.outcome).replace(/_/g, ' ')} · ${saved.caller_name ?? saved.caller_number ?? 'unknown caller'} · ${saved.duration_secs ?? 0}s${
      source === 'catch-up' ? ' · recovered by the missed-call check' : isNew ? '' : ' · delivered again'
    }`,
    conversationId
  );

  const [settings] = await db().query<{ notify_on: string }>('select notify_on from voice_settings where id = 1');
  if (shouldEmail(settings?.notify_on ?? 'all', saved.outcome)) inBackground(notifyCall(saved).catch(() => undefined));
  return { stored: true, call: saved };
}

const OUTCOME_LABEL: Record<string, string> = {
  lead: 'lead',
  enquiry: 'enquiry',
  existing_customer: 'existing customer',
  supplier_or_sales: 'supplier or sales call',
  wrong_number: 'wrong number',
  no_conversation: 'no conversation',
  failed: 'failed call',
};

function duration(secs: number | null): string {
  if (secs == null) return '';
  const m = Math.floor(secs / 60);
  const s = Math.round(secs % 60);
  return m > 0 ? `${m} min ${s} s` : `${s} s`;
}

export function callEmail(call: Json, to: string) {
  const lead = (call.lead ?? {}) as Json;
  const label = OUTCOME_LABEL[call.outcome] ?? String(call.outcome);
  const who = show(call.caller_name) || show(call.callback_number || call.caller_number) || 'Unknown caller';
  const { html, text } = renderEmail({
    eyebrow: 'Phone call',
    title: `Phone call: ${label}`,
    contact: [
      ['Name', call.caller_name || 'Not given'],
      ['Email', call.caller_email],
      ['Call back on', call.callback_number || call.caller_number || 'Number withheld'],
      ['When', formatUk(call.started_at ?? call.created_at)],
    ],
    messageLabel: 'Summary',
    message: show(call.summary) || 'No summary for this call.',
    sections: [
      {
        title: 'What the caller told us',
        rows: [
          ['Reason for calling', lead.reason_for_call],
          ['Asked for', lead.wants],
          ['Home of interest', lead.house_interest],
          ['Intended use', lead.intended_use],
          ['Site location', lead.site_location],
          ['Land', lead.land_status],
          ['Planning', lead.planning_status],
          ['Budget', lead.budget],
          ['Timeline', lead.timeline],
          ['Best time to call back', lead.preferred_callback_time],
          ['Could not answer', call.unanswered],
        ],
      },
      {
        title: 'Call',
        rows: [
          ['Called from', call.caller_number],
          ['Put through to the team', call.transferred ? 'Yes' : ''],
          ['Length', duration(call.duration_secs)],
        ],
      },
    ],
    footer: 'Prefab Homes · AI phone line',
  });
  return {
    to,
    subject: `Phone call (${label}): ${who}`,
    html,
    text,
    ...(call.caller_email ? { replyTo: String(call.caller_email) } : {}),
  };
}

/**
 * Email the team about a call, once. The claim makes sure that when the webhook and the
 * missed-call check both deliver a call, only one of them sends it. `force` is for "Send again".
 */
export async function notifyCall(call: Row, { force = false } = {}): Promise<void> {
  if (!force) {
    const [claimed] = await db().query(
      `update calls set email_claimed_at = now()
       where id = $1 and email_sent_at is null
         and (email_claimed_at is null or email_claimed_at < now() - interval '15 minutes')
       returning id`,
      [call.id]
    );
    if (!claimed) return;
  }
  const [settings] = await db().query<{ notify_email: string }>('select notify_email from voice_settings where id = 1');
  const to = settings?.notify_email || env('NOTIFY_EMAIL');
  try {
    if (!to) throw new Error('No inbox to send to: set NOTIFY_EMAIL in the server settings');
    await sendMail(callEmail(call as Json, to));
    await db().query('update calls set email_sent_at = now(), email_error = null, email_claimed_at = null where id = $1', [call.id]);
    await logEvent('email', true, `Call email sent for ${call.caller_name ?? call.caller_number ?? 'unknown caller'}`, call.conversation_id as string);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    await db().query('update calls set email_error = $2, email_claimed_at = null where id = $1', [call.id, message.slice(0, 300)]);
    await logEvent('email', false, `Call email failed: ${message}`, call.conversation_id as string);
    throw e;
  }
}
