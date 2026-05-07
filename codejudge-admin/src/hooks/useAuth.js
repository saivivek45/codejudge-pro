import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { adminApi, parseApiError, storage } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(storage.getToken());
  const [user, setUser] = useState(storage.getUser());
  const [loading, setLoading] = useState(false);

  const login = useCallback(async ({ email, password, remember }) => {
    try {
      setLoading(true);
      const response = await adminApi.login({ email, password });
      const { token: nextToken, user: nextUser } = response.data;

      if (nextUser?.role !== 'admin') {
        return { success: false, error: { message: 'This account does not have admin access.' } };
      }

      storage.setAuth({ token: nextToken, user: nextUser }, remember);
      setToken(nextToken);
      setUser(nextUser);
      return { success: true };
    } catch (error) {
      return { success: false, error: parseApiError(error, 'Admin login failed') };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    storage.clear();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(token && user?.role === 'admin'),
      login,
      logout,
    }),
    [loading, login, logout, token, user]
  );

  return React.createElement(AuthContext.Provider, { value }, children);
};

export const useAuth = () => {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
};
