// Runs the real API in this process with an in-memory Postgres (PGlite), a stand-in for the
// ElevenLabs API and captured email. Used by the tests and the local admin preview. Nothing
// leaves this computer.

import { createHmac } from 'node:crypto';
import { connectPglite, connectPostgres, setDb, type Db } from '../src/db.ts';
import { migrate } from '../src/migrate.ts';
import { handle } from '../src/app.ts';
import { setMailSender, type Mail } from '../src/email.ts';
import { settled } from '../src/background.ts';
import { resetRateLimits } from '../src/submissions.ts';
import { SAMPLE_AGENT_ID, SAMPLE_CALLS } from './sample-calls.js';

export const LOCAL_ENV: Record<string, string> = {
  ADMIN_PASSWORD: 'local-preview-only',
  SESSION_SECRET: 'local-session-secret-local-session-secret-0000',
  ELEVENLABS_API_KEY: 'local',
  ELEVENLABS_AGENT_ID: SAMPLE_AGENT_ID,
  ELEVENLABS_WEBHOOK_SECRET: 'local-webhook-secret',
  ELEVENLABS_API_URL: 'https://elevenlabs.local',
  GMAIL_USER: 'prefabhomes.uk@example.com',
  GMAIL_APP_PASSWORD: 'local',
  NOTIFY_EMAIL: 'inbox@example.com',
  PUBLIC_URL: 'http://localhost:5184',
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;

/** Two seconds of a quiet tone as a WAV file, standing in for a call recording. */
function tone(): Buffer {
  const rate = 8000;
  const samples = rate * 2;
  const buffer = Buffer.alloc(44 + samples * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + samples * 2, 4);
  buffer.write('WAVEfmt ', 8);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(rate, 24);
  buffer.writeUInt32LE(rate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(samples * 2, 40);
  for (let i = 0; i < samples; i += 1) buffer.writeInt16LE(Math.round(Math.sin((i / rate) * 2 * Math.PI * 440) * 4000), 44 + i * 2);
  return buffer;
}

/** A stand-in for the parts of the ElevenLabs API the server calls. */
function fakeElevenLabs() {
  const agentUpdates: Json[] = [];
  const deletedConversations: string[] = [];
  /** Conversations ElevenLabs knows about, keyed by id, in the shape GET /conversations/{id} returns. */
  const conversations = new Map<string, Json>();
  const agent: Json = {
    name: 'Prefab Homes phone assistant (local stand-in)',
    phone_numbers: [{ phone_number: '+441632960123' }],
    conversation_config: {
      agent: {
        prompt: { prompt: '# Script\n\n# Live settings\n\n<!-- live-settings:start -->\n<!-- live-settings:end -->\n', built_in_tools: {} },
      },
    },
  };

  const respond = (path: string, method: string, body: Json | null): Response => {
    if (path.startsWith('/v1/convai/agents/')) {
      if (method === 'PATCH' && body) {
        agentUpdates.push(body);
        Object.assign(agent.conversation_config.agent.prompt, body.conversation_config.agent.prompt);
      }
      return Response.json(agent);
    }
    const list = path.match(/^\/v1\/convai\/conversations\?(.*)$/);
    if (list && method === 'GET') {
      const q = new URLSearchParams(list[1]);
      const after = Number(q.get('call_start_after_unix') ?? 0);
      const size = Number(q.get('page_size') ?? 30);
      const offset = Number(q.get('cursor') ?? 0);
      const all = [...conversations.values()]
        .filter((c) => c.agent_id === q.get('agent_id') && c.metadata.start_time_unix_secs >= after)
        .sort((a, b) => b.metadata.start_time_unix_secs - a.metadata.start_time_unix_secs);
      const page = all.slice(offset, offset + size);
      return Response.json({
        conversations: page.map((c) => ({
          agent_id: c.agent_id,
          conversation_id: c.conversation_id,
          start_time_unix_secs: c.metadata.start_time_unix_secs,
          status: c.status,
        })),
        has_more: offset + size < all.length,
        next_cursor: offset + size < all.length ? String(offset + size) : null,
      });
    }
    const one = path.match(/^\/v1\/convai\/conversations\/([^/?]+)(\/audio)?$/);
    if (one) {
      const id = decodeURIComponent(one[1]);
      if (one[2]) return new Response(new Uint8Array(tone()), { headers: { 'content-type': 'audio/wav' } });
      if (method === 'DELETE') {
        deletedConversations.push(id);
        conversations.delete(id);
        return Response.json({});
      }
      const found = conversations.get(id);
      return found ? Response.json(found) : new Response('not found', { status: 404 });
    }
    return new Response('not found', { status: 404 });
  };

  const realFetch = globalThis.fetch;
  globalThis.fetch = async (input: string | URL | Request, init: RequestInit = {}) => {
    const url = String(input instanceof Request ? input.url : input);
    if (url.startsWith(LOCAL_ENV.ELEVENLABS_API_URL)) {
      const body = typeof init.body === 'string' ? (JSON.parse(init.body) as Json) : null;
      return respond(url.slice(LOCAL_ENV.ELEVENLABS_API_URL.length), init.method ?? 'GET', body);
    }
    return realFetch(input, init);
  };

  return { agent, agentUpdates, deletedConversations, conversations };
}

export interface Harness {
  db: Db;
  emails: Mail[];
  elevenLabs: ReturnType<typeof fakeElevenLabs>;
  /** Call the API as a browser or ElevenLabs would. `ip` sets the caller's address. */
  call: (path: string, init?: RequestInit & { ip?: string }) => Promise<Response>;
  /** Deliver an end-of-call event the way ElevenLabs does, signed with the webhook secret. */
  deliver: (event: Json, opts?: { secret?: string; timestamp?: number }) => Promise<Response>;
  /** Wait for background work such as emails. */
  settled: () => Promise<void>;
}

/**
 * The database for tests. By default PGlite is called directly. With TEST_DB=wire the API talks
 * to it over the Postgres network protocol through the same `postgres` driver as production, so
 * the production database code is what gets tested.
 */
async function testDatabase(): Promise<Db> {
  if (process.env.TEST_DB !== 'wire') return connectPglite();
  const { PGlite } = await import('@electric-sql/pglite');
  const { PGLiteSocketServer } = await import('@electric-sql/pglite-socket');
  const pg = new PGlite();
  const port = 40000 + Math.floor(Math.random() * 20000);
  const server = new PGLiteSocketServer({ db: pg, port, host: '127.0.0.1' });
  await server.start();
  const database = await connectPostgres(`postgres://postgres:postgres@127.0.0.1:${port}/postgres`, { max: 1 });
  return {
    ...database,
    close: async () => {
      await database.close();
      await server.stop();
      await pg.close();
    },
  };
}

export async function boot(): Promise<Harness> {
  for (const [key, value] of Object.entries(LOCAL_ENV)) process.env[key] ??= value;
  const database = await testDatabase();
  setDb(database);
  await migrate(database);
  resetRateLimits();

  const emails: Mail[] = [];
  setMailSender(async (mail) => {
    emails.push(mail);
  });
  const elevenLabs = fakeElevenLabs();

  const call = (path: string, init: RequestInit & { ip?: string } = {}) => {
    const { ip = '203.0.113.10', ...rest } = init;
    return handle(new Request(`http://local.test${path}`, rest), { ip });
  };

  const deliver = (event: Json, { secret = process.env.ELEVENLABS_WEBHOOK_SECRET ?? '', timestamp = Math.floor(Date.now() / 1000) } = {}) => {
    const body = JSON.stringify(event);
    const signature = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
    return call('/api/voice/post-call', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'elevenlabs-signature': `t=${timestamp},v0=${signature}` },
      body,
    });
  };

  return { db: database, emails, elevenLabs, call, deliver, settled };
}

