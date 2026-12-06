// End-to-end checks of the API: website forms, the call webhook, the missed-call check, admin
// sign-in and every admin route. Runs against an in-memory Postgres with stand-ins for
// ElevenLabs and email (dev/harness.ts).
//
//   cd server && npm test

import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { boot, seedSampleCalls } from '../dev/harness.ts';
import { SAMPLE_CALLS, sampleCall } from '../dev/sample-calls.js';
import { migrate } from '../src/migrate.ts';
import { catchUpMissedCalls } from '../src/catchup.ts';

const h = await boot();
// Close the database at the end, or an open connection keeps the test run from finishing.
after(() => h.db.close());
const { call, deliver, db, emails, elevenLabs } = h;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;
const body = async (res: Response): Promise<Json> => (await res.json()) as Json;
const calls = () => db.query<Json>('select * from calls');
const byId = async (id: string) => (await db.query<Json>('select * from calls where conversation_id = $1', [id]))[0];
const postForm = (form: Json, ip = '203.0.113.50') =>
  call('/api/submissions', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(form), ip });

// --- basics ---------------------------------------------------------------------------------

test('health check answers and migrations can run again safely', async () => {
  assert.deepEqual(await body(await call('/api/health')), { ok: true });
  assert.deepEqual(await migrate(db), []);
  assert.equal((await call('/api/nothing-here')).status, 404);
});

// --- end-of-call webhook --------------------------------------------------------------------

test('webhook rejects a delivery with no signature', async () => {
  const res = await call('/api/voice/post-call', { method: 'POST', body: JSON.stringify(SAMPLE_CALLS[0]) });
  assert.equal(res.status, 401);
});

test('webhook rejects a delivery signed with the wrong secret', async () => {
  assert.equal((await deliver(SAMPLE_CALLS[0], { secret: 'not-the-secret' })).status, 401);
});

test('webhook rejects a signature over 30 minutes old', async () => {
  assert.equal((await deliver(SAMPLE_CALLS[0], { timestamp: Math.floor(Date.now() / 1000) - 31 * 60 })).status, 401);
  assert.equal((await calls()).length, 0);
});

test('stores every sample call', async () => {
  await seedSampleCalls(h);
  assert.equal((await calls()).length, SAMPLE_CALLS.length);
});

test('ignores calls from another agent in the same workspace', async () => {
  const other = sampleCall({ id: 'conv_other_agent', daysAgo: 0, hour: 9, duration: 30, from: '+447700900199', title: 'x', summary: 'x' });
  other.data.agent_id = 'agent_someone_else';
  assert.equal((await deliver(other)).status, 200);
  assert.equal(await byId('conv_other_agent'), undefined);
});

test('works out each outcome', async () => {
  assert.equal((await byId('conv_sample_01')).outcome, 'lead');
  assert.equal((await byId('conv_sample_03')).outcome, 'enquiry');
  assert.equal((await byId('conv_sample_04')).outcome, 'existing_customer');
  assert.equal((await byId('conv_sample_05')).outcome, 'supplier_or_sales');
  assert.equal((await byId('conv_sample_06')).outcome, 'no_conversation');
  assert.equal((await byId('conv_sample_08')).outcome, 'wrong_number');
  assert.equal((await byId('conv_sample_05')).lead_status, 'not_a_lead');
});

test('keeps contact details and falls back to the calling number', async () => {
  const lead = await byId('conv_sample_01');
  assert.equal(lead.caller_name, 'Priya Shah');
  assert.equal(lead.caller_email, 'p.shah@example.com');
  assert.equal(lead.callback_number, '+447700900101');
  assert.equal(lead.lead.budget, null, 'empty answers are stored as nothing, not as empty text');
  assert.equal((await byId('conv_sample_02')).unanswered, 'Can the windows be upgraded to triple glazing?');
  assert.equal(typeof lead.cost_credits, 'number');
});

test('spots a call that was put through to the team', async () => {
  const transferred = await byId('conv_sample_04');
  assert.equal(transferred.transferred, true);
  assert.equal((await byId('conv_sample_01')).transferred, false);
  assert.equal(transferred.transcript.every((t: Json) => t.message), true, 'tool-only turns are left out of the transcript');
});

