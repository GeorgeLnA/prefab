// Copies the website's existing form submissions from the old Supabase project into this database.
// Safe to run more than once: a submission already here is skipped.
//
// On the server:
//   cd /opt/prefab/deploy
//   docker compose exec api node scripts/import-supabase.ts --url https://YOUR-PROJECT.supabase.co --key YOUR-ANON-KEY
//
// The URL and key are the old VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from the website's
// hosting settings. The old table had row level security switched off, so the public key can read it.

import { pathToFileURL } from 'node:url';
import { connectPostgres, type Db } from '../src/db.ts';
import { migrate } from '../src/migrate.ts';

const FORM_TYPES = new Set(['contact', 'design_request', 'quote', 'floor_plan']);
const PAGE = 1000;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;

export async function importSubmissions(
  database: Db,
  { url, key, fetchImpl = fetch }: { url: string; key: string; fetchImpl?: typeof fetch }
): Promise<{ found: number; imported: number; skipped: number }> {
  const base = url.replace(/\/$/, '');
  let found = 0;
  let imported = 0;
  let skipped = 0;
  for (let offset = 0; ; offset += PAGE) {
    const res = await fetchImpl(`${base}/rest/v1/submissions?select=*&order=created_at.asc&limit=${PAGE}&offset=${offset}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
    if (!res.ok) throw new Error(`Supabase answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const rows = (await res.json()) as Json[];
    found += rows.length;
    for (const r of rows) {
      if (!r.id || !FORM_TYPES.has(r.form_type) || !r.name || !r.email) {
        skipped += 1;
        continue;
      }
      // They were emailed when they arrived, so they are marked as sent.
      const inserted = await database.query(
        `insert into submissions (id, created_at, form_type, name, email, phone, message, project_type, budget, source_slug, context, payload, email_sent_at)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::text::jsonb, $2)
         on conflict (id) do nothing returning id`,
        [
          r.id,
          r.created_at,
          r.form_type,
          r.name,
          r.email,
          r.phone ?? null,
          r.message ?? null,
          r.project_type ?? null,
          r.budget ?? null,
          r.source_slug ?? null,
          r.context ?? null,
          r.payload ? JSON.stringify(r.payload) : null,
        ]
      );
      if (inserted.length) imported += 1;
      else skipped += 1;
    }
    if (rows.length < PAGE) break;
  }
  return { found, imported, skipped };
}

function arg(name: string): string {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? (process.argv[i + 1] ?? '') : '';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const url = arg('url') || process.env.OLD_SUPABASE_URL || '';
  const key = arg('key') || process.env.OLD_SUPABASE_KEY || '';
  if (!url || !key || !process.env.DATABASE_URL) {
    console.error('Usage: node scripts/import-supabase.ts --url https://YOUR-PROJECT.supabase.co --key YOUR-ANON-KEY (DATABASE_URL must be set)');
    process.exit(1);
  }
  const database = await connectPostgres(process.env.DATABASE_URL);
  await migrate(database);
  const result = await importSubmissions(database, { url, key });
  console.log(`Found ${result.found} submissions in Supabase: ${result.imported} imported, ${result.skipped} already here or incomplete.`);
  await database.close();
}
