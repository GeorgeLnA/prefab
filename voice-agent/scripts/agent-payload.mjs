// Turns the files in voice-agent/ into the request ElevenLabs expects. No network calls here,
// so the shape can be checked on its own.

import config from '../agent.config.mjs';

/**
 * @param realtime  A realtime model id to switch realtime mode on, null to switch it off, or
 *                  undefined to leave the field out (for an account that does not have it yet).
 */
export function agentPayload({ prompt, model, voiceId, knowledge, builtInTools, realtime }) {
  const name = config.assistantName;
  return {
    name: config.agentName,
    conversation_config: {
      ...(realtime !== undefined ? { realtime_model: realtime } : {}),
      agent: {
        first_message: config.firstMessage.replaceAll('%NAME%', name),
        language: 'en',
        // The opening carries the AI and recording notice, so it always plays in full.
        disable_first_message_interruptions: true,
        max_conversation_duration_message: config.maxDurationMessage,
        prompt: {
          prompt,
          // In realtime mode ElevenLabs picks the model; these apply whenever it is off.
          llm: model.id,
          ...(model.effort ? { reasoning_effort: model.effort } : {}),
          ...(model.serviceTier ? { service_tier: model.serviceTier } : {}),
          temperature: config.temperature,
          // Gives the assistant the current UK date and time, which the opening hours rely on.
          timezone: 'Europe/London',
          built_in_tools: builtInTools,
          // Small enough to keep whole in the prompt: no retrieval step, so no added delay and
          // no chance of a price being missed.
          knowledge_base: knowledge.map((doc) => ({ type: 'text', name: doc.name, id: doc.id, usage_mode: 'prompt' })),
          rag: { enabled: false },
        },
      },
      tts: { ...config.tts, ...(voiceId ? { voice_id: voiceId } : {}) },
      asr: { provider: 'scribe_v3_live', keywords: config.asrKeywords },
      turn: config.turn,
      conversation: {
        max_duration_seconds: config.maxDurationSeconds,
        // Leaving the field out keeps whatever is set, so "off" has to be sent as nulls.
        background_sound: config.backgroundSound ?? { source_type: null, source_id: null },
      },
    },
    platform_settings: {
      data_collection: config.dataCollection,
      evaluation: { criteria: config.evaluationCriteria.map((c) => ({ type: 'prompt', ...c })) },
      privacy: { record_voice: true, retention_days: config.retentionDays },
      call_limits: { daily_limit: config.dailyCallLimit },
      summary_language: 'en',
    },
  };
}

/** The hand-over number an existing assistant already has, so an update does not switch it off. */
export function existingTransferSettings(agent) {
  const tool = agent?.conversation_config?.agent?.prompt?.built_in_tools?.transfer_to_number;
  const number = tool?.params?.transfer_rules?.[0]?.provider_configs?.[0]?.config?.transfer_destination?.destination;
  return number ? { transfers_enabled: true, transfer_number: number } : {};
}

/** True when ElevenLabs refused realtime mode because the account does not have it yet. */
export function isRealtimeUnavailable(error) {
  return /realtime models? (are|is) not available/i.test(String(error?.message ?? error));
}