test('emails every conversation once, and nothing for silent calls', async () => {
  const conversations = (await calls()).filter((c) => c.outcome !== 'no_conversation').length;
  assert.equal(emails.length, conversations);
  assert.equal((await byId('conv_sample_06')).email_sent_at, null);
  const email = emails.find((e) => e.subject.includes('Priya Shah'))!;
  assert.equal(email.to, 'inbox@example.com');
  assert.equal(email.subject, 'Phone call (lead): Priya Shah');
  assert.equal(email.replyTo, 'p.shah@example.com');
  assert.match(email.html, /Witney, Oxfordshire/);
  assert.match(email.html, /Nordy 42/);
  assert.match(email.text, /Witney, Oxfordshire/);
});

test('a repeat delivery does not duplicate the call, resend the email or reset follow-up', async () => {
  await db.query("update calls set lead_status = 'contacted' where conversation_id = 'conv_sample_01'");
  const before = emails.length;
  assert.equal((await deliver(SAMPLE_CALLS[0])).status, 200);
  await h.settled();
  assert.equal((await db.query("select id from calls where conversation_id = 'conv_sample_01'")).length, 1);
  assert.equal(emails.length, before);
  assert.equal((await byId('conv_sample_01')).lead_status, 'contacted');
});

test('escapes HTML in call emails', async () => {
  const nasty = sampleCall({
    id: 'conv_html', daysAgo: 0, hour: 9, duration: 60, from: '+447700900150', title: 't', summary: 's',
    transcript: [['user', 1, 'hi']], data: { caller_type: 'new_enquiry', is_lead: true, site_location: '<img src=x onerror=alert(1)>' },
  });
  await deliver(nasty);
  await h.settled();
  const email = emails.at(-1)!;
  assert.equal(email.html.includes('<img'), false);
  assert.match(email.html, /&lt;img/);
});

// --- website forms --------------------------------------------------------------------------

test('a contact form is stored and emailed to the inbox, with replies going to the sender', async () => {
  const before = emails.length;
  const res = await postForm({ form_type: 'contact', name: 'Jo Bloggs', email: 'Jo@Example.com', phone: '07700 900111', project_type: 'NORDY 42', budget: '100k-250k', message: 'Hello\nthere' });
  assert.equal(res.status, 201);
  const { id } = await body(res);
  await h.settled();
  const [row] = await db.query<Json>('select * from submissions where id = $1', [id]);
  assert.equal(row.email, 'jo@example.com');
  assert.equal(row.project_type, 'NORDY 42');
  assert.ok(row.email_sent_at);
  assert.equal(emails.length, before + 1);
  const mail = emails.at(-1)!;
  assert.equal(mail.subject, 'Contact form: Jo Bloggs');
  assert.equal(mail.replyTo, 'jo@example.com');
  assert.match(mail.html, /NORDY 42/);
});

test('forms are checked before anything is stored', async () => {
  const count = async () => (await db.query<{ n: number }>('select count(*)::int as n from submissions'))[0].n;
  const before = await count();
  const cases: Array<[Json, RegExp]> = [
    [{ form_type: 'contact', email: 'a@b.co' }, /name/],
    [{ form_type: 'contact', name: 'A', email: 'not-an-email' }, /email/],
    [{ form_type: 'nonsense', name: 'A', email: 'a@b.co' }, /Unknown form/],
    [{ form_type: 'contact', name: 'A', email: 'a@b.co', message: 'x'.repeat(5001) }, /too long/],
    [{ form_type: 'contact', name: 'A', email: 'a@b.co', phone: 'call me maybe' }, /phone/],
    [{ form_type: 'design_request', name: 'A', email: 'a@b.co', phone: '0123456', payload: { nested: { no: 1 } } }, /design details/],
    [{ form_type: 'review', name: 'A', email: 'a@b.co', rating: 7, text: 'hi' }, /star rating/],
  ];
  for (const [i, [form, message]] of cases.entries()) {
    const res = await postForm(form, `203.0.113.${100 + i}`);
    assert.equal(res.status, 400, JSON.stringify(form).slice(0, 60));
    assert.match((await body(res)).error, message);
  }
  const big = await postForm({ form_type: 'contact', name: 'A', email: 'a@b.co', message: 'x'.repeat(70_000) }, '203.0.113.120');
  assert.equal(big.status, 413);
  assert.equal(await count(), before);
});

test('a form with the hidden anti-spam field filled looks accepted but is dropped', async () => {
  const before = emails.length;
  const res = await postForm({ form_type: 'contact', name: 'Bot', email: 'bot@spam.test', company_website: 'http://spam.test' }, '203.0.113.130');
  assert.equal(res.status, 201);
  await h.settled();
  assert.equal((await db.query("select 1 from submissions where email = 'bot@spam.test'")).length, 0);
  assert.equal(emails.length, before);
  assert.ok((await db.query("select 1 from events where kind = 'form_blocked'")).length > 0);
});

