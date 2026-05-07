import { useCallback, useEffect, useMemo, useState } from 'react';
import { adminApi, parseApiError } from '../services/api';

export const useProblems = () => {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminApi.problems.list();
      setProblems(response.data.problems || []);
    } catch (err) {
      setError(parseApiError(err, 'Unable to load problems'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return useMemo(() => ({ problems, loading, error, refresh, setProblems }), [error, loading, problems, refresh]);
};
