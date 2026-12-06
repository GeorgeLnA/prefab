// Connects the web-standard handler in app.ts to Node's HTTP server.

import { createServer, type IncomingMessage, type Server } from 'node:http';
import type { RequestContext } from './http.ts';

const MAX_BODY_BYTES = 6 * 1024 * 1024;

type Handler = (req: Request, ctx: RequestContext) => Promise<Response>;

/**
 * The caller's address. Behind Caddy (trustProxy) it is the last X-Forwarded-For entry, which
 * Caddy sets itself and a caller cannot forge; otherwise the connection's own address.
 */
function clientIp(req: IncomingMessage, trustProxy: boolean): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (trustProxy && typeof forwarded === 'string' && forwarded.trim()) {
    const parts = forwarded.split(',').map((p) => p.trim()).filter(Boolean);
    if (parts.length) return parts[parts.length - 1];
  }
  return req.socket.remoteAddress ?? 'unknown';
}

export function createNodeServer(handler: Handler, { trustProxy = false } = {}): Server {
  return createServer(async (req, res) => {
    try {
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of req) {
        size += (chunk as Buffer).length;
        if (size > MAX_BODY_BYTES) {
          res.writeHead(413, { 'Content-Type': 'application/json' }).end('{"error":"Too large"}');
          req.destroy();
          return;
        }
        chunks.push(chunk as Buffer);
      }
      const headers = new Headers();
      for (let i = 0; i < req.rawHeaders.length; i += 2) headers.append(req.rawHeaders[i], req.rawHeaders[i + 1]);
      const method = req.method ?? 'GET';
      const request = new Request(`http://${req.headers.host ?? 'localhost'}${req.url ?? '/'}`, {
        method,
        headers,
        body: method === 'GET' || method === 'HEAD' ? undefined : Buffer.concat(chunks),
      });
      const response = await handler(request, { ip: clientIp(req, trustProxy) });
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch (e) {
      console.error(e);
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end('{"error":"Something went wrong on the server."}');
    }
  });
}
