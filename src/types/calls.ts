// Phone calls handled by the AI phone assistant. Rows live in the `calls` table and reach the
// admin panel through the `voice-agent` Edge Function (never straight from the browser).

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'won' | 'lost' | 'not_a_lead';

export type CallOutcome =
  | 'lead'
  | 'enquiry'
  | 'existing_customer'
  | 'supplier_or_sales'
  | 'wrong_number'
  | 'no_conversation'
  | 'failed';

export interface TranscriptTurn {
  role: 'agent' | 'user';
  message: string;
  /** Seconds from the start of the call. */
  at: number;
}

export interface EvaluationResult {
  result: 'success' | 'failure' | 'unknown';
  rationale: string;
}

/** Fields shown in the call list and used for the reports. */
export interface CallSummary {
  id: string;
  created_at: string;
  conversation_id: string;
  started_at: string | null;
  duration_secs: number | null;
  direction: string | null;
  caller_number: string | null;
  status: string | null;
  termination_reason: string | null;
  transferred: boolean;
  call_successful: 'success' | 'failure' | 'unknown' | null;
  title: string | null;
  summary: string | null;
  outcome: CallOutcome;
  caller_name: string | null;
  caller_email: string | null;
  callback_number: string | null;
  unanswered: string | null;
  cost_credits: number | null;
  has_audio: boolean;
  email_sent_at: string | null;
  email_error: string | null;
  lead_status: LeadStatus;
}

/** Everything about one call. */
export interface CallDetail extends CallSummary {
  agent_id: string | null;
  agent_number: string | null;
  call_sid: string | null;
  transcript: TranscriptTurn[];
  evaluation: Record<string, EvaluationResult>;
  lead: Record<string, string | number | boolean | null>;
  notes: string | null;
}

export type CallUpdate = Partial<Pick<CallDetail, 'lead_status' | 'notes' | 'outcome'>>;

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type DayHours = { open: string; close: string } | null;

export interface VoiceSettings {
  updated_at: string;
  transfers_enabled: boolean;
  transfer_number: string | null;
  hours: Record<DayKey, DayHours>;
  team_notes: string;
  notify_email: string;
  notify_on: 'all' | 'leads' | 'none';
  /** When these settings were last written into the assistant, and why not if that failed. */
  synced_at: string | null;
  sync_error: string | null;
}

export type VoiceSettingsUpdate = Partial<Omit<VoiceSettings, 'updated_at' | 'synced_at' | 'sync_error'>>;

export interface VoiceEvent {
  id: number;
  created_at: string;
  kind: string;
  ok: boolean;
  conversation_id: string | null;
  detail: string | null;
}

/** What the backend can see of its own set-up. Booleans only: no secret ever leaves the server. */
export interface VoiceStatus {
  configured: {
    elevenlabs_api_key: boolean;
    webhook_secret: boolean;
    email: boolean;
    agent_id: boolean;
  };
  agent: { name: string; phone_numbers: string[] } | null;
  agent_error: string | null;
  last_call_at: string | null;
  last_event_at: string | null;
  open_now: boolean;
  uk_time: string;
}
