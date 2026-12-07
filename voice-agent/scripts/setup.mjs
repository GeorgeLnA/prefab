#!/usr/bin/env node
// Creates or updates the phone assistant in ElevenLabs from the files in voice-agent/.
//
//   node voice-agent/scripts/setup.mjs             create it, or push changes to it
//   node voice-agent/scripts/setup.mjs --dry-run   show what would be sent; change nothing
//
// It reads voice-agent/.env (never committed) and writes back the two values the backend
// needs: ELEVENLABS_AGENT_ID and ELEVENLABS_WEBHOOK_SECRET. Safe to run as often as you like:
// the assistant is updated in place and keeps the hours, hand-over and notes set in the admin panel.

import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import config from '../agent.config.mjs';
import { buildHomes } from './build-knowledge.mjs';
import { agentPayload, existingTransferSettings, isRealtimeUnavailable } from './agent-payload.mjs';
import {
  DEFAULT_SETTINGS,
  buildBuiltInTools,
  extractLiveBlock,
  renderLiveBlock,
  replaceLiveBlock,
} from '../../server/src/agent-live.js';

const dir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// The two overrides exist so the script can be rehearsed against a stand-in server.
const ENV_PATH = process.env.VOICE_AGENT_ENV_FILE ?? join(dir, '.env');
const STATE_PATH = process.env.VOICE_AGENT_STATE_FILE ?? join(dir, '.state.json');
const API = process.env.ELEVENLABS_API_URL ?? 'https://api.elevenlabs.io';
const dryRun = process.argv.includes('--dry-run');

const say = (line = '') => console.log(line);
const fail = (message) => {
  console.error(`\nStopped: ${message}\n`);
  process.exit(1);
};

// --- .env and state -------------------------------------------------------------------------

