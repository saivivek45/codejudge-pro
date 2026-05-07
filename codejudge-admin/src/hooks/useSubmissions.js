import { useCallback, useEffect, useMemo, useState } from 'react';
import { adminApi, parseApiError } from '../services/api';

export const useSubmissions = (filters = {}) => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminApi.submissions.list(filters);
      setSubmissions(response.data.submissions || []);
    } catch (err) {
      setError(parseApiError(err, 'Unable to load submissions'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return useMemo(() => ({ submissions, loading, error, refresh }), [error, loading, refresh, submissions]);
};
