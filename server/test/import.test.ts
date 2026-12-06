// The one-off copy of old form submissions from Supabase.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { connectPglite } from '../src/db.ts';
import { migrate } from '../src/migrate.ts';
import { importSubmissions } from '../scripts/import-supabase.ts';

test('copies old submissions once, keeps their ids and dates, and skips incomplete rows', async () => {
  const database = await connectPglite();
  await migrate(database);
  const old = [
    { id: '11111111-1111-4111-8111-111111111111', created_at: '2026-03-01T10:00:00.000Z', form_type: 'contact', name: 'Ann', email: 'ann@example.com', phone: null, message: 'Hi', project_type: null, budget: null, source_slug: null, context: null, payload: null },
    { id: '22222222-2222-4222-8222-222222222222', created_at: '2026-04-01T10:00:00.000Z', form_type: 'design_request', name: 'Ben', email: 'ben@example.com', phone: '0123', message: null, project_type: null, budget: '200000', source_slug: null, context: null, payload: { selectedBase: 'NORDY 42' } },
    { id: '33333333-3333-4333-8333-333333333333', created_at: '2026-05-01T10:00:00.000Z', form_type: 'contact', name: '', email: 'x@example.com' },
  ];
  const seen: string[] = [];
  const fakeFetch = (async (input: string | URL | Request, init?: RequestInit) => {
    seen.push(String((init?.headers as Record<string, string>)?.apikey));
    return Response.json(String(input).includes('offset=0') ? old : []);
  }) as typeof fetch;

  const first = await importSubmissions(database, { url: 'https://old.supabase.test/', key: 'anon-key', fetchImpl: fakeFetch });
  assert.deepEqual(first, { found: 3, imported: 2, skipped: 1 });
  assert.equal(seen[0], 'anon-key');
  const rows = await database.query<Record<string, unknown>>('select * from submissions order by created_at');
  assert.equal(rows[0].created_at, '2026-03-01T10:00:00.000Z');
  assert.equal(rows[0].email_sent_at, '2026-03-01T10:00:00.000Z', 'already emailed back then');
  assert.deepEqual(rows[1].payload, { selectedBase: 'NORDY 42' });

  const second = await importSubmissions(database, { url: 'https://old.supabase.test', key: 'anon-key', fetchImpl: fakeFetch });
  assert.deepEqual(second, { found: 3, imported: 0, skipped: 3 });
  await database.close();
});
