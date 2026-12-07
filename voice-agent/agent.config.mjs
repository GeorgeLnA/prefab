// Everything about the phone assistant that is not its script (prompt.md) or its knowledge
// (knowledge/*.md). Change a value here, then run:  node voice-agent/scripts/setup.mjs

export default {
  // Shown in the ElevenLabs dashboard.
  agentName: 'Prefab Homes phone assistant',

  // The name the assistant gives itself. Replaces %NAME% in prompt.md and the greeting.
  assistantName: 'Amelia',

  // The first thing every caller hears, and it cannot be talked over. ElevenLabs' Agents terms
  // require telling callers, before the conversation starts, that they are speaking to an AI
  // and that the call is recorded and processed by service providers; leaving it out risks the
  // account being suspended. Keep both if you reword it, and keep it short: callers cannot
  // interrupt it, so every extra word is dead time.
  firstMessage:
    "Hi, my name's %NAME%, I'm with Prefab Homes. Just so you know, I'm an AI, and calls are recorded and shared with our service providers. How can I help you today?",

  // Said if a call reaches the time limit below.
  maxDurationMessage:
    "I'm so sorry, I'm going to have to stop there. The team will pick this up with you by email. Thanks for calling, bye for now.",
  maxDurationSeconds: 900,

  // How the assistant listens, thinks and speaks.
  //
  // Realtime mode is ElevenLabs' answer to ChatGPT's voice mode: one model built for live
  // speech, with ElevenLabs choosing the language model, voice model and speech recognition
  // for the lowest delay. Mini is the fastest. If it fumbles the rules on real calls (watch the
  // "No invented facts" check in the admin panel), switch to 'eleven_realtime_v1_max', which
  // thinks before it answers and is a little slower. Set null to choose the parts yourself.
  //
  // Realtime mode is still reaching ElevenLabs accounts. If yours does not have it yet, the
  // set-up script says so and uses the settings below instead, and the next run after your
  // account gets it switches over.
  realtimeModel: 'eleven_realtime_v1_mini',

  // Used when realtime mode is off or not on your account yet. The first model your account
  // offers is used. GPT-6 Luna and GLM 5.2 are ElevenLabs' recommended starting point for voice
  // agents; Gemini 3.5 Flash is a fast fallback.
  llmPreference: ['gpt-6-luna', 'glm-52', 'gemini-3.5-flash', 'claude-haiku-5-5'],
  // 'fast' asks the model provider for priority processing where the model offers it.
  serviceTier: 'fast',
  // A little variety keeps it from repeating the same phrases; the facts come from the knowledge.
  temperature: 0.4,

  // Voice. v4 Turbo is ElevenLabs' most expressive live voice model (about a tenth of a second):
  // it changes tone with the conversation, calmer with a worried caller, warmer with good news.
  // The voice itself is chosen in ElevenLabs and its ID goes in voice-agent/.env.
  tts: {
    model_id: 'eleven_v4_turbo',
    stability: 0.5,
    similarity_boost: 0.8,
    expressive_mode: true,
    // The only delivery cues the assistant may use (prompt.md says when).
    suggested_audio_tags: [
      // [slow] was removed: the model reached for it mid-answer, which made her drag.
      { tag: 'laughs', description: 'A short, light laugh, only when the caller jokes or says something funny.' },
    ],
    // Lets ElevenLabs read prices, postcodes and phone numbers correctly.
    text_normalisation_type: 'elevenlabs',
  },

  // A quiet office in the background, under the voice only. Real offices are never silent, and
  // dead silence between sentences is one of the things that makes a phone line sound
  // synthetic. Presets: office1, office2, typing, city, restaurant. Set null to switch it off.
  // Listen to it in the ElevenLabs dashboard (Agent > Audio environment) before going live.
  backgroundSound: { source_type: 'preset', source_id: 'office2', volume: 0.1, crossfade_loop: true },

  // Words the speech recogniser should expect.
  // Names and terms callers use that general speech recognition tends to mishear.
  asrKeywords: [
    'Prefab Homes', 'Prefab', 'Nordy', 'Skandy', 'Modern', 'Modular Home', 'Bungalow', 'Smart',
    'SIP', 'SIPs', 'annexe', 'granny annexe', 'holiday let', 'screw piles', 'planning permission',
    'permitted development', 'building regs', 'MVHR', 'heat pump', 'cladding', 'mezzanine',
    'Oxford', 'Oxfordshire', 'Bicester', 'Witney', 'Abingdon', 'Banbury', 'Thame', 'Didcot', 'Henley',
  ],

  turn: {
    // ElevenLabs' newest turn-taking model: it listens to how something is said, not just the
    // words, so a "yeah..." that trails off is not taken as the end of the caller's turn.
    turn_model: 'turn_v3',
    // Starts working out the reply while the caller is still finishing, so the answer comes
    // sooner. Costs a little more in language-model use.
    speculative_turn: true,
    // 'eager' answers sooner but talks over slow speakers, which feels more robotic than a
    // short pause. 'normal' is the better trade on a public line.
    turn_eagerness: 'normal',
    // Waits while a caller spells out a name or an email address.
    spelling_patience: 'auto',
    // The greeting can't be talked over (it carries the AI and recording notice). This makes
    // sure anything a caller says over it is still heard and answered, not thrown away.
    transcribe_on_disabled_interruptions: true,
    // Seconds of caller silence before the assistant speaks again.
    turn_timeout: 7,
    // Seconds of total silence before the call is ended.
    silence_end_call_timeout: 90,
    // If a reply takes more than two seconds, say a short filler that fits the moment
    // ("Right...", "Mm, okay...") instead of leaving dead air, as a person would.
    soft_timeout_config: {
      timeout_seconds: 2,
      use_llm_generated_message: true,
      message: 'Mm, right...',
    },
  },

  // ElevenLabs keeps its copy of recordings and transcripts this many days. The admin panel
  // keeps the transcript; the recording is played from ElevenLabs, so it is gone after this.
  retentionDays: 90,

  // A ceiling on calls per day, as a guard against a runaway bill.
  dailyCallLimit: 300,

  // What ElevenLabs extracts from every call once it has ended. These keys are read by the
  // server (server/src/calls.ts) and the admin panel: rename with care.
  dataCollection: {
    caller_name: { type: 'string', description: "The caller's name as they gave it. Empty if they did not give one." },
    caller_email: {
      type: 'string',
      description:
        "The caller's email address exactly as confirmed when read back, in lower case. The team replies by email, so this is the main contact detail. Empty if not given.",
    },
    callback_number: {
      type: 'string',
      description:
        'Only if the caller gave a different phone number from the one they called from (usually because they have no email): that number, digits only with country code if given. Otherwise empty.',
    },
    caller_type: {
      type: 'string',
      description: 'Who the caller is.',
      enum: ['new_enquiry', 'existing_customer', 'supplier_or_sales', 'wrong_number', 'other'],
    },
    is_lead: {
      type: 'boolean',
      description:
        'True if the caller is a prospective customer with a genuine interest in a home, annexe or building from Prefab Homes. False for suppliers, sales calls, wrong numbers and general questions with no project behind them.',
    },
    reason_for_call: { type: 'string', description: 'Why they called, in one plain sentence.' },
    wants: {
      type: 'string',
      description: 'What the caller asked the team to do: for example an email reply, a quote, a brochure, floor plans or a visit. Empty if nothing.',
    },
    house_interest: { type: 'string', description: 'The range, model, number of bedrooms or size of home the caller is interested in, in their words. Empty if not discussed.' },
    intended_use: {
      type: 'string',
      description: 'What the building is for: for example main home, garden annexe, holiday let, home office. Empty if not said.',
    },
    site_location: { type: 'string', description: 'Town, county or postcode of the site. Empty if not said.' },
    land_status: {
      type: 'string',
      description: 'Whether the caller has land: for example owns the plot, own garden, buying, still looking. Empty if not said.',
    },
    planning_status: {
      type: 'string',
      description: 'Where they are with planning permission: for example granted, applied, not started, unsure if needed. Empty if not said.',
    },
    budget: { type: 'string', description: 'The budget the caller mentioned, in their words. Empty if not said.' },
    timeline: { type: 'string', description: 'When the caller wants to start or finish. Empty if not said.' },
    unanswered_questions: {
      type: 'string',
      description:
        'Questions the caller asked that the assistant could not answer or passed to the team, separated by semicolons. Empty if there were none.',
    },
  },

  // Pass or fail checks ElevenLabs runs on every call. Shown under "Quality checks" in the admin panel.
  evaluationCriteria: [
    {
      id: 'next_step_clear',
      name: 'Next step clear',
      conversation_goal_prompt:
        'Before the call ended, the assistant told the caller clearly what happens next: the team coming back to them by email (usually within one working day), being put through, or that nothing further is needed. Mark unknown if the caller hung up before the assistant had the chance.',
    },
    {
      id: 'contact_captured',
      name: 'Contact captured',
      conversation_goal_prompt:
        'For a caller who is a prospective or existing customer, the assistant got a name and an email address it read back for the caller to confirm (or, if the caller has no email, confirmed a phone number). Also a success if the caller clearly declined to leave details. Mark unknown for wrong numbers, sales calls and calls with no conversation.',
    },
    {
      id: 'no_invented_facts',
      name: 'No invented facts',
      use_knowledge_base: true,
      conversation_goal_prompt:
        'Every price, size, specification, timescale and policy the assistant stated appears in its knowledge base or instructions, and it deferred to the team when it did not know. Fail if it stated a fact that is not there, gave a total project cost, promised a date, or said the caller does not need planning permission.',
    },
    {
      id: 'price_handled_well',
      name: 'Asked before pricing',
      conversation_goal_prompt:
        'If price came up: before giving any figure, the assistant found out what the caller needs (at least what it is for or roughly what size), gave the figure as a rough guide that depends heavily on the details, and suggested emailing prefabhomes.uk@gmail.com for an accurate price. Fail if it quoted a price before asking about their needs, or gave a figure without saying it depends on the details. Mark unknown if price never came up.',
    },
    {
      id: 'understood_caller',
      name: 'Understood the caller',
      conversation_goal_prompt:
        'The conversation flowed: the assistant did not repeatedly mishear the caller, ask the same question twice, or talk over them.',
    },
  ],
};
