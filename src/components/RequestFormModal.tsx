import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { insertQuote, insertFloorPlan } from '../lib/submission-insert';
import { Honeypot } from './Honeypot';
import type { RequestModalParams } from '../types/submissions';

interface RequestFormModalProps {
  params: RequestModalParams;
  onClose: () => void;
}

export function RequestFormModal({ params, onClose }: RequestFormModalProps) {
  const navigate = useNavigate();
  const { requestType, sourceSlug, context } = params;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const payload = { name, email, phone, message, source_slug: sourceSlug ?? undefined, context: context ?? undefined, honeypot };
    try {
      const { error: err } = requestType === 'floor_plan'
        ? await insertFloorPlan(payload)
        : await insertQuote(payload);
      if (err) throw err;
      onClose();
      navigate('/thanks');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  const title = requestType === 'floor_plan' ? 'Request Floor Plan' : 'Request Quote';

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-gray-950/60 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-modal-title"
    >
      <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:max-w-lg sm:rounded-2xl" data-lenis-prevent>
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-gray-200 bg-white px-5 py-4 sm:px-8 sm:py-5">
          <div className="min-w-0">
            <h2 id="request-modal-title" className="title-card text-xl text-gray-900">
              {title}
            </h2>
            {requestType !== 'floor_plan' && context && <p className="mt-1 text-sm text-gray-600">{context}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-mr-2 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
            aria-label="Close"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-5 py-6 sm:px-8 sm:py-7">
          <Honeypot value={honeypot} onChange={setHoneypot} />
          <div>
            <label htmlFor="request-name" className="field-label">
              Name *
            </label>
            <input
              id="request-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
              className="field"
              placeholder="Your name"
            />
          </div>
          <div>
            <label htmlFor="request-email" className="field-label">
              Email *
            </label>
            <input
              id="request-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="field"
              placeholder="your@email.com"
            />
          </div>
          <div>
            <label htmlFor="request-phone" className="field-label">
              Phone
            </label>
            <input
              id="request-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
              className="field"
              placeholder="+44 123 456 7890"
            />
          </div>
          <div>
            <label htmlFor="request-message" className="field-label">
              Message
            </label>
            <textarea
              id="request-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              className="field resize-none"
              placeholder="Any details about your request…"
            />
          </div>
          {error && (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn btn-outline flex-1">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn btn-primary flex-1">
              {submitting ? 'Sending…' : 'Submit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
