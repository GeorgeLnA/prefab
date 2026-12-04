import { sendAdminNotificationForSubmission } from './emailjs';
import { getSupabase, isSupabaseConfigured } from './supabase';
import type { Submission, SubmissionInsert } from '../types/submissions';

const NOT_CONFIGURED_MESSAGE =
  'Надсилання форми тимчасово недоступне. Зателефонуйте +380 67 245 9977 або напишіть на perfab.ua@gmail.com.';

function configError(): { data: null; error: Error } {
  return { data: null, error: new Error(NOT_CONFIGURED_MESSAGE) };
}

export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  projectType?: string;
  message?: string;
  budget?: string;
}

export interface DesignRequestFormData {
  name: string;
  email: string;
  phone?: string;
  message?: string;
  budget?: string;
  payload?: Record<string, unknown>;
}

export interface QuoteFloorPlanFormData {
  name: string;
  email: string;
  phone?: string;
  message?: string;
  source_slug?: string;
  context?: string;
}

export async function insertContact(data: ContactFormData): Promise<{ data: Submission | null; error: Error | null }> {
  if (!isSupabaseConfigured()) return configError();
  const row: SubmissionInsert = {
    form_type: 'contact',
    name: data.name,
    email: data.email,
    phone: data.phone || null,
    message: data.message || null,
    project_type: data.projectType || null,
    budget: data.budget || null,
  };
  const { data: out, error } = await getSupabase().from('submissions').insert(row).select().single();
  if (!error && out) sendAdminNotificationForSubmission(out as Submission);
  return { data: out as Submission | null, error: error ? new Error(error.message) : null };
}

export async function insertDesignRequest(data: DesignRequestFormData): Promise<{ data: Submission | null; error: Error | null }> {
  if (!isSupabaseConfigured()) return configError();
  const row: SubmissionInsert = {
    form_type: 'design_request',
    name: data.name,
    email: data.email,
    phone: data.phone || null,
    message: data.message || null,
    budget: data.budget || null,
    payload: data.payload ?? null,
  };
  const { data: out, error } = await getSupabase().from('submissions').insert(row).select().single();
  if (!error && out) sendAdminNotificationForSubmission(out as Submission);
  return { data: out as Submission | null, error: error ? new Error(error.message) : null };
}

export async function insertQuote(data: QuoteFloorPlanFormData): Promise<{ data: Submission | null; error: Error | null }> {
  if (!isSupabaseConfigured()) return configError();
  const row: SubmissionInsert = {
    form_type: 'quote',
    name: data.name,
    email: data.email,
    phone: data.phone || null,
    message: data.message || null,
    source_slug: data.source_slug ?? null,
    context: data.context ?? null,
  };
  const { data: out, error } = await getSupabase().from('submissions').insert(row).select().single();
  if (!error && out) sendAdminNotificationForSubmission(out as Submission);
  return { data: out as Submission | null, error: error ? new Error(error.message) : null };
}

export async function insertFloorPlan(data: QuoteFloorPlanFormData): Promise<{ data: Submission | null; error: Error | null }> {
  if (!isSupabaseConfigured()) return configError();
  const row: SubmissionInsert = {
    form_type: 'floor_plan',
    name: data.name,
    email: data.email,
    phone: data.phone || null,
    message: data.message || null,
    source_slug: data.source_slug ?? null,
    context: data.context ?? null,
  };
  const { data: out, error } = await getSupabase().from('submissions').insert(row).select().single();
  if (!error && out) sendAdminNotificationForSubmission(out as Submission);
  return { data: out as Submission | null, error: error ? new Error(error.message) : null };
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
}

// A customer review. It is only SENT to the team here (Admin inbox + notification email);
// nothing is published automatically. A review appears on the site only after someone has
// checked it and added it to src/data/reviews.ts.
//
// Stored as a contact submission marked "Customer review" (the table only accepts the four
// existing form types). Everything needed to check and publish it is written into the
// message itself, so it reads in full in both the inbox and the email.
export async function insertReview(data: ReviewFormData): Promise<{ data: Submission | null; error: Error | null }> {
  if (!isSupabaseConfigured()) return configError();
  const firstName = data.name.trim().split(/\s+/)[0] || 'Власник будинку';
  const who = data.showAs === 'first_name' ? firstName : 'Власник будинку';
  const attribution = data.area ? `${who}, ${data.area}` : who;
  const message = [
    `ВІДГУК КЛІЄНТА (не з’явиться на сайті, доки ви його не додасте)`,
    `Оцінка: ${data.rating} з 5`,
    `Будинок: ${data.house || 'не вказано'}`,
    `Підпис: ${attribution}`,
    `Згода на публікацію: так`,
    '',
    data.text,
  ].join('\n');

  const row: SubmissionInsert = {
    form_type: 'contact',
    name: data.name,
    email: data.email,
    message,
    project_type: 'Відгук клієнта',
    context: 'review',
    payload: {
      rating: data.rating,
      house: data.house || null,
      area: data.area || null,
      show_as: data.showAs,
      attribution,
      consent_to_publish: true,
    },
  };
  const { data: out, error } = await getSupabase().from('submissions').insert(row).select().single();
  if (!error && out) sendAdminNotificationForSubmission(out as Submission);
  return { data: out as Submission | null, error: error ? new Error(error.message) : null };
}
