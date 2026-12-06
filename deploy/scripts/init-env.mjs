#!/usr/bin/env node
// Creates deploy/.env from deploy/.env.example with a fresh database password and session secret.
// Never overwrites an existing deploy/.env.
//
//   node deploy/scripts/init-env.mjs

import { existsSync, readFileSync, writeFileSync, chmodSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..');
const target = join(dir, '.env');

if (existsSync(target)) {
  console.log('deploy/.env already exists; nothing changed.');
  process.exit(0);
}

const hex = (bytes) => randomBytes(bytes).toString('hex');
const text = readFileSync(join(dir, '.env.example'), 'utf8')
  .replace(/^POSTGRES_PASSWORD=$/m, `POSTGRES_PASSWORD=${hex(24)}`)
  .replace(/^SESSION_SECRET=$/m, `SESSION_SECRET=${hex(32)}`);

writeFileSync(target, text);
chmodSync(target, 0o600);
console.log('Created deploy/.env with a generated database password and session secret.');
console.log('Now fill in DEPLOY_HOST, ADMIN_PASSWORD and the Gmail settings.');
