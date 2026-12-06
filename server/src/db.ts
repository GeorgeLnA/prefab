// The one place that talks to Postgres. Everything else calls db().query(text, params).
//
// Production uses the `postgres` package against the Postgres container. Tests and the local
// preview use PGlite (Postgres compiled to WebAssembly, in memory), so they need no database
// server. Both are wrapped in the same small interface.

export type Row = Record<string, unknown>;

export interface Db {
  /** Run one statement with $1, $2... parameters and return its rows. */
  query<T extends Row = Row>(text: string, params?: unknown[]): Promise<T[]>;
  /** Run one or more statements with no parameters. */
  exec(text: string): Promise<void>;
  transaction(fn: (tx: Db) => Promise<void>): Promise<void>;
  close(): Promise<void>;
}

// Timestamps leave the database layer as ISO strings, the same as they arrive in JSON.
function normalise<T>(rows: readonly Row[]): T[] {
  return rows.map((row) => {
    const out: Row = {};
    for (const [key, value] of Object.entries(row)) out[key] = value instanceof Date ? value.toISOString() : value;
    return out as T;
  });
}

let current: Db | null = null;

export function setDb(database: Db | null): void {
  current = database;
}

export function db(): Db {
  if (!current) throw new Error('The database is not connected');
  return current;
}

type Unsafe = { unsafe: (text: string, params?: never[]) => Promise<readonly Row[]> };

export async function connectPostgres(url: string, { max = 5 } = {}): Promise<Db> {
  const { default: postgres } = await import('postgres');
  const sql = postgres(url, { max, connect_timeout: 10, onnotice: () => undefined });
  const wrap = (s: Unsafe): Db => ({
    query: async <T extends Row>(text: string, params: unknown[] = []) => normalise<T>(await s.unsafe(text, params as never[])),
    exec: async (text) => {
      await s.unsafe(text);
    },
    transaction: async (fn) => {
      await sql.begin(async (tx) => {
        await fn(wrap(tx as unknown as Unsafe));
      });
    },
    close: async () => {
      await sql.end({ timeout: 5 });
    },
  });
  return wrap(sql as unknown as Unsafe);
}

type PgliteLike = {
  query: (text: string, params?: unknown[]) => Promise<{ rows: Row[] }>;
  exec: (text: string) => Promise<unknown>;
};

/** In-memory Postgres for tests and the local preview. Not installed in production. */
export async function connectPglite(): Promise<Db> {
  const { PGlite } = await import('@electric-sql/pglite');
  const pg = new PGlite();
  const wrap = (c: PgliteLike): Db => ({
    query: async <T extends Row>(text: string, params: unknown[] = []) => normalise<T>((await c.query(text, params)).rows),
    exec: async (text) => {
      await c.exec(text);
    },
    transaction: async (fn) => {
      await pg.transaction(async (tx) => {
        await fn(wrap(tx as unknown as PgliteLike));
      });
    },
    close: async () => {
      await pg.close();
    },
  });
  return wrap(pg as unknown as PgliteLike);
}
