import { useEffect, useRef, useState } from 'react';
import type { CallDetail, LeadStatus } from '../../../types/calls';
import { adminApi, AdminApiError } from '../../../lib/admin-api';
import { cn } from '../../../lib/utils';
import { OutcomeBadge } from './OutcomeBadge';
import {
  LEAD_FIELDS,
  LEAD_STATUSES,
  LEAD_STATUS_LABEL,
  displayValue,
  formatClock,
  formatDuration,
  formatWhen,
} from './format';

interface Props {
  id: string;
  onClose: () => void;
  /** Called after a save or delete so the list behind can refresh. */
  onChanged: () => void;
  onSessionEnded: () => void;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-gray-200 py-5">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-label text-gray-500">{title}</h3>
      {children}
    </section>
  );
}

export function CallDetailModal({ id, onClose, onChanged, onSessionEnded }: Props) {
  const [call, setCall] = useState<CallDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<LeadStatus>('new');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioState, setAudioState] = useState<'idle' | 'loading' | 'error'>('idle');
  const [emailState, setEmailState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [deleteEverywhere, setDeleteEverywhere] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  const fail = (e: unknown, fallback: string) => {
    if (e instanceof AdminApiError && e.status === 401) return onSessionEnded();
    setError(e instanceof Error ? e.message : fallback);
  };

  useEffect(() => {
    let cancelled = false;
    adminApi
      .getCall(id)
      .then(({ call: row }) => {
        if (cancelled) return;
        setCall(row);
        setStatus(row.lead_status);
        setNotes(row.notes ?? '');
      })
      .catch((e) => !cancelled && fail(e, 'This call could not be loaded.'));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Esc closes; focus starts on the close button; the recording's object URL is released on exit.
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
  }, [audioUrl]);

  const save = async () => {
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const { call: row } = await adminApi.updateCall(id, { lead_status: status, notes });
      setCall(row);
      setSaved(true);
      onChanged();
    } catch (e) {
      fail(e, 'Your changes could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  const loadRecording = async () => {
    setAudioState('loading');
    try {
      setAudioUrl(await adminApi.getRecordingUrl(id));
      setAudioState('idle');
    } catch (e) {
      if (e instanceof AdminApiError && e.status === 401) return onSessionEnded();
      setAudioState('error');
    }
  };

  const resendEmail = async () => {
    setEmailState('sending');
    try {
      await adminApi.resendEmail(id);
      setEmailState('sent');
    } catch (e) {
      if (e instanceof AdminApiError && e.status === 401) return onSessionEnded();
      setEmailState('error');
    }
  };

  const remove = async () => {
    const what = deleteEverywhere
      ? 'Delete this call here and delete its recording and transcript from ElevenLabs? This cannot be undone.'
      : 'Delete this call from the admin panel? This cannot be undone.';
    if (!window.confirm(what)) return;
    setDeleting(true);
    try {
      await adminApi.deleteCall(id, deleteEverywhere);
      onChanged();
      onClose();
    } catch (e) {
      fail(e, 'This call could not be deleted.');
      setDeleting(false);
    }
  };

  const leadRows = call
    ? LEAD_FIELDS.map(([key, label]) => [label, displayValue(call.lead[key])] as const).filter(([, v]) => v)
    : [];
  const checks = call ? Object.entries(call.evaluation) : [];
  const dirty = call ? status !== call.lead_status || notes !== (call.notes ?? '') : false;
  const callbackNumber = call?.callback_number || call?.caller_number || null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="call-detail-title"
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-xl bg-white shadow-2xl sm:max-w-3xl sm:rounded-xl"
      >
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-gray-200 bg-white px-5 py-4">
          <div className="min-w-0">
            <h2 id="call-detail-title" className="title-card truncate text-gray-900">
              {call ? call.caller_name || call.caller_number || 'Unknown caller' : 'Loading call…'}
            </h2>
            {call && (
              <p className="tabular mt-1 text-sm text-gray-500">
                {formatWhen(call.started_at ?? call.created_at)} · {formatDuration(call.duration_secs)}
              </p>
            )}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 touch-manipulation"
          >
            Close
          </button>
        </header>

        <div className="px-5 pb-6">
          {error && (
            <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {error}
            </p>
          )}

          {call && (
            <>
              {/* Summary */}
              <div className="py-5">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <OutcomeBadge outcome={call.outcome} />
                  {call.transferred && (
                    <span className="rounded border border-gray-300 px-2 py-0.5 text-xs text-gray-700">
                      Passed to the team
                    </span>
                  )}
                </div>
                {call.title && <p className="font-semibold text-gray-900">{call.title}</p>}
                <p className="mt-1 max-w-prose text-gray-700">{call.summary || 'No summary for this call.'}</p>
              </div>

              {/* Contact */}
              <Section title="Contact">
                <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-gray-500">Call back on</dt>
                    <dd className="tabular text-gray-900">
                      {callbackNumber ? (
                        <a href={`tel:${callbackNumber}`} className="font-semibold underline decoration-primary decoration-2 underline-offset-4">
                          {callbackNumber}
                        </a>
                      ) : (
                        'Number withheld'
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-500">Email</dt>
                    <dd className="break-words text-gray-900">
                      {call.caller_email ? (
                        <a href={`mailto:${call.caller_email}`} className="underline underline-offset-4">
                          {call.caller_email}
                        </a>
                      ) : (
                        'Not given'
                      )}
                    </dd>
                  </div>
                  {call.callback_number && call.caller_number && call.callback_number !== call.caller_number && (
                    <div>
                      <dt className="text-xs text-gray-500">Called from</dt>
                      <dd className="tabular text-gray-900">{call.caller_number}</dd>
                    </div>
                  )}
                </dl>
              </Section>

              {leadRows.length > 0 && (
                <Section title="What the caller told us">
                  <dl className="divide-y divide-gray-100">
                    {leadRows.map(([label, value]) => (
                      <div key={label} className="grid gap-1 py-2 sm:grid-cols-[11rem_1fr]">
                        <dt className="text-sm text-gray-500">{label}</dt>
                        <dd className="text-sm text-gray-900">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </Section>
              )}

              {call.unanswered && (
                <Section title="Questions the assistant could not answer">
                  <p className="max-w-prose whitespace-pre-wrap text-sm text-gray-800">{call.unanswered}</p>
                </Section>
              )}

              {/* Follow-up */}
              <Section title="Follow-up">
                <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
                  <div>
                    <label htmlFor="lead-status" className="field-label">
                      Status
                    </label>
                    <select
                      id="lead-status"
                      value={status}
                      onChange={(e) => {
                        setStatus(e.target.value as LeadStatus);
                        setSaved(false);
                      }}
                      className="field py-2 text-sm"
                    >
                      {LEAD_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {LEAD_STATUS_LABEL[s]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="call-notes" className="field-label">
                      Notes
                    </label>
                    <textarea
                      id="call-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => {
                        setNotes(e.target.value);
                        setSaved(false);
                      }}
                      className="field resize-y py-2 text-sm"
                      placeholder="What happened when you called back"
                    />
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={save}
                    disabled={saving || !dirty}
                    className="rounded-lg bg-primary px-4 py-2 text-sm text-black hover:bg-primary/90 disabled:opacity-50 touch-manipulation"
                  >
                    {saving ? 'Saving…' : 'Save'}
                  </button>
                  {saved && <span className="text-sm text-gray-600">Saved</span>}
                </div>
              </Section>

              {/* Recording */}
              <Section title="Recording">
                {!call.has_audio ? (
                  <p className="text-sm text-gray-600">No recording is held for this call.</p>
                ) : audioUrl ? (
                  <audio controls src={audioUrl} className="w-full" />
                ) : (
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={loadRecording}
                      disabled={audioState === 'loading'}
                      className="rounded-lg border border-gray-900 px-4 py-2 text-sm text-gray-900 hover:bg-gray-900 hover:text-white disabled:opacity-50 touch-manipulation"
                    >
                      {audioState === 'loading' ? 'Loading…' : 'Load recording'}
                    </button>
                    {audioState === 'error' && (
                      <span className="text-sm text-red-700">The recording could not be loaded.</span>
                    )}
                  </div>
                )}
              </Section>

              {/* Transcript */}
              <Section title="Transcript">
                {call.transcript.length === 0 ? (
                  <p className="text-sm text-gray-600">Nothing was said on this call.</p>
                ) : (
                  <ol className="space-y-3">
                    {call.transcript.map((turn, i) => (
                      <li key={i} className="grid grid-cols-[3rem_1fr] gap-3 text-sm">
                        <span className="tabular pt-0.5 text-xs text-gray-400">{formatClock(turn.at)}</span>
                        <p className="text-gray-800">
                          <span className={cn('font-semibold', turn.role === 'agent' ? 'text-gray-500' : 'text-gray-900')}>
                            {turn.role === 'agent' ? 'Assistant' : 'Caller'}
                          </span>
                          <span className="block whitespace-pre-wrap">{turn.message}</span>
                        </p>
                      </li>
                    ))}
                  </ol>
                )}
              </Section>

              {/* Quality checks */}
              {checks.length > 0 && (
                <Section title="Quality checks">
                  <ul className="divide-y divide-gray-100">
                    {checks.map(([name, check]) => (
                      <li key={name} className="grid gap-1 py-2 sm:grid-cols-[11rem_5rem_1fr]">
                        <span className="text-sm capitalize text-gray-900">{name.replace(/_/g, ' ')}</span>
                        <span className="text-sm font-semibold text-gray-900">
                          {check.result === 'success' ? 'Passed' : check.result === 'failure' ? 'Failed' : 'Unclear'}
                        </span>
                        <span className="text-sm text-gray-600">{check.rationale}</span>
                      </li>
                    ))}
                  </ul>
                </Section>
              )}

              {/* Email */}
              <Section title="Notification email">
                <div className="flex flex-wrap items-center gap-3 text-sm text-gray-700">
                  <span>
                    {call.email_sent_at
                      ? `Sent ${formatWhen(call.email_sent_at)}`
                      : call.email_error
                        ? `Not sent: ${call.email_error}`
                        : 'Not sent for this call'}
                  </span>
                  <button
                    type="button"
                    onClick={resendEmail}
                    disabled={emailState === 'sending'}
                    className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 touch-manipulation"
                  >
                    {emailState === 'sending' ? 'Sending…' : 'Send again'}
                  </button>
                  {emailState === 'sent' && <span className="text-gray-600">Sent</span>}
                  {emailState === 'error' && <span className="text-red-700">It could not be sent. See the log.</span>}
                </div>
              </Section>

              {/* Technical */}
              <Section title="Technical details">
                <dl className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
                  {[
                    ['Conversation ID', call.conversation_id],
                    ['Call ID (Twilio)', call.call_sid],
                    ['Line called', call.agent_number],
                    ['How it ended', call.termination_reason],
                    ['ElevenLabs credits', call.cost_credits != null ? String(call.cost_credits) : null],
                    ['Status', call.status],
                  ].map(([label, value]) => (
                    <div key={label} className="min-w-0">
                      <dt className="text-xs text-gray-500">{label}</dt>
                      <dd className="tabular break-words text-gray-800">{value || '—'}</dd>
                    </div>
                  ))}
                </dl>
              </Section>

              {/* Delete */}
              <Section title="Delete">
                <label className="flex items-start gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={deleteEverywhere}
                    onChange={(e) => setDeleteEverywhere(e.target.checked)}
                    className="mt-1"
                  />
                  <span>
                    Also delete the recording and transcript held by ElevenLabs. Use this when a caller asks for
                    their data to be erased.
                  </span>
                </label>
                <button
                  type="button"
                  onClick={remove}
                  disabled={deleting}
                  className="mt-3 rounded-lg border border-red-300 px-4 py-2 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50 touch-manipulation"
                >
                  {deleting ? 'Deleting…' : 'Delete this call'}
                </button>
              </Section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
