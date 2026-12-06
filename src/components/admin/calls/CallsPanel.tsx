import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CallSummary } from '../../../types/calls';
import { adminApi, AdminApiError } from '../../../lib/admin-api';
import { cn } from '../../../lib/utils';
import { CallsChart } from './CallsChart';
import { CallDetailModal } from './CallDetailModal';
import { OutcomeBadge } from './OutcomeBadge';
import {
  LEAD_STATUS_LABEL,
  formatDuration,
  formatWhen,
  isConversation,
  needsFollowUp,
} from './format';

const RANGES = [7, 30, 90] as const;
type Range = (typeof RANGES)[number];

type Filter = 'all' | 'leads' | 'follow_up' | 'unanswered' | 'no_conversation';
const FILTERS: Array<[Filter, string]> = [
  ['all', 'All calls'],
  ['leads', 'Leads'],
  ['follow_up', 'To follow up'],
  ['unanswered', 'Had a question it could not answer'],
  ['no_conversation', 'No conversation'],
];

function Tile({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="flex flex-col-reverse justify-end gap-1 bg-white p-4 last:col-span-2 sm:p-5 lg:last:col-span-1">
      <dt className="text-sm text-gray-600">
        {label}
        {note && <span className="block text-xs text-gray-500">{note}</span>}
      </dt>
      <dd className="text-3xl font-light tracking-tight text-gray-900">{value}</dd>
    </div>
  );
}

export function CallsPanel({ onSessionEnded }: { onSessionEnded: () => void }) {
  const [range, setRange] = useState<Range>(30);
  const [calls, setCalls] = useState<CallSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { calls: rows } = await adminApi.listCalls(range);
      setCalls(rows);
    } catch (e) {
      if (e instanceof AdminApiError && e.status === 401) return onSessionEnded();
      setError(e instanceof Error ? e.message : 'Calls could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [range, onSessionEnded]);

  useEffect(() => {
    load();
  }, [load]);

  const stats = useMemo(() => {
    const conversations = calls.filter(isConversation);
    const totalSecs = conversations.reduce((sum, c) => sum + (c.duration_secs ?? 0), 0);
    return {
      calls: calls.length,
      conversations: conversations.length,
      leads: calls.filter((c) => c.outcome === 'lead').length,
      followUp: calls.filter(needsFollowUp).length,
      transferred: calls.filter((c) => c.transferred).length,
      average: conversations.length ? totalSecs / conversations.length : null,
    };
  }, [calls]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return calls.filter((c) => {
      if (filter === 'leads' && c.outcome !== 'lead') return false;
      if (filter === 'follow_up' && !needsFollowUp(c)) return false;
      if (filter === 'unanswered' && !c.unanswered) return false;
      if (filter === 'no_conversation' && isConversation(c)) return false;
      if (!q) return true;
      return [c.caller_name, c.caller_number, c.callback_number, c.caller_email, c.title, c.summary]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [calls, filter, query]);

  const who = (c: CallSummary) => c.caller_name || c.caller_number || 'Unknown caller';

  return (
    <div className="p-4 sm:p-6">
      {/* Range */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-gray-300 p-0.5" role="group" aria-label="Period">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              aria-pressed={range === r}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm touch-manipulation',
                range === r ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-100'
              )}
            >
              {r} days
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 touch-manipulation"
        >
          {loading ? 'Loading…' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </div>
      )}

      {/* Figures */}
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-gray-200 bg-gray-200 lg:grid-cols-5">
        <Tile label="Calls" value={String(stats.calls)} note={`${stats.conversations} with a conversation`} />
        <Tile label="Leads" value={String(stats.leads)} />
        <Tile label="To follow up" value={String(stats.followUp)} />
        <Tile label="Average length" value={formatDuration(stats.average)} />
        <Tile label="Passed to the team" value={String(stats.transferred)} />
      </dl>

      {/* Chart */}
      <section className="mt-6 rounded-xl border border-gray-200 p-4 sm:p-5">
        <h2 className="mb-8 text-sm font-semibold text-gray-900">Calls per day</h2>
        <CallsChart calls={calls} days={range} />
      </section>

      {/* Filters */}
      <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              aria-pressed={filter === key}
              className={cn(
                'rounded-full border px-3 py-1.5 text-sm touch-manipulation',
                filter === key
                  ? 'border-gray-900 bg-gray-900 text-white'
                  : 'border-gray-300 text-gray-700 hover:border-gray-900'
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="lg:w-72">
          <label htmlFor="call-search" className="sr-only">
            Search calls
          </label>
          <input
            id="call-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, number or summary"
            className="field py-2 text-sm"
          />
        </div>
      </div>

      {/* List */}
      {!loading && visible.length === 0 ? (
        <p className="py-12 text-center text-sm text-gray-500">
          {calls.length === 0 ? 'No calls in this period yet.' : 'No calls match this filter.'}
        </p>
      ) : (
        <>
          {/* Mobile: cards */}
          <ul className="mt-4 space-y-3 md:hidden">
            {visible.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(c.id)}
                  className="w-full rounded-lg border border-gray-200 p-3 text-left touch-manipulation"
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-gray-900">{who(c)}</span>
                      <span className="tabular block text-xs text-gray-500">
                        {formatWhen(c.started_at ?? c.created_at)} · {formatDuration(c.duration_secs)}
                      </span>
                    </span>
                    <OutcomeBadge outcome={c.outcome} />
                  </span>
                  {(c.title || c.summary) && (
                    <span className="mt-2 block text-sm text-gray-600 line-clamp-2">{c.title || c.summary}</span>
                  )}
                  <span className="mt-2 block text-xs text-gray-500">{LEAD_STATUS_LABEL[c.lead_status]}</span>
                </button>
              </li>
            ))}
          </ul>

          {/* Desktop: table */}
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left">
                  <th className="px-3 py-2 font-medium text-gray-700">When</th>
                  <th className="px-3 py-2 font-medium text-gray-700">Caller</th>
                  <th className="px-3 py-2 font-medium text-gray-700">Outcome</th>
                  <th className="px-3 py-2 font-medium text-gray-700">About</th>
                  <th className="px-3 py-2 text-right font-medium text-gray-700">Length</th>
                  <th className="px-3 py-2 font-medium text-gray-700">Follow-up</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody>
                {visible.map((c) => (
                  <tr key={c.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="tabular whitespace-nowrap px-3 py-2.5 text-gray-500">
                      {formatWhen(c.started_at ?? c.created_at)}
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="block font-medium text-gray-900">{who(c)}</span>
                      {c.caller_name && c.caller_number && (
                        <span className="tabular block text-xs text-gray-500">{c.caller_number}</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <OutcomeBadge outcome={c.outcome} />
                    </td>
                    <td className="max-w-[320px] px-3 py-2.5 text-gray-600">
                      <span className="line-clamp-2">{c.title || c.summary || '—'}</span>
                    </td>
                    <td className="tabular whitespace-nowrap px-3 py-2.5 text-right text-gray-600">
                      {formatDuration(c.duration_secs)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-gray-600">{LEAD_STATUS_LABEL[c.lead_status]}</td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => setOpenId(c.id)}
                        className="rounded bg-primary px-3 py-1.5 text-xs text-black hover:bg-primary/90 touch-manipulation"
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {openId && (
        <CallDetailModal
          id={openId}
          onClose={() => setOpenId(null)}
          onChanged={load}
          onSessionEnded={onSessionEnded}
        />
      )}
    </div>
  );
}
