// Applies server/migrations/*.sql in name order, each once, inside a transaction.
// Runs on every start, so a deploy with a new migration file updates the database by itself.

import { readdir, readFile } from 'node:fs/promises';
import type { Db } from './db.ts';

const MIGRATIONS = new URL('../migrations/', import.meta.url);

export async function migrate(database: Db): Promise<string[]> {
  await database.exec(
    'create table if not exists schema_migrations (version text primary key, applied_at timestamptz not null default now())'
  );
  const done = new Set(
    (await database.query<{ version: string }>('select version from schema_migrations')).map((r) => r.version)
  );
  const applied: string[] = [];
  for (const file of (await readdir(MIGRATIONS)).filter((f) => f.endsWith('.sql')).sort()) {
    if (done.has(file)) continue;
    const text = await readFile(new URL(file, MIGRATIONS), 'utf8');
    await database.transaction(async (tx) => {
      await tx.exec(text);
      await tx.query('insert into schema_migrations (version) values ($1)', [file]);
    });
    applied.push(file);
  }
  return applied;
}
