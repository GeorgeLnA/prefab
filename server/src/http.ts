// Small helpers shared by every route. Handlers take a web-standard Request and return a
// Response; node-adapter.ts connects them to Node's HTTP server.

import { env } from './env.ts';

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Only for local development, where the site and the API run on different ports. */
export function corsHeaders(): Record<string, string> {
  const origin = env('CORS_ORIGIN');
  if (!origin) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'content-type, x-admin-token',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Max-Age': '86400',
  };
}

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(), 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

/** Parse a JSON request body, refusing anything larger than maxBytes. */
export async function readJson(req: Request, maxBytes: number): Promise<Record<string, unknown>> {
  const text = await req.text();
  if (Buffer.byteLength(text) > maxBytes) throw new HttpError(413, 'That is more than this form accepts.');
  if (!text) return {};
  try {
    const value = JSON.parse(text);
    if (value && typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>;
  } catch {
    // fall through
  }
  throw new HttpError(400, 'The request was not understood.');
}

export interface RequestContext {
  /** The caller's IP address, as seen by Caddy. */
  ip: string;
}
