import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { AdminLogin } from '../components/admin/AdminLogin';
import { SubmissionsList } from '../components/admin/SubmissionsList';
import { CallsPanel } from '../components/admin/calls/CallsPanel';
import { AssistantPanel } from '../components/admin/calls/AssistantPanel';
import { cn } from '../lib/utils';

type Tab = 'submissions' | 'calls' | 'assistant';
const TABS: Array<[Tab, string]> = [
  ['submissions', 'Submissions'],
  ['calls', 'Calls'],
  ['assistant', 'Phone assistant'],
];

export default function AdminPage() {
  const navigate = useNavigate();
  const { authenticated, checked, logout } = useAdminAuth();
  const [tab, setTab] = useState<Tab>('submissions');

  // A session lasts 12 hours. When it runs out mid-use, send the admin back to the login form.
  const onSessionEnded = useCallback(() => logout(), [logout]);

  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading…</p>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gray-50 pt-24 pb-12 px-4 sm:px-5">
        <div className="w-full">
          <AdminLogin />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 sm:pt-28 pb-12">
      <div className="site-container">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h1 className="text-xl sm:text-2xl font-heading font-light text-gray-900">Admin</h1>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className={cn(
              'self-start sm:self-auto px-4 py-2 border border-gray-300 rounded-lg',
              'text-sm text-gray-700 hover:bg-gray-100 touch-manipulation'
            )}
          >
            Log out
          </button>
        </header>

        <div className="mb-4 flex gap-1 overflow-x-auto border-b border-gray-200" role="tablist" aria-label="Admin sections">
          {TABS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              id={`admin-tab-${key}`}
              aria-selected={tab === key}
              aria-controls="admin-panel"
              onClick={() => setTab(key)}
              className={cn(
                '-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm touch-manipulation',
                tab === key
                  ? 'border-gray-900 font-semibold text-gray-900'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <main
          id="admin-panel"
          role="tabpanel"
          aria-labelledby={`admin-tab-${tab}`}
          className="bg-white rounded-lg border border-gray-200 shadow-sm"
        >
          {tab === 'submissions' && <SubmissionsList onSessionEnded={onSessionEnded} />}
          {tab === 'calls' && <CallsPanel onSessionEnded={onSessionEnded} />}
          {tab === 'assistant' && <AssistantPanel onSessionEnded={onSessionEnded} />}
        </main>
      </div>
    </div>
  );
}
