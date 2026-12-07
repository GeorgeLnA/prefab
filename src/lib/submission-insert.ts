// Sends the website's forms to the Prefab API (/api/submissions on api.prefabhomes.uk.com). The
// server checks each form, stores it and emails the team; nothing is written to a database from
// the browser.

import { API_BASE } from './api';

type Result = { data: { id: string } | null; error: Error | null };

/** Every form carries the hidden anti-spam field (see components/Honeypot.tsx). */
interface Common {
  name: string;
  email: string;
  phone?: string;
  message?: string;
  honeypot?: string;
}

export interface ContactFormData extends Common {
  projectType?: string;
  budget?: string;
}

export interface DesignRequestFormData extends Common {
  budget?: string;
  payload?: Record<string, unknown>;
}

export interface QuoteFloorPlanFormData extends Common {
  source_slug?: string;
  context?: string;
}

export interface ReviewFormData {
  name: string;
  email: string;
  rating: number;
  text: string;
  house?: string;
  area?: string;
  /** How the customer wants to be shown if the review is published. */
  showAs: 'anonymous' | 'first_name';
  honeypot?: string;
}

async function send(body: Record<string, unknown>): Promise<Result> {
  try {
    const res = await fetch(`${API_BASE}/submissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
    if (!res.ok) {
      return { data: null, error: new Error(data.error ?? 'Your message could not be sent. Please try again.') };
    }
    return { data: data.id ? { id: data.id } : null, error: null };
  } catch {
    return {
      data: null,
      error: new Error('Your message could not be sent. Check your connection and try again, or email prefabhomes.uk@gmail.com or call 01865 900578.'),
    };
  }
}

const common = (d: Common) => ({
  name: d.name,
  email: d.email,
  phone: d.phone || null,
  message: d.message || null,
  company_website: d.honeypot ?? '',
});

export function insertContact(data: ContactFormData): Promise<Result> {
  return send({ form_type: 'contact', ...common(data), project_type: data.projectType || null, budget: data.budget || null });
}

export function insertDesignRequest(data: DesignRequestFormData): Promise<Result> {
  return send({ form_type: 'design_request', ...common(data), budget: data.budget || null, payload: data.payload ?? null });
}

export function insertQuote(data: QuoteFloorPlanFormData): Promise<Result> {
  return send({ form_type: 'quote', ...common(data), source_slug: data.source_slug ?? null, context: data.context ?? null });
}

export function insertFloorPlan(data: QuoteFloorPlanFormData): Promise<Result> {
  return send({ form_type: 'floor_plan', ...common(data), source_slug: data.source_slug ?? null, context: data.context ?? null });
}

// A customer review is only SENT to the team (Admin inbox and email); nothing is published
// automatically. A review appears on the site only after someone has checked it and added it to
// src/data/reviews.ts.
export function insertReview(data: ReviewFormData): Promise<Result> {
  return send({
    form_type: 'review',
    name: data.name,
    email: data.email,
    rating: data.rating,
    text: data.text,
    house: data.house || null,
    area: data.area || null,
    show_as: data.showAs,
    company_website: data.honeypot ?? '',
  });
}