test('one address can send five forms in ten minutes, not six; others are unaffected', async () => {
  for (let i = 0; i < 5; i += 1) {
    assert.equal((await postForm({ form_type: 'contact', name: `Rate ${i}`, email: 'rate@example.com' }, '203.0.113.200')).status, 201);
  }
  const sixth = await postForm({ form_type: 'contact', name: 'Rate 6', email: 'rate@example.com' }, '203.0.113.200');
  assert.equal(sixth.status, 429);
  assert.equal((await postForm({ form_type: 'contact', name: 'Other', email: 'other@example.com' }, '203.0.113.201')).status, 201);
  await h.settled();
});

test('a review is kept for checking, with the name line the customer agreed to', async () => {
  const res = await postForm({ form_type: 'review', name: 'Sam Turner', email: 'sam@example.com', rating: 4.5, text: 'Great build.', house: 'Nordy 35', area: 'Oxfordshire', show_as: 'first_name' }, '203.0.113.140');
  assert.equal(res.status, 201);
  await h.settled();
  const [row] = await db.query<Json>("select * from submissions where email = 'sam@example.com'");
  assert.equal(row.form_type, 'contact');
  assert.equal(row.context, 'review');
  assert.equal(row.payload.attribution, 'Sam, Oxfordshire');
  assert.match(row.message, /Rating: 4.5 out of 5/);
  assert.equal(emails.at(-1)!.subject, 'Customer review: Sam Turner');
});

test('a design request keeps its answers and shows them in the email', async () => {
  const res = await postForm({ form_type: 'design_request', name: 'Olu Ade', email: 'olu@example.com', phone: '07700 900222', budget: '300000', payload: { selectedBase: 'MODULAR HOME X16', smartHome: true, name: 'Olu Ade' } }, '203.0.113.141');
  assert.equal(res.status, 201);
  await h.settled();
  const [row] = await db.query<Json>("select * from submissions where email = 'olu@example.com'");
  assert.equal(row.payload.selectedBase, 'MODULAR HOME X16');
  const mail = emails.at(-1)!;
  assert.match(mail.html, /Selected Base/);
  assert.match(mail.html, /MODULAR HOME X16/);
});

test('escapes HTML in form emails', async () => {
  await postForm({ form_type: 'contact', name: '<script>alert(1)</script>', email: 'x@example.com', message: '<b>hi</b>' }, '203.0.113.142');
  await h.settled();
  const mail = emails.at(-1)!;
  assert.equal(mail.html.includes('<script>'), false);
  assert.equal(mail.html.includes('<b>hi'), false);
});

// --- admin sign-in --------------------------------------------------------------------------

