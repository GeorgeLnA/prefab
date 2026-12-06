import { env } from './env.ts';

const base = () => (env('ELEVENLABS_API_URL') || 'https://api.elevenlabs.io').replace(/\/$/, '');

export function elevenLabsFetch(path: string, init: { method?: string; body?: unknown } = {}): Promise<Response> {
  return fetch(`${base()}${path}`, {
    method: init.method ?? 'GET',
    headers: {
      'xi-api-key': env('ELEVENLABS_API_KEY'),
      ...(init.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
}

/** JSON call to ElevenLabs that turns any failure into a readable error. */
export async function elevenLabs<T = Record<string, unknown>>(
  path: string,
  init: { method?: string; body?: unknown } = {}
): Promise<T> {
  const res = await elevenLabsFetch(path, init);
  const text = await res.text();
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${text.slice(0, 300)}`);
  return (text ? JSON.parse(text) : {}) as T;
}
