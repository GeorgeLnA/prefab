// The activity log shown at the bottom of the admin panel's Phone assistant tab.

import { db } from './db.ts';

/** Write a line to the log. Never throws. */
export async function logEvent(kind: string, ok: boolean, detail: string, conversationId?: string | null): Promise<void> {
  try {
    await db().query('insert into events (kind, ok, detail, conversation_id) values ($1, $2, $3, $4)', [
      kind,
      ok,
      detail.slice(0, 1000),
      conversationId ?? null,
    ]);
  } catch (e) {
    console.error('logEvent failed', e);
  }
  if (!ok) console.error(`[${kind}] ${detail}`);
}
