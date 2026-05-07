import axios from 'axios';

export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';

const getStoredToken = () => localStorage.getItem('token') || sessionStorage.getItem('token');

export const clearStoredAuth = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('user');
};

export const parseApiError = (error, fallbackMessage = 'Something went wrong') => {
  const status = error?.response?.status;
  const data = error?.response?.data;
  const message = data?.error || data?.message || error?.message || fallbackMessage;

  if (status === 401) {
    return {
      status,
      type: 'unauthorized',
      message: message || 'Your session expired. Please log in again.',
    };
  }

  if (status === 429 || /too many/i.test(message)) {
    return {
      status,
      type: 'rate_limit',
      message: data?.error || 'Too many submissions. Please slow down!',
    };
  }

  if (/code execution failed|compilation|runtime/i.test(message)) {
    return {
      status,
      type: 'execution_error',
      message,
      detail: data?.error,
    };
  }

  if (status >= 500) {
    return {
      status,
      type: 'server_error',
      message: data?.message || 'Internal server error',
      detail: data?.error,
    };
  }

  return {
    status,
    type: 'request_error',
    message,
    detail: data?.error,
  };
};

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      clearStoredAuth();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth Services
export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (name, email, password) => api.post('/auth/register', { name, email, password }),
};

// Problem Services
export const problemService = {
  getProblems: (search = '', difficulty = '') => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (difficulty) params.append('difficulty', difficulty);
    return api.get(`/problems/problems?${params}`);
  },
  getProblem: (id) => api.get(`/problems/problems/${id}`),
};


// Admin Services
export const adminService = {
  createProblem: (problemData) => api.post('/admin/problems', problemData),
  updateProblem: (id, problemData) => api.put(`/admin/problems/${id}`, problemData),
  deleteProblem: (id) => api.delete(`/admin/problems/${id}`),
  getProblems: () => api.get('/admin/problems'),
};

// Submission Services
export const submissionService = {
  submitCode: (problemId, code, language) => 
    api.post('/code/submit', { problemId, code, language }),
  getSubmissions: () => api.get('/code/submissions'),
};

// Leaderboard Services
export const leaderboardService = {
  getLeaderboard: () => api.get('/leaderboard'),
};

export default api;
