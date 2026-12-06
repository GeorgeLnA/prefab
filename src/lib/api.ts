// Where the site's own API lives. In production it is the same address as the site (Caddy sends
// /api/* to the API). For local development point VITE_API_URL at the local API, for example
// VITE_API_URL=http://localhost:8787.

export const API_BASE = `${String(import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')}/api`;
