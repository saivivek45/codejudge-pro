import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'codejudge_admin_token';
const USER_KEY = 'codejudge_admin_user';

export const storage = {
  getToken: () => localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY),
  getUser: () => {
    const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  setAuth: ({ token, user }, remember = true) => {
    const target = remember ? localStorage : sessionStorage;
    target.setItem(TOKEN_KEY, token);
    target.setItem(USER_KEY, JSON.stringify(user));
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  },
};

export const parseApiError = (error, fallback = 'Request failed') => {
  const status = error?.response?.status;
  const data = error?.response?.data;
  const message = data?.error || data?.message || error?.message || fallback;

  if (status === 401) return { status, type: 'unauthorized', message: 'Session expired. Please login again.' };
  if (status === 403) return { status, type: 'forbidden', message };
  if (status === 429 || /too many/i.test(message)) return { status, type: 'rate_limit', message };
  if (status >= 500) return { status, type: 'server_error', message: data?.message || 'Internal server error' };
  return { status, type: 'request_error', message };
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = storage.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 || error?.response?.status === 403) {
      storage.clear();
      if (window.location.pathname !== '/login') window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

export const adminApi = {
  login: (credentials) => api.post('/admin/login', credentials),
  dashboard: () => api.get('/admin/dashboard'),
  analytics: () => api.get('/admin/analytics'),
  settings: () => api.get('/admin/settings'),
  problems: {
    list: () => api.get('/admin/problems'),
    create: (payload) => api.post('/admin/problems', payload),
    update: (id, payload) => api.put(`/admin/problems/${id}`, payload),
    remove: (id) => api.delete(`/admin/problems/${id}`),
  },
  users: {
    list: (params) => api.get('/admin/users', { params }),
    ban: (id, banned) => api.patch(`/admin/users/${id}/ban`, { banned }),
    role: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
    remove: (id) => api.delete(`/admin/users/${id}`),
  },
  submissions: {
    list: (params) => api.get('/admin/submissions', { params }),
  },
};

export default api;
