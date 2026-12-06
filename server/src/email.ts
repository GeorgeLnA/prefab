// Notification emails for website forms and phone calls.
//
// Sent from the business Gmail account over Gmail's SMTP submission port (587, STARTTLS) with an
// app password. Never port 25: Hetzner blocks it on new servers, and mail sent straight from a
// cloud server's address tends to land in spam.

import nodemailer from 'nodemailer';
import { env } from './env.ts';
import { formatUk } from './time.ts';

export interface Mail {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

type Sender = (mail: Mail) => Promise<void>;
let override: Sender | null = null;
let transport: ReturnType<typeof nodemailer.createTransport> | null = null;

/** Tests and the local preview capture mail instead of sending it. */
export function setMailSender(sender: Sender | null): void {
  override = sender;
}

export function emailConfigured(): boolean {
  return Boolean(env('GMAIL_USER') && env('GMAIL_APP_PASSWORD') && env('NOTIFY_EMAIL'));
}

export async function sendMail(mail: Mail): Promise<void> {
  if (override) return override(mail);
  if (!emailConfigured()) {
    throw new Error('Email is not set up: add GMAIL_USER, GMAIL_APP_PASSWORD and NOTIFY_EMAIL to the server settings');
  }
  transport ??= nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    requireTLS: true,
    // Google shows app passwords in groups of four with spaces; the spaces are not part of it.
    auth: { user: env('GMAIL_USER'), pass: env('GMAIL_APP_PASSWORD').replace(/\s+/g, '') },
  });
  await transport.sendMail({
    from: { name: 'Prefab Homes website', address: env('GMAIL_USER') },
    to: mail.to,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    replyTo: mail.replyTo,
  });
}

// --- template -------------------------------------------------------------------------------

export const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** Text for display, or '' for nothing worth showing. */
export function show(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value).trim();
}

export interface EmailContent {
  /** Small label above the title, e.g. "New submission". */
  eyebrow: string;
  title: string;
  /** Who it is from: label and value pairs. Empty values show as a dash. */
  contact: Array<[string, unknown]>;
  messageLabel: string;
  message: string;
  /** Further sections; rows with empty values are left out, and empty sections too. */
  sections: Array<{ title: string; rows: Array<[string, unknown]> }>;
  footer: string;
}

const AMBER = '#ffbf00';
const INK = '#1a1a18';

/** One look for every notification, matching the old EmailJS admin template. */
export function renderEmail(c: EmailContent): { html: string; text: string } {
  const link = (env('PUBLIC_URL') || '').replace(/\/$/, '');
  const adminLink = link ? `${link}/admin` : '';
  const sections = c.sections
    .map((s) => ({ title: s.title, rows: s.rows.filter(([, v]) => show(v)) }))
    .filter((s) => s.rows.length > 0);

  const contactRows = c.contact
    .map(
      ([label, value]) =>
        `<tr><td style="padding:4px 0;color:#6b6a66;font-size:14px;"><strong style="color:#3f3e3a;">${escapeHtml(label)}</strong>&nbsp; ${escapeHtml(show(value) || '—')}</td></tr>`
    )
    .join('');

  const sectionHtml = sections
    .map(
      (s) => `
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom:24px;">
              <tr><td style="padding:0 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:0.05em;color:#7a5600;font-weight:600;">${escapeHtml(s.title)}</td></tr>
              <tr><td>
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#fafafa;border-radius:8px;">
                  ${s.rows
                    .map(
                      ([label, value], i) =>
                        `<tr><td style="padding:12px 16px;${i < s.rows.length - 1 ? 'border-bottom:1px solid #e6e6e5;' : ''}"><strong style="color:#3f3e3a;">${escapeHtml(label)}</strong><br/><span style="color:#565551;white-space:pre-wrap;">${escapeHtml(show(value))}</span></td></tr>`
                    )
                    .join('')}
                </table>
              </td></tr>
            </table>`
    )
    .join('');

  const html = `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:${INK};">
  <tr><td style="padding:0;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
      <tr><td style="background-color:${AMBER};padding:20px 24px;"><span style="font-size:22px;font-weight:600;color:#000000;letter-spacing:-0.02em;">Prefab Homes</span></td></tr>
    </table>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;margin:0 auto;">
      <tr><td style="padding:32px 24px 40px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom:24px;">
          <tr><td style="border-bottom:2px solid ${AMBER};padding-bottom:12px;">
            <span style="font-size:12px;text-transform:uppercase;letter-spacing:0.05em;color:#6b6a66;">${escapeHtml(c.eyebrow)}</span>
            <h1 style="margin:4px 0 0;font-size:24px;font-weight:300;color:${INK};">${escapeHtml(c.title)}</h1>
          </td></tr>
        </table>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom:24px;">
          <tr><td style="padding:16px;background-color:#fafafa;border-radius:8px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">${contactRows}</table>
          </td></tr>
        </table>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom:24px;">
          <tr><td style="padding:0 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:0.05em;color:#7a5600;font-weight:600;">${escapeHtml(c.messageLabel)}</td></tr>
          <tr><td style="padding:16px;background-color:#fafafa;border-left:4px solid ${AMBER};border-radius:0 8px 8px 0;color:#3f3e3a;white-space:pre-wrap;">${escapeHtml(c.message || '—')}</td></tr>
        </table>
        ${sectionHtml}
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-top:16px;padding-top:24px;border-top:1px solid #e6e6e5;">
          <tr><td style="font-size:12px;color:#a3a29f;">${escapeHtml(c.footer)}${adminLink ? ` · <a href="${escapeHtml(adminLink)}" style="color:#7a5600;">Open the admin panel</a>` : ''}</td></tr>
        </table>
      </td></tr>
    </table>
  </td></tr>
</table>`;

  const text = [
    `${c.eyebrow}: ${c.title}`,
    '',
    ...c.contact.map(([label, value]) => `${label}: ${show(value) || '—'}`),
    '',
    `${c.messageLabel}:`,
    c.message || '—',
    ...sections.flatMap((s) => ['', `${s.title}:`, ...s.rows.map(([label, value]) => `${label}: ${show(value)}`)]),
    '',
    adminLink ? `Admin panel: ${adminLink}` : '',
  ]
    .join('\n')
    .trim();

  return { html, text };
}

export const submittedAt = (iso: string | null | undefined): string => formatUk(iso);
