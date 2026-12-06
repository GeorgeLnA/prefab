import type { CallOutcome } from '../../../types/calls';
import { cn } from '../../../lib/utils';
import { OUTCOME_LABEL } from './format';

// Amber marks a lead, an outline marks a caller worth a reply, grey is everything else.
export function OutcomeBadge({ outcome }: { outcome: CallOutcome }) {
  const style =
    outcome === 'lead'
      ? 'bg-primary text-gray-900'
      : outcome === 'enquiry' || outcome === 'existing_customer'
        ? 'border border-gray-900 text-gray-900'
        : 'bg-gray-100 text-gray-600';
  return (
    <span className={cn('inline-block whitespace-nowrap rounded px-2 py-0.5 text-xs font-medium', style)}>
      {OUTCOME_LABEL[outcome] ?? outcome}
    </span>
  );
}