/** Load the sample calls through the real webhook, then date each to when it "happened". */
export async function seedSampleCalls(h: Harness): Promise<void> {
  for (const event of SAMPLE_CALLS) {
    h.elevenLabs.conversations.set(event.data.conversation_id, event.data);
    const res = await h.deliver(event);
    if (!res.ok) throw new Error(`Sample call ${event.data.conversation_id} was rejected: ${await res.text()}`);
  }
  await h.db.exec(`update calls set created_at = started_at + make_interval(secs => coalesce(duration_secs, 0))`);
  await h.settled();
}

/** A few made-up website form submissions, sent through the real form endpoint. */
export async function seedSampleSubmissions(h: Harness): Promise<void> {
  const forms: Json[] = [
    { form_type: 'contact', name: 'Hannah Ellis', email: 'hannah.ellis@example.com', phone: '07700 900201', project_type: 'NORDY 42', budget: '100k-250k', message: 'Looking at a garden annexe for my dad near Abingdon. Could you send the floor plan and a rough timeline?' },
    { form_type: 'quote', name: 'Marcus Reid', email: 'marcus.reid@example.com', phone: '07700 900202', source_slug: 'skandy-100', context: 'Quote', message: 'Plot in Didcot with outline planning.' },
    { form_type: 'design_request', name: 'Olivia Grant', email: 'olivia.grant@example.com', phone: '07700 900203', budget: '320000', payload: { selectedBase: 'MODULAR HOME X16', size: '160', floors: '1', rooms: '3', bathrooms: '2', timeline: '6-12 months', location: 'Bicester', smartHome: true, solarPanels: true } },
    { form_type: 'review', name: 'Sam Turner', email: 'sam.turner@example.com', rating: 5, text: 'Smooth from first call to handover.', house: 'Nordy 35', area: 'Oxfordshire', show_as: 'first_name' },
  ];
  for (const [i, form] of forms.entries()) {
    const res = await h.call('/api/submissions', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(form),
      ip: `198.51.100.${i + 1}`,
    });
    if (!res.ok) throw new Error(`Sample form was rejected: ${await res.text()}`);
  }
  await h.db.exec(
    `update submissions set created_at = now() - (n.rn * interval '19 hours')
     from (select id as sid, row_number() over (order by created_at) as rn from submissions) n where n.sid = submissions.id`
  );
  await h.settled();
}
