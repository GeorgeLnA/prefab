// Where the API lives. On Netlify, netlify.toml sets VITE_API_URL to https://api.prefabhomes.uk.com
// (the Prefab server). For local development point it at the local API, for example
// VITE_API_URL=http://localhost:8787.

export const API_BASE = `${String(import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')}/api`;
