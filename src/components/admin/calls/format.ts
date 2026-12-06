import type { CallOutcome, CallSummary, LeadStatus } from '../../../types/calls';

// Everything in the admin is shown in UK time, whatever device it is opened on.
const UK = 'Europe/London';

export function formatWhen(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-GB', {
    timeZone: UK,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** YYYY-MM-DD for the UK calendar day a call fell on. */
export function ukDayKey(d: Date): string {
  return d.toLocaleDateString('en-CA', { timeZone: UK });
}

export function formatDay(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function formatDuration(secs: number | null): string {
  if (secs == null || secs < 0) return '—';
  const m = Math.floor(secs / 60);
  const s = Math.round(secs % 60);
  return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
}

export function formatClock(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const OUTCOME_LABEL: Record<CallOutcome, string> = {
  lead: 'Lead',
  enquiry: 'Enquiry',
  existing_customer: 'Existing customer',
  supplier_or_sales: 'Supplier or sales',
  wrong_number: 'Wrong number',
  no_conversation: 'No conversation',
  failed: 'Failed',
};

export const LEAD_STATUS_LABEL: Record<LeadStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  qualified: 'Qualified',
  won: 'Won',
  lost: 'Lost',
  not_a_lead: 'Not a lead',
};

export const LEAD_STATUSES = Object.keys(LEAD_STATUS_LABEL) as LeadStatus[];

/** A real conversation: someone spoke to the assistant. */
export function isConversation(call: CallSummary): boolean {
  return call.outcome !== 'no_conversation' && call.outcome !== 'failed';
}

/** A caller the team still has to get back to. */
export function needsFollowUp(call: CallSummary): boolean {
  return (
    call.lead_status === 'new' &&
    (call.outcome === 'lead' || call.outcome === 'enquiry' || call.outcome === 'existing_customer')
  );
}

/** Labels for what the assistant collected, in the order they are shown. */
export const LEAD_FIELDS: Array<[key: string, label: string]> = [
  ['reason_for_call', 'Reason for calling'],
  ['wants', 'Asked for'],
  ['house_interest', 'Home of interest'],
  ['intended_use', 'Intended use'],
  ['site_location', 'Site location'],
  ['land_status', 'Land'],
  ['planning_status', 'Planning'],
  ['budget', 'Budget'],
  ['timeline', 'Timeline'],
  ['preferred_callback_time', 'Best time to call back'],
  ['caller_type', 'Caller type'],
];

export function displayValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value).replace(/_/g, ' ');
}
