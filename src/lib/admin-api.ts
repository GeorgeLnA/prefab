// Browser client for the admin routes of the site's API (/api/admin).
//
// The admin signs in with a password that is checked on the server, gets a short-lived session
// token back, and every request below carries that token. Nothing in the browser can read form
// submissions or calls without it.

import { API_BASE } from './api';
import type { Submission, SubmissionUpdate } from '../types/submissions';
import type {
  CallDetail,
  CallSummary,
  CallUpdate,
  VoiceEvent,
  VoiceSettings,
  VoiceSettingsUpdate,
  VoiceStatus,
} from '../types/calls';

const TOKEN_KEY = 'prefab_admin_token';
const ADMIN = `${API_BASE}/admin`;

// --- session token --------------------------------------------------------------------------

type StoredToken = { token: string; expiresAt: number };

export function getAdminToken(): string | null {
  try {
    const raw = sessionStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw) as StoredToken;
    if (!stored.token || stored.expiresAt <= Date.now()) {
      sessionStorage.removeItem(TOKEN_KEY);
      return null;
    }
    return stored.token;
  } catch {
    return null;
  }
}

function storeAdminToken(token: string, expiresAt: number): void {
  try {
    sessionStorage.setItem(TOKEN_KEY, JSON.stringify({ token, expiresAt } satisfies StoredToken));
  } catch {
    // ignore: the session simply will not survive a reload
  }
}

export function clearAdminToken(): void {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

// --- requests -------------------------------------------------------------------------------

export class AdminApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function headers(json: boolean): HeadersInit {
  const token = getAdminToken();
  if (!token) throw new AdminApiError(401, 'Your session has ended. Log in again.');
  return { 'x-admin-token': token, ...(json ? { 'Content-Type': 'application/json' } : {}) };
}

async function request<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`${ADMIN}${path}`, {
    method: init.method ?? 'GET',
    headers: headers(init.body !== undefined),
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
  if (res.status === 401) clearAdminToken();
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = (await res.json()) as { error?: string };
      if (data.error) message = data.error;
    } catch {
      // keep the generic message
    }
    throw new AdminApiError(res.status, message);
  }
  return (await res.json()) as T;
}

export type LoginResult = { ok: true } | { ok: false; message: string };

/** Check the admin password on the server and keep the session token if it is right. */
export async function adminLogin(password: string): Promise<LoginResult> {
  try {
    const res = await fetch(`${ADMIN}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = (await res.json().catch(() => ({}))) as { token?: string; expires_at?: number; error?: string };
    if (res.ok && data.token && data.expires_at) {
      storeAdminToken(data.token, data.expires_at);
      return { ok: true };
    }
    if (res.status === 401) return { ok: false, message: 'Invalid password' };
    return { ok: false, message: data.error ?? `The server answered ${res.status}.` };
  } catch {
    return { ok: false, message: 'The server could not be reached. Check your connection and try again.' };
  }
}

export const adminApi = {
  // Website form submissions
  listSubmissions: () => request<{ submissions: Submission[] }>('/submissions'),
  updateSubmission: (id: string, updates: SubmissionUpdate) =>
    request<{ submission: Submission }>(`/submissions/${id}`, { method: 'PATCH', body: updates }),
  deleteSubmission: (id: string) => request<{ ok: true }>(`/submissions/${id}`, { method: 'DELETE' }),
  resendSubmissionEmail: (id: string) => request<{ ok: true }>(`/submissions/${id}/email`, { method: 'POST' }),

  // Phone calls
  listCalls: (days: number) => request<{ calls: CallSummary[] }>(`/calls?days=${days}`),
  getCall: (id: string) => request<{ call: CallDetail }>(`/calls/${id}`),
  updateCall: (id: string, updates: CallUpdate) => request<{ call: CallDetail }>(`/calls/${id}`, { method: 'PATCH', body: updates }),
  /** Removes the call here and, when `everywhere` is set, the recording and transcript held by ElevenLabs. */
  deleteCall: (id: string, everywhere: boolean) =>
    request<{ ok: true; remote: string }>(`/calls/${id}${everywhere ? '?everywhere=1' : ''}`, { method: 'DELETE' }),
  resendEmail: (id: string) => request<{ ok: true }>(`/calls/${id}/email`, { method: 'POST' }),

  // Phone assistant
  getSettings: () => request<{ settings: VoiceSettings }>('/settings'),
  saveSettings: (updates: VoiceSettingsUpdate) => request<{ settings: VoiceSettings }>('/settings', { method: 'PUT', body: updates }),
  getStatus: () => request<VoiceStatus>('/status'),
  listEvents: () => request<{ events: VoiceEvent[] }>('/events'),

  /** The recording, fetched with the session token and handed back as a playable object URL. */
  async getRecordingUrl(id: string): Promise<string> {
    const res = await fetch(`${ADMIN}/calls/${id}/audio`, { headers: headers(false) });
    if (res.status === 401) clearAdminToken();
    if (!res.ok) throw new AdminApiError(res.status, 'The recording could not be loaded.');
    return URL.createObjectURL(await res.blob());
  },
};
