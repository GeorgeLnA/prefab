/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Only for local development: where the API runs, e.g. http://localhost:8787. Empty in production. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
