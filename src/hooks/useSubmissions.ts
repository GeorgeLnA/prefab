import { useState, useEffect, useCallback } from 'react';
import { adminApi, AdminApiError } from '../lib/admin-api';
import type { Submission, SubmissionUpdate } from '../types/submissions';

/** Website form submissions, read and edited through the admin API. */
export function useSubmissions(onSessionEnded: () => void) {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSubmissions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { submissions: rows } = await adminApi.listSubmissions();
      setSubmissions(rows);
    } catch (e) {
      if (e instanceof AdminApiError && e.status === 401) return onSessionEnded();
      setError(e instanceof Error ? e.message : 'Submissions could not be loaded.');
      setSubmissions([]);
    } finally {
      setLoading(false);
    }
  }, [onSessionEnded]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const update = useCallback(async (id: string, updates: SubmissionUpdate) => {
    const { submission } = await adminApi.updateSubmission(id, updates);
    return submission;
  }, []);

  const remove = useCallback(async (id: string) => {
    await adminApi.deleteSubmission(id);
  }, []);

  return {
    submissions,
    loading,
    error,
    refetch: fetchSubmissions,
    update,
    remove,
  };
}