const loginWith = (password: string) =>
  call('/api/admin/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password }) });
let token = '';
const admin = (path: string, init: RequestInit = {}) =>
  call(`/api${path}`, { ...init, headers: { 'x-admin-token': token, 'content-type': 'application/json', ...(init.headers ?? {}) } });

test('refuses the wrong password, including the old one', async () => {
  assert.equal((await loginWith('1900')).status, 401);
});

test('accepts the right password and returns a session', async () => {
  const res = await loginWith(process.env.ADMIN_PASSWORD!);
  assert.equal(res.status, 200);
  token = (await body(res)).token;
  assert.ok(token);
});

test('every admin route needs the session', async () => {
  const [c] = await calls();
  const [s] = await db.query<Json>('select id from submissions limit 1');
  const paths = ['/admin/calls', '/admin/submissions', '/admin/settings', '/admin/status', '/admin/events', `/admin/calls/${c.id}`, `/admin/calls/${c.id}/audio`];
  for (const path of paths) {
    assert.equal((await call(`/api${path}`)).status, 401, path);
    assert.equal((await call(`/api${path}`, { headers: { 'x-admin-token': 'made.up' } })).status, 401, path);
  }
  assert.equal((await call(`/api/admin/submissions/${s.id}`, { method: 'DELETE' })).status, 401);
  const expired = `${Date.now() - 1000}.${token.split('.')[1]}`;
  assert.equal((await call('/api/admin/calls', { headers: { 'x-admin-token': expired } })).status, 401);
});

test('locks sign-in after ten wrong passwords', async () => {
  for (let i = 0; i < 10; i += 1) await loginWith('guess');
  assert.equal((await loginWith(process.env.ADMIN_PASSWORD!)).status, 429);
  await db.query("delete from events where kind = 'admin_login'");
});

test('a short password or a missing session secret cannot be used at all', async () => {
  const real = { password: process.env.ADMIN_PASSWORD!, secret: process.env.SESSION_SECRET! };
  process.env.ADMIN_PASSWORD = '1900';
  assert.equal((await loginWith('1900')).status, 503);
  assert.equal((await admin('/admin/calls')).status, 401);
  process.env.ADMIN_PASSWORD = real.password;
  process.env.SESSION_SECRET = '';
  assert.equal((await loginWith(real.password)).status, 503);
  process.env.SESSION_SECRET = real.secret;
  assert.equal((await admin('/admin/calls')).status, 200);
});

// --- admin: submissions ---------------------------------------------------------------------

test('lists submissions newest first', async () => {
  const { submissions } = await body(await admin('/admin/submissions'));
  assert.ok(submissions.length >= 10);
  assert.ok(submissions[0].created_at >= submissions.at(-1).created_at);
  assert.equal(submissions.some((s: Json) => s.email === 'bot@spam.test'), false);
});

test('edits a submission and refuses an empty name', async () => {
  const [s] = await db.query<Json>("select id from submissions where email = 'jo@example.com'");
  const res = await admin(`/admin/submissions/${s.id}`, { method: 'PATCH', body: JSON.stringify({ name: 'Joanna Bloggs', budget: '' }) });
  const { submission } = await body(res);
  assert.equal(submission.name, 'Joanna Bloggs');
  assert.equal(submission.budget, null);
  assert.equal((await admin(`/admin/submissions/${s.id}`, { method: 'PATCH', body: JSON.stringify({ name: ' ' }) })).status, 400);
  assert.equal((await admin('/admin/submissions/not-an-id', { method: 'PATCH', body: '{}' })).status, 404);
});

test('sends a submission email again and deletes a submission', async () => {
  const [s] = await db.query<Json>("select id from submissions where email = 'jo@example.com'");
  const before = emails.length;
  assert.equal((await admin(`/admin/submissions/${s.id}/email`, { method: 'POST' })).status, 200);
  assert.equal(emails.length, before + 1);
  assert.equal((await admin(`/admin/submissions/${s.id}`, { method: 'DELETE' })).status, 200);
  assert.equal((await db.query('select 1 from submissions where id = $1', [s.id])).length, 0);
});

// --- admin: calls ---------------------------------------------------------------------------

test('lists calls without transcripts, newest first', async () => {
  const { calls: list } = await body(await admin('/admin/calls?days=30'));
  assert.equal(list.length, (await calls()).length);
  assert.equal('transcript' in list[0], false);
  assert.equal('raw' in list[0], false);
  assert.ok(list[0].created_at >= list.at(-1).created_at);
  const week = await body(await admin('/admin/calls?days=7'));
  assert.ok(week.calls.length < list.length);
});

test('opens one call with transcript, details and checks', async () => {
  const id = (await byId('conv_sample_01')).id;
  const { call: detail } = await body(await admin(`/admin/calls/${id}`));
  assert.ok(detail.transcript.length > 10);
  assert.equal(detail.lead.site_location, 'Witney, Oxfordshire');
  assert.equal(detail.evaluation.next_step_clear.result, 'success');
  assert.equal('raw' in detail, false);
  assert.equal((await admin('/admin/calls/not-a-real-id')).status, 404);
});

test('saves follow-up status and notes, and refuses unknown values', async () => {
  const id = (await byId('conv_sample_02')).id;
  const res = await admin(`/admin/calls/${id}`, { method: 'PATCH', body: JSON.stringify({ lead_status: 'qualified', notes: 'Rang back, sending quote.' }) });
  assert.equal((await body(res)).call.lead_status, 'qualified');
  assert.equal((await byId('conv_sample_02')).notes, 'Rang back, sending quote.');
  assert.equal((await admin(`/admin/calls/${id}`, { method: 'PATCH', body: JSON.stringify({ lead_status: 'hacked' }) })).status, 400);
});

test('plays the recording through the server', async () => {
  const res = await admin(`/admin/calls/${(await byId('conv_sample_01')).id}/audio`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') ?? '', /^audio\//);
  assert.ok((await res.arrayBuffer()).byteLength > 1000);
});

test('sends a call email again on request', async () => {
  const before = emails.length;
  assert.equal((await admin(`/admin/calls/${(await byId('conv_sample_02')).id}/email`, { method: 'POST' })).status, 200);
  assert.equal(emails.length, before + 1);
});

test('deletes a call here only, or everywhere', async () => {
  assert.equal((await admin(`/admin/calls/${(await byId('conv_sample_08')).id}`, { method: 'DELETE' })).status, 200);
  assert.equal(await byId('conv_sample_08'), undefined);
  assert.equal(elevenLabs.deletedConversations.length, 0);
  assert.equal((await admin(`/admin/calls/${(await byId('conv_html')).id}?everywhere=1`, { method: 'DELETE' })).status, 200);
  assert.deepEqual(elevenLabs.deletedConversations, ['conv_html']);
});

test('a deleted call stays deleted when ElevenLabs delivers it again', async () => {
  const sample08 = SAMPLE_CALLS.find((e: Json) => e.data.conversation_id === 'conv_sample_08')!;
  assert.equal((await deliver(sample08)).status, 200);
  assert.equal(await byId('conv_sample_08'), undefined);
});

// --- missed-call check ----------------------------------------------------------------------

test('recovers a call the webhook never delivered, stores it once and emails once', async () => {
  const missed = sampleCall({
    id: 'conv_missed_01', daysAgo: 0, hour: 8, duration: 120, from: '+447700900301', title: 'Missed while the server was down',
    summary: 'Wants a quote for a Skandy 100.', transcript: [['user', 3, 'Hi, I want a quote.']],
    data: { caller_name: 'Alex Morgan', caller_type: 'new_enquiry', is_lead: true, house_interest: 'Skandy 100' },
  });
  // ElevenLabs has it; the webhook never arrived.
  elevenLabs.conversations.set('conv_missed_01', missed.data);
  const before = emails.length;
  const result = await catchUpMissedCalls();
  await h.settled();
  assert.deepEqual(result.recovered, ['conv_missed_01']);
  const row = await byId('conv_missed_01');
  assert.equal(row.caller_name, 'Alex Morgan');
  assert.ok(row.email_sent_at);
  assert.equal(emails.length, before + 1);
  assert.match(emails.at(-1)!.subject, /Alex Morgan/);
  const [logged] = await db.query<Json>("select * from events where kind = 'missed_call_check' order by id desc limit 1");
  assert.match(logged.detail, /Recovered 1 call/);
});

test('the next check recovers nothing, and a late webhook neither duplicates nor re-emails', async () => {
  const before = emails.length;
  const again = await catchUpMissedCalls();
  assert.deepEqual(again.recovered, []);
  const late = { type: 'post_call_transcription', data: elevenLabs.conversations.get('conv_missed_01') };
  assert.equal((await deliver(late)).status, 200);
  await h.settled();
  assert.equal((await db.query("select 1 from calls where conversation_id = 'conv_missed_01'")).length, 1);
  assert.equal(emails.length, before);
});

test('the check skips calls still in progress, and calls the team deleted', async () => {
  const live = sampleCall({ id: 'conv_live_01', daysAgo: 0, hour: 8, duration: 30, from: '+447700900302', title: 't', summary: 's', status: 'in-progress' });
  elevenLabs.conversations.set('conv_live_01', live.data);
  // conv_sample_08 was deleted in the admin panel earlier; ElevenLabs still has it.
  const result = await catchUpMissedCalls();
  assert.deepEqual(result.recovered, []);
  assert.equal(await byId('conv_live_01'), undefined);
  assert.equal(await byId('conv_sample_08'), undefined);
  live.data.status = 'done';
  assert.deepEqual((await catchUpMissedCalls()).recovered, ['conv_live_01']);
  await h.settled();
});

test('webhook and missed-call check arriving together send one email', async () => {
  const both = sampleCall({
    id: 'conv_race_01', daysAgo: 0, hour: 8, duration: 60, from: '+447700900303', title: 't', summary: 's',
    transcript: [['user', 1, 'hi']], data: { caller_name: 'Race Test', caller_type: 'new_enquiry', is_lead: true },
  });
  elevenLabs.conversations.set('conv_race_01', both.data);
  const before = emails.length;
  await Promise.all([deliver(both), catchUpMissedCalls(), deliver(both)]);
  await h.settled();
  assert.equal((await db.query("select 1 from calls where conversation_id = 'conv_race_01'")).length, 1);
  assert.equal(emails.filter((e) => e.subject.includes('Race Test')).length, 1);
  assert.equal(emails.length, before + 1);
});

// --- assistant settings ---------------------------------------------------------------------

test('saving writes hours, notes and hand-over into the assistant', async () => {
  const res = await admin('/admin/settings', {
    method: 'PUT',
    body: JSON.stringify({
      transfers_enabled: true,
      transfer_number: '07495 788669',
      team_notes: 'Closed 24 December to 2 January.',
      hours: {
        mon: { open: '08:00', close: '18:00' }, tue: { open: '08:00', close: '18:00' }, wed: { open: '08:00', close: '18:00' },
        thu: { open: '08:00', close: '18:00' }, fri: { open: '08:00', close: '17:00' }, sat: { open: '10:00', close: '16:00' }, sun: null,
      },
    }),
  });
  const { settings } = await body(res);
  assert.equal(settings.transfer_number, '+447495788669');
  assert.equal(settings.sync_error, null);
  assert.ok(settings.synced_at);
  assert.equal(settings.hours.fri.close, '17:00');
  const sent = elevenLabs.agentUpdates.at(-1)!.conversation_config.agent.prompt;
  assert.match(sent.prompt, /Monday to Thursday 08:00 to 18:00; Friday 08:00 to 17:00; Saturday 10:00 to 16:00; Sunday closed/);
  assert.match(sent.prompt, /Closed 24 December to 2 January\./);
  assert.match(sent.prompt, /Putting a caller through to a person: AVAILABLE/);
  assert.match(sent.prompt, /^# Script/, 'the rest of the script is left as it was');
  const rule = sent.built_in_tools.transfer_to_number.params.transfer_rules[0].provider_configs[0].config;
  assert.equal(rule.type, 'twilio_warm_conference_transfer');
  assert.equal(rule.transfer_destination.destination, '+447495788669');
  assert.ok(sent.built_in_tools.end_call);
});

test('switching hand-over off removes the transfer tool', async () => {
  await admin('/admin/settings', { method: 'PUT', body: JSON.stringify({ transfers_enabled: false }) });
  const sent = elevenLabs.agentUpdates.at(-1)!.conversation_config.agent.prompt;
  assert.equal(sent.built_in_tools.transfer_to_number, null);
  assert.match(sent.prompt, /NOT AVAILABLE/);
  assert.equal((sent.prompt.match(/live-settings:start/g) ?? []).length, 1, 'the live block is replaced, not repeated');
});

test('refuses bad settings', async () => {
  const put = (b: Json) => admin('/admin/settings', { method: 'PUT', body: JSON.stringify(b) });
  assert.equal((await put({ transfers_enabled: true, transfer_number: '' })).status, 400);
  assert.equal((await put({ transfer_number: 'call me' })).status, 400);
  assert.equal((await put({ hours: { mon: { open: '18:00', close: '08:00' } } })).status, 400);
  assert.equal((await put({ notify_email: 'not an email' })).status, 400);
});

test('email setting "leads" skips an ordinary enquiry and uses the chosen inbox', async () => {
  await admin('/admin/settings', { method: 'PUT', body: JSON.stringify({ notify_on: 'leads', notify_email: 'sales@example.com' }) });
  const before = emails.length;
  await deliver(sampleCall({ id: 'conv_enquiry', daysAgo: 0, hour: 9, duration: 40, from: '+447700900160', title: 't', summary: 's', transcript: [['user', 1, 'hi']], data: { caller_type: 'new_enquiry', is_lead: false } }));
  await h.settled();
  assert.equal(emails.length, before);
  await deliver(sampleCall({ id: 'conv_lead', daysAgo: 0, hour: 9, duration: 40, from: '+447700900161', title: 't', summary: 's', transcript: [['user', 1, 'hi']], data: { caller_type: 'new_enquiry', is_lead: true } }));
  await h.settled();
  assert.equal(emails.length, before + 1);
  assert.equal(emails.at(-1)!.to, 'sales@example.com');
});

test('reports its own status and keeps a log', async () => {
  const status = await body(await admin('/admin/status'));
  assert.deepEqual(status.configured, { elevenlabs_api_key: true, agent_id: true, webhook_secret: true, email: true });
  assert.deepEqual(status.agent.phone_numbers, ['+441632960123']);
  assert.ok(status.last_call_at);
  const { events } = await body(await admin('/admin/events'));
  assert.ok(events.some((e: Json) => e.kind === 'webhook_rejected' && !e.ok));
  assert.ok(events.some((e: Json) => e.kind === 'call_received' && e.ok));
  assert.ok(events.some((e: Json) => e.kind === 'settings'));
  assert.ok(events.some((e: Json) => e.kind === 'form_received'));
});
