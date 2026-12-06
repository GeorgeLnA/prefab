// Every route the API serves. Caddy sends /api/* here; everything else is the website.
//
//   GET  /api/health              is the API up and can it reach the database
//   POST /api/submissions         website forms (public)
//   POST /api/voice/post-call     ElevenLabs, when a call ends (signed)
//   *    /api/admin/...           the admin panel (session token)

import { db } from './db.ts';
import { HttpError, corsHeaders, json, type RequestContext } from './http.ts';
import { handleSubmission } from './submissions.ts';
import { handlePostCall } from './postcall.ts';
import { handleAdmin } from './admin.ts';

export async function handle(req: Request, ctx: RequestContext): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders() });

  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';

  try {
    if (path === '/api/health' && req.method === 'GET') {
      await db().query('select 1');
      return json({ ok: true });
    }
    if (path === '/api/submissions' && req.method === 'POST') return await handleSubmission(req, ctx);
    if (path === '/api/voice/post-call' && req.method === 'POST') return await handlePostCall(req);
    if (path.startsWith('/api/admin/')) return await handleAdmin(req, path.slice('/api'.length), url);
    return json({ error: 'Not found' }, 404);
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    console.error(e);
    return json({ error: 'Something went wrong on the server.' }, 500);
  }
}
