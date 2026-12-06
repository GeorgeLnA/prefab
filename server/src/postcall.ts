// End-of-call webhook from ElevenLabs: check it is genuine, then store the call.

import { env } from './env.ts';
import { hmacHex, safeEqual } from './crypto.ts';
import { json } from './http.ts';
import { logEvent } from './events.ts';
import { storeCall, type Json } from './calls.ts';

const MAX_AGE_SECS = 30 * 60;
const MAX_BODY_BYTES = 5 * 1024 * 1024;

/**
 * ElevenLabs signs every delivery: header `ElevenLabs-Signature: t=<unix secs>,v0=<hex>`, where
 * the hex is HMAC-SHA256 of "<t>.<raw body>" with the webhook secret.
 */
export function verifySignature(rawBody: string, header: string | null, secret: string, now = Date.now()): string | null {
  if (!header) return 'No signature header';
  const parts = Object.fromEntries(
    header.split(',').map((p) => {
      const i = p.indexOf('=');
      return [p.slice(0, i).trim(), p.slice(i + 1).trim()];
    })
  );
  const timestamp = Number(parts.t);
  if (!timestamp || !parts.v0) return 'Malformed signature header';
  if (timestamp < now / 1000 - MAX_AGE_SECS) return 'Signature is too old';
  return safeEqual(hmacHex(secret, `${parts.t}.${rawBody}`), parts.v0) ? null : 'Signature does not match';
}

export async function handlePostCall(req: Request): Promise<Response> {
  const rawBody = await req.text();
  if (Buffer.byteLength(rawBody) > MAX_BODY_BYTES) return json({ error: 'Too large' }, 413);

  const secret = env('ELEVENLABS_WEBHOOK_SECRET');
  if (!secret) {
    await logEvent('webhook_rejected', false, 'ELEVENLABS_WEBHOOK_SECRET is not set in the server settings');
    return json({ error: 'Webhook secret not configured' }, 503);
  }
  const problem = verifySignature(rawBody, req.headers.get('elevenlabs-signature'), secret);
  if (problem) {
    await logEvent('webhook_rejected', false, problem);
    return json({ error: problem }, 401);
  }

  let event: Json;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return json({ error: 'Body is not JSON' }, 400);
  }

  const data: Json = event.data ?? {};
  // The webhook is set for the whole ElevenLabs workspace: ignore any other agent's calls.
  const agentId = env('ELEVENLABS_AGENT_ID');
  if (agentId && data.agent_id && data.agent_id !== agentId) return json({ ok: true, ignored: 'other agent' });

  if (event.type === 'call_initiation_failure') {
    await logEvent('call_failed', false, `Call could not start: ${data.failure_reason ?? 'unknown reason'}`, data.conversation_id);
    return json({ ok: true });
  }
  if (event.type !== 'post_call_transcription' || !data.conversation_id) {
    return json({ ok: true, ignored: event.type ?? 'unknown' });
  }

  try {
    await storeCall(data, 'webhook');
    return json({ ok: true });
  } catch (e) {
    // 500 makes ElevenLabs retry, and the missed-call check picks it up if retries run out.
    await logEvent('call_received', false, e instanceof Error ? e.message : String(e), data.conversation_id);
    return json({ error: 'Could not store the call' }, 500);
  }
}
