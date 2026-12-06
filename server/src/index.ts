// Starts the API: connect to Postgres, apply migrations, serve, and run the missed-call check.

import { connectPostgres, db, setDb, type Db } from './db.ts';
import { env } from './env.ts';
import { migrate } from './migrate.ts';
import { handle } from './app.ts';
import { createNodeServer } from './node-adapter.ts';
import { startCatchUpSchedule } from './catchup.ts';

async function connectWithRetry(url: string): Promise<Db> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const database = await connectPostgres(url);
      await database.query('select 1');
      return database;
    } catch (e) {
      if (attempt >= 30) throw e;
      console.log(`Waiting for the database (${attempt})...`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

const url = env('DATABASE_URL');
if (!url) {
  console.error('DATABASE_URL is not set.');
  process.exit(1);
}

setDb(await connectWithRetry(url));
const applied = await migrate(db());
if (applied.length) console.log(`Database updated: ${applied.join(', ')}`);

const port = Number(env('PORT')) || 3000;
const server = createNodeServer(handle, { trustProxy: env('TRUST_PROXY') === '1' });
server.listen(port, () => console.log(`Prefab API listening on ${port}`));
const stopCatchUp = startCatchUpSchedule();

async function shutdown(signal: string) {
  console.log(`${signal}: shutting down`);
  stopCatchUp();
  server.close();
  await db().close();
  process.exit(0);
}
process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
