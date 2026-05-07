import { useCallback, useEffect, useMemo, useState } from 'react';
import { adminApi, parseApiError } from '../services/api';

export const useUsers = (filters = {}) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminApi.users.list(filters);
      setUsers(response.data.users || []);
    } catch (err) {
      setError(parseApiError(err, 'Unable to load users'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return useMemo(() => ({ users, loading, error, refresh, setUsers }), [error, loading, refresh, users]);
};
