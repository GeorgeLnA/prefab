import { useMemo, useState } from 'react';
import type { CallSummary } from '../../../types/calls';
import { formatDay, ukDayKey } from './format';

type Day = { key: string; calls: number; leads: number };

function buildDays(calls: CallSummary[], days: number): Day[] {
  const byDay = new Map<string, Day>();
  const today = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const key = ukDayKey(new Date(today.getTime() - i * 86_400_000));
    byDay.set(key, { key, calls: 0, leads: 0 });
  }
  for (const call of calls) {
    const when = call.started_at ?? call.created_at;
    const day = byDay.get(ukDayKey(new Date(when)));
    if (!day) continue;
    day.calls += 1;
    if (call.outcome === 'lead') day.leads += 1;
  }
  return [...byDay.values()];
}

/** Smallest "clean" axis top at or above the busiest day. */
function axisTop(max: number): number {
  if (max <= 4) return 4;
  const steps = [5, 10, 20, 30, 40, 50, 100, 150, 200, 300, 500, 1000];
  return steps.find((s) => s >= max) ?? Math.ceil(max / 500) * 500;
}

/**
 * Calls per day as thin columns. One series, so no legend: the heading names it.
 * Hover a column, or focus the chart and use the arrow keys, to read a day. The call list
 * underneath is the table view of the same data.
 */
export function CallsChart({ calls, days }: { calls: CallSummary[]; days: number }) {
  const data = useMemo(() => buildDays(calls, days), [calls, days]);
  const [active, setActive] = useState<number | null>(null);
  const top = axisTop(Math.max(...data.map((d) => d.calls), 0));
  const current = active !== null ? data[active] : null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    setActive((i) => {
      const from = i ?? data.length - 1;
      const next = e.key === 'ArrowLeft' ? from - 1 : from + 1;
      return Math.min(data.length - 1, Math.max(0, i === null ? from : next));
    });
  };

  // Keep the readout inside the plot at either end.
  const position = active === null ? 0 : ((active + 0.5) / data.length) * 100;
  const align = position < 15 ? 'translate-x-0' : position > 85 ? '-translate-x-full' : '-translate-x-1/2';

  return (
    <div>
      <div className="flex gap-3">
        {/* Y axis */}
        <div className="tabular flex h-40 w-6 shrink-0 flex-col justify-between text-right text-xs text-gray-500">
          <span className="-translate-y-1/2">{top}</span>
          <span className="-translate-y-1/2">{top / 2}</span>
          <span className="translate-y-1/2">0</span>
        </div>

        <div
          className="relative h-40 min-w-0 flex-1 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gray-900"
          tabIndex={0}
          role="group"
          aria-label={`Calls per day for the last ${days} days. Use the left and right arrow keys to read each day.`}
          onKeyDown={onKeyDown}
          onBlur={() => setActive(null)}
          onMouseLeave={() => setActive(null)}
        >
          {/* Gridlines */}
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between" aria-hidden="true">
            <span className="h-px bg-gray-200" />
            <span className="h-px bg-gray-200" />
            <span className="h-px bg-gray-300" />
          </div>

          {/* Columns: the whole slot is the hover target, the mark stays thin. */}
          <div className="absolute inset-0 flex items-end">
            {data.map((day, i) => (
              <div
                key={day.key}
                className="flex h-full min-w-0 flex-1 items-end justify-center px-px"
                onMouseEnter={() => setActive(i)}
              >
                <div
                  className={`w-full max-w-[24px] rounded-t-sm transition-colors duration-150 ${
                    active === i ? 'bg-gray-500' : 'bg-gray-900'
                  }`}
                  style={{ height: day.calls === 0 ? 0 : `max(2px, ${(day.calls / top) * 100}%)` }}
                />
              </div>
            ))}
          </div>

          {current && (
            <div
              role="status"
              className={`pointer-events-none absolute -top-2 z-10 -translate-y-full whitespace-nowrap rounded-md bg-gray-900 px-3 py-2 text-xs text-white shadow-lg ${align}`}
              style={{ left: `${position}%` }}
            >
              <span className="tabular text-sm font-semibold">
                {current.calls} {current.calls === 1 ? 'call' : 'calls'}
              </span>
              {current.leads > 0 && (
                <span className="tabular text-white/75">
                  {' · '}
                  {current.leads} {current.leads === 1 ? 'lead' : 'leads'}
                </span>
              )}
              <span className="block text-white/75">{formatDay(current.key)}</span>
            </div>
          )}
        </div>
      </div>

      {/* X axis: first and last day */}
      <div className="ml-9 mt-2 flex justify-between text-xs text-gray-500">
        <span>{formatDay(data[0].key)}</span>
        <span>Today</span>
      </div>
    </div>
  );
}
