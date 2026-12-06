// Missed-call check. Every 15 minutes, ask ElevenLabs for this assistant's recent calls and store
// any the webhook did not deliver (the server was down, a deploy was restarting, a delivery
// failed every retry). It uses the same code as the webhook, so a recovered call is stored and
// emailed exactly as it would have been.

import { db } from './db.ts';
import { env } from './env.ts';
import { elevenLabs } from './elevenlabs.ts';
import { logEvent } from './events.ts';
import { storeCall, type Json } from './calls.ts';

export const CATCH_UP_EVERY_MS = 15 * 60 * 1000;
// A call that started before the newest stored one can finish after it, so look back further.
const OVERLAP_SECS = 2 * 60 * 60;
const FIRST_RUN_SECS = 24 * 60 * 60;
const MAX_LOOKBACK_SECS = 30 * 24 * 60 * 60;
// Calls still in progress or being analysed are picked up on a later run.
const FINISHED = new Set(['done', 'failed']);

let running = false;

export interface CatchUpResult {
  skipped?: string;
  checked: number;
  recovered: string[];
}

export async function catchUpMissedCalls(now = Date.now()): Promise<CatchUpResult> {
  const agentId = env('ELEVENLABS_AGENT_ID');
  if (!env('ELEVENLABS_API_KEY') || !agentId) return { skipped: 'ElevenLabs is not connected', checked: 0, recovered: [] };
  if (running) return { skipped: 'already running', checked: 0, recovered: [] };
  running = true;
  try {
    const [row] = await db().query<{ newest: string | null }>('select max(started_at) as newest from calls where agent_id = $1', [
      agentId,
    ]);
    const nowSecs = Math.floor(now / 1000);
    const newest = row?.newest ? Math.floor(new Date(row.newest).getTime() / 1000) : null;
    const from = newest !== null ? newest - OVERLAP_SECS : nowSecs - FIRST_RUN_SECS;
    const after = Math.max(from, nowSecs - MAX_LOOKBACK_SECS);

    const finished: string[] = [];
    let cursor: string | null = null;
    for (let page = 0; page < 50; page += 1) {
      const query = new URLSearchParams({ agent_id: agentId, call_start_after_unix: String(after), page_size: '100' });
      if (cursor) query.set('cursor', cursor);
      const res: Json = await elevenLabs<Json>(`/v1/convai/conversations?${query}`);
      for (const c of res.conversations ?? []) if (FINISHED.has(c.status)) finished.push(String(c.conversation_id));
      if (!res.has_more || !res.next_cursor) break;
      cursor = String(res.next_cursor);
    }

    const known = new Set<string>();
    for (let i = 0; i < finished.length; i += 100) {
      const batch = finished.slice(i, i + 100);
      const marks = batch.map((_, j) => `$${j + 1}`).join(', ');
      const rows = await db().query<{ conversation_id: string }>(
        `select conversation_id from calls where conversation_id in (${marks})
         union select conversation_id from deleted_calls where conversation_id in (${marks})`,
        batch
      );
      for (const r of rows) known.add(r.conversation_id);
    }

    const recovered: string[] = [];
    for (const id of finished.filter((c) => !known.has(c))) {
      const data = await elevenLabs<Json>(`/v1/convai/conversations/${encodeURIComponent(id)}`);
      if (data.agent_id && data.agent_id !== agentId) continue;
      const { stored } = await storeCall(data, 'catch-up');
      if (stored) recovered.push(id);
    }
    if (recovered.length) {
      await logEvent(
        'missed_call_check',
        true,
        `Recovered ${recovered.length} call${recovered.length === 1 ? '' : 's'} the webhook did not deliver`
      );
    }
    return { checked: finished.length, recovered };
  } catch (e) {
    await logEvent('missed_call_check', false, e instanceof Error ? e.message : String(e));
    return { skipped: 'error', checked: 0, recovered: [] };
  } finally {
    running = false;
  }
}

export function startCatchUpSchedule(): () => void {
  const first = setTimeout(() => void catchUpMissedCalls(), 60 * 1000);
  const every = setInterval(() => void catchUpMissedCalls(), CATCH_UP_EVERY_MS);
  return () => {
    clearTimeout(first);
    clearInterval(every);
  };
}
