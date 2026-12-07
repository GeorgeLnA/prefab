import { useCallback, useEffect, useState } from 'react';
import type { DayKey, VoiceEvent, VoiceSettings, VoiceStatus } from '../../../types/calls';
import { adminApi, AdminApiError } from '../../../lib/admin-api';
import { cn } from '../../../lib/utils';
import { formatWhen } from './format';

const DAYS: Array<[DayKey, string]> = [
  ['mon', 'Monday'],
  ['tue', 'Tuesday'],
  ['wed', 'Wednesday'],
  ['thu', 'Thursday'],
  ['fri', 'Friday'],
  ['sat', 'Saturday'],
  ['sun', 'Sunday'],
];

function Block({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-gray-200 py-8 first:border-t-0 first:pt-0">
      <h2 className="title-card text-gray-900">{title}</h2>
      {intro && <p className="mt-1 max-w-prose text-sm text-gray-600">{intro}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function StatusRow({ ok, label, detail, notOk = 'Missing' }: { ok: boolean; label: string; detail?: string; notOk?: string }) {
  return (
    <li className="grid grid-cols-[5.5rem_1fr] gap-3 py-2 text-sm">
      <span className={cn('font-semibold', ok ? 'text-gray-900' : 'text-red-700')}>{ok ? 'Ready' : notOk}</span>
      <span className="text-gray-800">
        {label}
        {detail && <span className="block text-gray-500">{detail}</span>}
      </span>
    </li>
  );
}

export function AssistantPanel({ onSessionEnded }: { onSessionEnded: () => void }) {
  const [status, setStatus] = useState<VoiceStatus | null>(null);
  const [settings, setSettings] = useState<VoiceSettings | null>(null);
  const [events, setEvents] = useState<VoiceEvent[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const fail = useCallback(
    (e: unknown, fallback: string) => {
      if (e instanceof AdminApiError && e.status === 401) return onSessionEnded();
      setError(e instanceof Error ? e.message : fallback);
    },
    [onSessionEnded]
  );

  const load = useCallback(async () => {
    setError(null);
    try {
      const [s, st, ev] = await Promise.all([adminApi.getSettings(), adminApi.getStatus(), adminApi.listEvents()]);
      setSettings(s.settings);
      setStatus(st);
      setEvents(ev.events);
    } catch (e) {
      fail(e, 'The assistant settings could not be loaded.');
    }
  }, [fail]);

  useEffect(() => {
    load();
  }, [load]);

  const patch = (updates: Partial<VoiceSettings>) => {
    setSettings((s) => (s ? { ...s, ...updates } : s));
    setSaved(false);
  };

  const setDay = (day: DayKey, value: VoiceSettings['hours'][DayKey]) => {
    if (!settings) return;
    patch({ hours: { ...settings.hours, [day]: value } });
  };

  const save = async () => {
    if (!settings) return;
    setSaving(true);
    setError(null);
    try {
      const { settings: next } = await adminApi.saveSettings({
        transfers_enabled: settings.transfers_enabled,
        transfer_number: settings.transfer_number,
        hours: settings.hours,
        team_notes: settings.team_notes,
        notify_email: settings.notify_email,
        notify_on: settings.notify_on,
      });
      setSettings(next);
      setSaved(true);
      adminApi.getStatus().then(setStatus).catch(() => undefined);
    } catch (e) {
      fail(e, 'Your settings could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  if (!settings || !status) {
    return (
      <div className="p-6">
        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {error}
          </p>
        ) : (
          <p className="py-8 text-center text-sm text-gray-500">Loading…</p>
        )}
      </div>
    );
  }

  const c = status.configured;

  return (
    <div className="p-4 sm:p-6">
      {error && (
        <p className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <Block title="System status" intro="What the phone line needs in place to take calls and report them here.">
        <ul className="divide-y divide-gray-100 border-y border-gray-100">
          <StatusRow
            ok={c.elevenlabs_api_key && c.agent_id && status.agent !== null}
            label="Assistant in ElevenLabs"
            detail={
              status.agent
                ? `${status.agent.name}${
                    status.agent.phone_numbers.length
                      ? ` · answering ${status.agent.phone_numbers.join(', ')}`
                      : ' · no phone number assigned yet'
                  }`
                : status.agent_error ?? 'Add the ElevenLabs API key and the agent ID to the server settings.'
            }
          />
          <StatusRow
            ok={c.webhook_secret}
            label="End-of-call reports"
            detail={
              status.last_call_at
                ? `Last call received ${formatWhen(status.last_call_at)}`
                : c.webhook_secret
                  ? 'Set up. No call has been received yet.'
                  : 'Add the post-call webhook secret to the server settings.'
            }
          />
          <StatusRow
            ok={settings.synced_at !== null && !settings.sync_error}
            notOk={settings.sync_error ? 'Problem' : 'Not sent'}
            label="Settings on this page"
            detail={
              settings.sync_error
                ? `The last save did not reach the assistant: ${settings.sync_error}`
                : settings.synced_at
                  ? `Written into the assistant ${formatWhen(settings.synced_at)}`
                  : 'Not sent to the assistant yet. Press Save settings once to send them.'
            }
          />
          <StatusRow
            ok={c.email}
            label="Notification email"
            detail={c.email ? 'Sent from your Gmail account to the inbox the website forms use.' : 'Add the Gmail address, app password and notification inbox to the server settings.'}
          />
        </ul>
        <p className="mt-3 text-sm text-gray-600">
          UK time now: <span className="tabular text-gray-900">{status.uk_time}</span>. The office counts as{' '}
          <span className="font-semibold text-gray-900">{status.open_now ? 'open' : 'closed'}</span>.
        </p>
      </Block>

      <Block
        title="Notes for the assistant"
        intro="Saved straight into the assistant, so it applies from the next call. Use it for closures, show days and anything it should mention or avoid this week."
      >
        <label htmlFor="team-notes" className="sr-only">
          Notes for the assistant
        </label>
        <textarea
          id="team-notes"
          rows={5}
          value={settings.team_notes}
          onChange={(e) => patch({ team_notes: e.target.value })}
          maxLength={2000}
          className="field resize-y text-sm"
          placeholder="Example: The office is closed from 24 December to 2 January. Callbacks resume on 4 January."
        />
      </Block>

      <Block
        title="Handing a call to a person"
        intro="When this is on and the office is open, the assistant can put a caller through to the number below. Otherwise it takes the details and says the team will reply by email."
      >
        <label className="flex items-center gap-3 text-sm text-gray-900">
          <input
            type="checkbox"
            checked={settings.transfers_enabled}
            onChange={(e) => patch({ transfers_enabled: e.target.checked })}
            className="h-4 w-4"
          />
          Put callers through during opening hours
        </label>
        <div className="mt-4 max-w-xs">
          <label htmlFor="transfer-number" className="field-label">
            Number to put callers through to
          </label>
          <input
            id="transfer-number"
            type="tel"
            value={settings.transfer_number ?? ''}
            onChange={(e) => patch({ transfer_number: e.target.value })}
            className="field tabular py-2 text-sm"
            placeholder="+447495788669"
          />
          <p className="mt-1.5 text-xs text-gray-500">International format, starting with +44.</p>
        </div>
      </Block>

      <Block title="Opening hours" intro="UK time. Outside these hours the assistant still answers, and tells callers the team will reply by email.">
        <ul className="max-w-md divide-y divide-gray-100 border-y border-gray-100">
          {DAYS.map(([key, label]) => {
            const day = settings.hours[key];
            return (
              <li key={key} className="grid grid-cols-[7.5rem_1fr] items-center gap-3 py-2 text-sm">
                <label className="flex items-center gap-2 text-gray-900">
                  <input
                    type="checkbox"
                    checked={day !== null}
                    onChange={(e) => setDay(key, e.target.checked ? { open: '08:00', close: '18:00' } : null)}
                    className="h-4 w-4"
                  />
                  {label}
                </label>
                {day ? (
                  <span className="flex items-center gap-2">
                    <input
                      type="time"
                      aria-label={`${label} opens`}
                      value={day.open}
                      onChange={(e) => setDay(key, { ...day, open: e.target.value })}
                      className="field tabular w-auto px-2 py-1.5 text-sm"
                    />
                    <span className="text-gray-500">to</span>
                    <input
                      type="time"
                      aria-label={`${label} closes`}
                      value={day.close}
                      onChange={(e) => setDay(key, { ...day, close: e.target.value })}
                      className="field tabular w-auto px-2 py-1.5 text-sm"
                    />
                  </span>
                ) : (
                  <span className="text-gray-500">Closed</span>
                )}
              </li>
            );
          })}
        </ul>
      </Block>

      <Block title="Call emails" intro="Each call can send a summary to the inbox that receives the website form notifications.">
        <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="notify-on" className="field-label">
              Send an email for
            </label>
            <select
              id="notify-on"
              value={settings.notify_on}
              onChange={(e) => patch({ notify_on: e.target.value as VoiceSettings['notify_on'] })}
              className="field py-2 text-sm"
            >
              <option value="all">Every call with a conversation</option>
              <option value="leads">Leads and existing customers only</option>
              <option value="none">No calls</option>
            </select>
          </div>
          <div>
            <label htmlFor="notify-email" className="field-label">
              Send to a different address
            </label>
            <input
              id="notify-email"
              type="email"
              value={settings.notify_email}
              onChange={(e) => patch({ notify_email: e.target.value })}
              className="field py-2 text-sm"
              placeholder="Leave empty to use the forms inbox"
            />
          </div>
        </div>
      </Block>

      <div className="sticky bottom-0 -mx-4 flex items-center gap-3 border-t border-gray-200 bg-white px-4 py-4 sm:-mx-6 sm:px-6">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-black hover:bg-primary/90 disabled:opacity-50 touch-manipulation"
        >
          {saving ? 'Saving…' : 'Save settings'}
        </button>
        {saved && (
          <span className={cn('text-sm', settings.sync_error ? 'text-red-700' : 'text-gray-600')}>
            {settings.sync_error
              ? 'Saved here, but the assistant could not be updated. See System status.'
              : 'Saved. The next call will use these settings.'}
          </span>
        )}
      </div>

      <Block title="Log" intro="The last 100 things the phone line did: calls received, emails sent, and anything that went wrong.">
        {events.length === 0 ? (
          <p className="text-sm text-gray-500">Nothing logged yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left">
                  <th className="px-3 py-2 font-medium text-gray-700">When</th>
                  <th className="px-3 py-2 font-medium text-gray-700">Event</th>
                  <th className="px-3 py-2 font-medium text-gray-700">Result</th>
                  <th className="px-3 py-2 font-medium text-gray-700">Detail</th>
                </tr>
              </thead>
              <tbody>
                {events.map((ev) => (
                  <tr key={ev.id} className="border-b border-gray-100 align-top">
                    <td className="tabular whitespace-nowrap px-3 py-2 text-gray-500">{formatWhen(ev.created_at)}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-gray-900">{ev.kind.replace(/_/g, ' ')}</td>
                    <td className={cn('whitespace-nowrap px-3 py-2 font-semibold', ev.ok ? 'text-gray-900' : 'text-red-700')}>
                      {ev.ok ? 'OK' : 'Problem'}
                    </td>
                    <td className="break-words px-3 py-2 text-gray-600">{ev.detail ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Block>
    </div>
  );
}