async function readEnv() {
  if (!existsSync(ENV_PATH)) fail('voice-agent/.env does not exist. Copy voice-agent/.env.example to voice-agent/.env and fill it in.');
  const env = {};
  for (const line of (await readFile(ENV_PATH, 'utf8')).split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match) env[match[1]] = match[2].replace(/^["']|["']$/g, '');
  }
  return env;
}

/** Set KEY=value in voice-agent/.env, replacing an existing line or adding one. */
async function writeEnvValue(key, value) {
  const text = await readFile(ENV_PATH, 'utf8');
  const line = `${key}=${value}`;
  const pattern = new RegExp(`^\\s*${key}\\s*=.*$`, 'm');
  await writeFile(ENV_PATH, pattern.test(text) ? text.replace(pattern, line) : `${text.trimEnd()}\n${line}\n`);
}

const readState = async () => (existsSync(STATE_PATH) ? JSON.parse(await readFile(STATE_PATH, 'utf8')) : {});
const writeState = (state) => writeFile(STATE_PATH, `${JSON.stringify(state, null, 2)}\n`);

// --- ElevenLabs -----------------------------------------------------------------------------

let apiKey = '';

async function api(path, { method = 'GET', body, allow404 = false } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { 'xi-api-key': apiKey, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (allow404 && res.status === 404) return null;
  if (!res.ok) {
    let detail = text;
    try {
      detail = JSON.stringify(JSON.parse(text).detail ?? JSON.parse(text), null, 2);
    } catch {
      // not JSON: show it as it came
    }
    throw new Error(`${method} ${path} returned ${res.status}\n${detail.slice(0, 1500)}`);
  }
  return text ? JSON.parse(text) : {};
}

/** The first preferred model this account offers, with the lowest reasoning effort it supports. */
async function chooseModel() {
  const { llms = [] } = await api('/v1/convai/llm/list');
  const offered = new Map(llms.map((m) => [m.llm, m]));
  const id = config.llmPreference.find((candidate) => offered.has(candidate));
  if (!id) {
    fail(
      `None of the preferred models (${config.llmPreference.join(', ')}) is offered on this account.\n` +
        `Offered: ${[...offered.keys()].filter((m) => !/\d{4}-\d{2}-\d{2}|@/.test(m)).join(', ')}\n` +
        'Put one of these first in llmPreference in voice-agent/agent.config.mjs.'
    );
  }
  const info = offered.get(id);
  const efforts = info.available_reasoning_efforts ?? [];
  const effort = ['none', 'minimal', 'low'].find((e) => efforts.includes(e)) ?? null;
  const serviceTier = config.serviceTier && (info.available_service_tiers ?? []).includes(config.serviceTier) ? config.serviceTier : null;
  return { id, effort, serviceTier };
}

async function uploadKnowledge(name, text) {
  const { id } = await api('/v1/convai/knowledge-base/text', { method: 'POST', body: { name, text } });
  return { id, name };
}

// --- main -----------------------------------------------------------------------------------

const env = await readEnv();
apiKey = env.ELEVENLABS_API_KEY ?? '';
if (!apiKey) fail('ELEVENLABS_API_KEY is empty in voice-agent/.env.');

const state = await readState();
const agentId = env.ELEVENLABS_AGENT_ID || state.agent_id || '';

say(dryRun ? 'Dry run: nothing will be changed.\n' : 'Setting up the phone assistant.\n');

// 1. Model
const model = await chooseModel().catch((e) => fail(`ElevenLabs did not accept the API key, or could not be reached.\n${e.message}`));
const fallbackLine = `${model.id}${model.effort ? `, reasoning effort ${model.effort}` : ''}${model.serviceTier ? `, ${model.serviceTier} tier` : ''}`;
say(
  config.realtimeModel
    ? `Voice mode       realtime (${config.realtimeModel}), or ${fallbackLine} if your account does not have realtime yet`
    : `Voice mode       custom: ${fallbackLine}`
);

// 2. Voice
const voiceId = env.ELEVENLABS_VOICE_ID ?? '';
say(`Voice            ${voiceId || "ElevenLabs' default voice (set ELEVENLABS_VOICE_ID in voice-agent/.env to choose one)"}`);

// 3. Knowledge
const homes = await buildHomes();
const company = await readFile(join(dir, 'knowledge/company.md'), 'utf8');
say(`Knowledge        ${homes.count} homes from the website data, plus company knowledge (${(homes.text.length + company.length).toLocaleString()} characters)`);

// 4. Script, keeping whatever the admin panel has set on an existing assistant
const existing = agentId ? await api(`/v1/convai/agents/${agentId}`, { allow404: true }) : null;
if (agentId && !existing) say(`Assistant        ${agentId} no longer exists in ElevenLabs: a new one will be created`);
const currentPrompt = existing?.conversation_config?.agent?.prompt?.prompt ?? '';
const liveBlock = extractLiveBlock(currentPrompt) ?? renderLiveBlock(DEFAULT_SETTINGS);
const prompt = replaceLiveBlock(
  (await readFile(join(dir, 'prompt.md'), 'utf8')).replaceAll('%NAME%', config.assistantName),
  liveBlock
);
const builtInTools = buildBuiltInTools({ ...DEFAULT_SETTINGS, ...existingTransferSettings(existing) });
say(`Script           ${prompt.length.toLocaleString()} characters${existing ? ', keeping the hours, hand-over and notes set in the admin panel' : ''}`);

if (dryRun) {
  const preview = agentPayload({ prompt, model, voiceId, knowledge: [{ id: '(new)', name: 'Company knowledge' }, { id: '(new)', name: 'Homes and guide prices' }], builtInTools, realtime: config.realtimeModel });
  say('\nGreeting:\n  ' + preview.conversation_config.agent.first_message);
  say('\nLive settings block:\n' + liveBlock.split('\n').map((l) => `  ${l}`).join('\n'));
  say(`\nWould ${existing ? `update assistant ${agentId}` : 'create a new assistant'}. Run again without --dry-run to do it.`);
  process.exit(0);
}

// 5. Upload knowledge, then create or update the assistant
const knowledge = [
  await uploadKnowledge('Prefab Homes: company knowledge', company),
  await uploadKnowledge('Prefab Homes: homes and guide prices', homes.text),
];
// Realtime mode is sent only when wanted, or as null to switch it off on an assistant that has it.
const realtimeWanted = config.realtimeModel ?? (existing?.conversation_config?.realtime_model ? null : undefined);

const save = (realtime) => {
  const body = agentPayload({ prompt, model, voiceId, knowledge, builtInTools, realtime });
  return existing
    ? api(`/v1/convai/agents/${agentId}`, { method: 'PATCH', body }).then(() => agentId)
    : api('/v1/convai/agents/create', { method: 'POST', body }).then((created) => created.agent_id);
};

let finalAgentId = agentId;
let mode = config.realtimeModel ? `realtime (${config.realtimeModel})` : `custom (${fallbackLine})`;
try {
  try {
    finalAgentId = await save(realtimeWanted);
  } catch (e) {
    if (!config.realtimeModel || !isRealtimeUnavailable(e)) throw e;
    // The account does not have realtime mode yet: build the same assistant on the fallback model.
    mode = `custom (${fallbackLine}): realtime mode is not on your ElevenLabs account yet; run this again once it is`;
    finalAgentId = await save(undefined);
  }
  say(`Assistant        ${existing ? 'updated' : 'created'} (${finalAgentId})`);
  say(`Voice mode       ${mode}`);
} catch (e) {
  // Do not leave orphaned knowledge documents behind when the assistant was not saved.
  for (const doc of knowledge) await api(`/v1/convai/knowledge-base/${doc.id}?force=true`, { method: 'DELETE' }).catch(() => undefined);
  fail(`ElevenLabs rejected the assistant.\n${e.message}`);
}

// The previous knowledge documents are no longer attached to anything.
for (const doc of state.knowledge ?? []) {
  await api(`/v1/convai/knowledge-base/${doc.id}?force=true`, { method: 'DELETE' }).catch(() => undefined);
}

// Callers must be able to cut in, as they would with a person. Interruptions are on by default;
// make sure, without disturbing the other events the phone line relies on.
try {
  const saved = await api(`/v1/convai/agents/${finalAgentId}`);
  const events = saved?.conversation_config?.conversation?.client_events;
  if (Array.isArray(events) && !events.includes('interruption')) {
    await api(`/v1/convai/agents/${finalAgentId}`, {
      method: 'PATCH',
      body: { conversation_config: { conversation: { client_events: [...events, 'interruption'] } } },
    });
    say('Interruptions    switched on');
  }
} catch (e) {
  say(`Interruptions    could not be checked (${e.message.split('\n')[0]}). Check Advanced > Client events in ElevenLabs.`);
}

state.agent_id = finalAgentId;
state.knowledge = knowledge;
await writeState(state);
await writeEnvValue('ELEVENLABS_AGENT_ID', finalAgentId);

// 6. End-of-call webhook, once the site's public address is known
const publicUrl = (env.PUBLIC_URL ?? '').replace(/\/$/, '');
const webhookUrl = publicUrl ? `${publicUrl}/api/voice/post-call` : '';
if (!publicUrl) {
  say('Call reports     not connected yet: add PUBLIC_URL (the API's address, e.g. https://api.prefabhomes.uk.com) to voice-agent/.env and run this again');
} else if (state.webhook_id && state.webhook_url === webhookUrl) {
  say('Call reports     already connected');
} else {
  try {
    const hook = await api('/v1/workspace/webhooks', {
      method: 'POST',
      body: { settings: { auth_type: 'hmac', name: 'Prefab Homes call reports', webhook_url: webhookUrl } },
    });
    await api('/v1/convai/settings', {
      method: 'PATCH',
      body: { webhooks: { post_call_webhook_id: hook.webhook_id, events: ['transcript', 'call_initiation_failure'] } },
    });
    // Retries are off by default: switch them on so a brief outage on our side does not lose a call.
    await api(`/v1/workspace/webhooks/${hook.webhook_id}`, {
      method: 'PATCH',
      body: { is_disabled: false, name: 'Prefab Homes call reports', retry_enabled: true },
    }).catch((e) => say(`                 (could not switch on retries: ${e.message.split('\n')[0]})`));
    // The address changed: the old webhook points nowhere useful, so remove it.
    if (state.webhook_id && state.webhook_id !== hook.webhook_id) {
      await api(`/v1/workspace/webhooks/${state.webhook_id}`, { method: 'DELETE' }).catch(() => undefined);
    }
    if (hook.webhook_secret) await writeEnvValue('ELEVENLABS_WEBHOOK_SECRET', hook.webhook_secret);
    state.webhook_id = hook.webhook_id;
    state.webhook_url = webhookUrl;
    await writeState(state);
    say(`Call reports     connected to ${webhookUrl}`);
    say('                 The signing secret was saved to voice-agent/.env (ELEVENLABS_WEBHOOK_SECRET).');
  } catch (e) {
    say(`Call reports     could not be connected automatically:\n${e.message}`);
    say('                 Create the webhook by hand: see "If something goes wrong" in voice-agent/README.md.');
  }
}

say(`
Done. Next:
  1. Put the latest values on the server (it reads the ElevenLabs ones from voice-agent/.env):
       ./deploy/deploy.sh
  2. Talk to the assistant in the ElevenLabs dashboard (Agents > ${config.agentName} > Test).
  3. Open the admin panel > Phone assistant and press "Save settings" once.
`);
