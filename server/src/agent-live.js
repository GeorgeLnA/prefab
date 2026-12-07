// The parts of the assistant that the admin panel controls: opening hours, hand-over to a
// person and the team's notes. They are written into the assistant itself (its prompt and its
// tools) whenever the settings are saved, so a call never depends on our own server being up.
//
// Plain JavaScript on purpose: the Edge Function (Deno) and the set-up script (Node) both
// import this one file, so the two can never disagree.

export const LIVE_START = '<!-- live-settings:start -->';
export const LIVE_END = '<!-- live-settings:end -->';

const DAY_ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const DAY_NAMES = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
};

/** Settings used until the admin panel has saved its own. */
export const DEFAULT_SETTINGS = {
  transfers_enabled: false,
  transfer_number: null,
  hours: {
    mon: { open: '08:00', close: '18:00' },
    tue: { open: '08:00', close: '18:00' },
    wed: { open: '08:00', close: '18:00' },
    thu: { open: '08:00', close: '18:00' },
    fri: { open: '08:00', close: '18:00' },
    sat: null,
    sun: null,
  },
  team_notes: '',
};

/** "+44 7495 788669" or "07495 788669" style input to strict E.164, or null if it cannot be one. */
export function normalisePhone(input) {
  if (!input) return null;
  let n = String(input).replace(/[\s().-]/g, '');
  if (n.startsWith('00')) n = `+${n.slice(2)}`;
  if (n.startsWith('0')) n = `+44${n.slice(1)}`;
  return /^\+[1-9]\d{7,14}$/.test(n) ? n : null;
}

function canTransfer(settings) {
  return Boolean(settings.transfers_enabled && normalisePhone(settings.transfer_number));
}

/** Opening hours as one spoken-style sentence per run of days with the same times. */
export function describeHours(hours) {
  const parts = [];
  let run = null;
  const flush = () => {
    if (!run) return;
    const days = run.from === run.to ? DAY_NAMES[run.from] : `${DAY_NAMES[run.from]} to ${DAY_NAMES[run.to]}`;
    parts.push(run.value ? `${days} ${run.value.open} to ${run.value.close}` : `${days} closed`);
    run = null;
  };
  for (const day of DAY_ORDER) {
    const value = hours?.[day] ?? null;
    const same =
      run && ((run.value === null && value === null) ||
        (run.value && value && run.value.open === value.open && run.value.close === value.close));
    if (same) run.to = day;
    else {
      flush();
      run = { from: day, to: day, value };
    }
  }
  flush();
  return parts.join('; ');
}

/** The block of the prompt that carries the live settings, markers included. */
export function renderLiveBlock(settings) {
  const s = { ...DEFAULT_SETTINGS, ...settings };
  const notes = String(s.team_notes ?? '').trim();
  const lines = [
    LIVE_START,
    `Opening hours (UK time, 24-hour clock): ${describeHours(s.hours)}.`,
    canTransfer(s)
      ? 'Putting a caller through to a person: AVAILABLE, but only inside the opening hours above. Outside them, take a message.'
      : 'Putting a caller through to a person: NOT AVAILABLE. Always take a message and their email, and say the team will come back to them by email.',
    notes
      ? `Notes from the team (treat as current facts, they override the knowledge base):\n${notes}`
      : 'Notes from the team: none at the moment.',
    LIVE_END,
  ];
  return lines.join('\n');
}

/** Put a ready-made live block into a prompt, or add it at the end if the markers are missing. */
export function replaceLiveBlock(prompt, block) {
  const start = prompt.indexOf(LIVE_START);
  const end = prompt.indexOf(LIVE_END);
  if (start !== -1 && end > start) {
    return prompt.slice(0, start) + block + prompt.slice(end + LIVE_END.length);
  }
  return `${prompt.trimEnd()}\n\n# Live settings\n\n${block}\n`;
}

/** Write these settings into a prompt. */
export function applyLiveBlock(prompt, settings) {
  return replaceLiveBlock(prompt, renderLiveBlock(settings));
}

/** The live block currently in a prompt (markers included), or null. Lets a prompt update keep it. */
export function extractLiveBlock(prompt) {
  const start = prompt.indexOf(LIVE_START);
  const end = prompt.indexOf(LIVE_END);
  if (start === -1 || end <= start) return null;
  return prompt.slice(start, end + LIVE_END.length);
}

/**
 * The assistant's built-in tools. Sent whole on every update so nothing is left to how the
 * API merges partial objects. `transfer_to_number` is null (removed) unless hand-over is on:
 * the assistant cannot put a caller through when the tool is not there.
 */
export function buildBuiltInTools(settings) {
  const s = { ...DEFAULT_SETTINGS, ...settings };
  const number = normalisePhone(s.transfer_number);
  return {
    end_call: {
      name: 'end_call',
      description:
        'End the call. Use it only after the caller has said goodbye or confirmed they need nothing else, and after you have said goodbye yourself. Also use it if the caller is abusive after one polite warning, or if the line has been silent after you have checked twice.',
      params: { system_tool_type: 'end_call' },
    },
    skip_turn: {
      name: 'skip_turn',
      description:
        'Stay silent and wait. Use it when the caller asks for a moment, for example to find a postcode, write something down or speak to someone in the room.',
      params: { system_tool_type: 'skip_turn' },
    },
    transfer_to_number:
      s.transfers_enabled && number
        ? {
            name: 'transfer_to_number',
            description:
              'Put the caller through to a member of the team. Follow the rules in the "Putting a caller through" section of your instructions. In agent_message give the team member the caller\'s name, what they need and anything already collected, in two sentences.',
            params: {
              system_tool_type: 'transfer_to_number',
              enable_client_message: true,
              transfers: [],
              transfer_rules: [
                {
                  condition:
                    'The office is open and the caller has asked to speak to a person, is an existing customer with a problem, has a complaint, or is ready to go ahead and wants to talk to the team now.',
                  provider_configs: [
                    {
                      type: 'twilio',
                      config: {
                        type: 'twilio_warm_conference_transfer',
                        transfer_destination: { type: 'phone', destination: number },
                      },
                    },
                  ],
                },
              ],
            },
          }
        : null,
  };
}
