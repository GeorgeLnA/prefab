#!/usr/bin/env node
// Prints the settings file the server runs with: deploy/.env, with the ElevenLabs values taken
// from voice-agent/.env wherever deploy/.env leaves them empty. Used by deploy.sh; it also
// checks that nothing essential is missing before anything is uploaded.
//
//   node deploy/scripts/server-env.mjs > /tmp/prefab.env

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

function parse(path) {
  const values = new Map();
  if (!existsSync(path)) return values;
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) values.set(m[1], m[2].replace(/^["']|["']$/g, ''));
  }
  return values;
}

const server = parse(join(root, 'deploy', '.env'));
const voice = parse(join(root, 'voice-agent', '.env'));
if (server.size === 0) {
  console.error('deploy/.env is missing. Run: node deploy/scripts/init-env.mjs');
  process.exit(1);
}

for (const key of ['ELEVENLABS_API_KEY', 'ELEVENLABS_AGENT_ID', 'ELEVENLABS_WEBHOOK_SECRET']) {
  if (!server.get(key) && voice.get(key)) server.set(key, voice.get(key));
}

const problems = [];
const need = (key, why) => {
  if (!server.get(key)) problems.push(`${key} is empty (${why})`);
};
need('DEPLOY_HOST', 'the server IP address');
need('SITE_ADDRESS', "the API's own address, e.g. api.prefabhomes.uk.com");
need('PUBLIC_URL', 'the website address, for links in emails');
need('CORS_ORIGIN', 'the website address the browser calls the API from');
need('POSTGRES_PASSWORD', 'run deploy/scripts/init-env.mjs on a fresh deploy/.env');
if ((server.get('SESSION_SECRET') ?? '').length < 32) problems.push('SESSION_SECRET must be at least 32 characters');
if ((server.get('ADMIN_PASSWORD') ?? '').length < 10) problems.push('ADMIN_PASSWORD must be at least 10 characters');
if (problems.length) {
  console.error(`deploy/.env is not ready:\n  - ${problems.join('\n  - ')}`);
  process.exit(1);
}

const warnings = [];
if (!server.get('GMAIL_USER') || !server.get('GMAIL_APP_PASSWORD') || !server.get('NOTIFY_EMAIL')) {
  warnings.push('Gmail settings are incomplete: forms and calls will be saved but no emails sent.');
}
if (!server.get('ELEVENLABS_WEBHOOK_SECRET')) warnings.push('No ElevenLabs webhook secret yet: calls will not be recorded until the set-up script has run.');
for (const w of warnings) console.error(`Warning: ${w}`);

process.stdout.write([...server].map(([k, v]) => `${k}=${v}`).join('\n') + '\n');
