import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = 'https://soc-backend-aedh.onrender.com/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

api.interceptors.response.use(
  response => response,
  error => {
    // Handle rate limiting (429)
    if (error.response?.status === 429) {
      console.warn('⚠️ Rate limit exceeded. Retrying in 2 seconds...');
      
      // Retry after delay
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(api(error.config));
        }, 2000);
      });
    }

    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(token => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch(err => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      return new Promise((resolve, reject) => {
        api.post('/auth/refresh-token')
          .then(({ data }) => {
            const { token } = data;
            localStorage.setItem('token', token);
            processQueue(null, token);
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(api(originalRequest));
          })
          .catch(err => {
            processQueue(err, null);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
            reject(err);
          })
          .finally(() => {
            isRefreshing = false;
          });
      });
    }

    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/update-profile', data),
  updatePassword: (data) => api.put('/auth/update-password', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password })
};

export const eventsApi = {
  getAll: (params) => api.get('/events', { params }),
  getById: (id) => api.get(`/events/${id}`),
  update: (id, data) => api.put(`/events/${id}`, data),
  acknowledge: (id) => api.patch(`/events/${id}/acknowledge`),
  verify: (id, isThreat = true) => api.patch(`/events/${id}/verify`, { isThreat }),
  getStats: () => api.get('/events/stats')
};

export const incidentsApi = {
  getAll: (params) => api.get('/incidents', { params }),
  getById: (id) => api.get(`/incidents/${id}`),
  create: (data) => api.post('/incidents', data),
  update: (id, data) => api.put(`/incidents/${id}`, data),
  delete: (id) => api.delete(`/incidents/${id}`),
  getStats: () => api.get('/incidents/stats')
};

export const metricsApi = {
  getAll: () => api.get('/metrics'),
  getDashboard: () => api.get('/metrics/dashboard')
};

export const playbooksApi = {
  getAll: (params) => api.get('/playbooks', { params }),
  getById: (id) => api.get(`/playbooks/${id}`),
  getContent: (id) => api.get(`/playbooks/${id}/content`),
  download: (id) => api.get(`/playbooks/${id}/download`, { responseType: 'blob' }),
  create: (data) => api.post('/playbooks', data),
  update: (id, data) => api.put(`/playbooks/${id}`, data),
  delete: (id) => api.delete(`/playbooks/${id}`)
};

export const alertsApi = {
  getLatest: () => api.get('/alerts/latest'),
  refreshAlert: (id) => api.post('/alerts/refresh', { id }),
  getStatus: () => api.get('/alerts/status')
};

export const integrationsApi = {
  getSplunkStatus: () => api.get('/integrations/splunk/status'),
  testSplunkConnection: (config) => api.post('/integrations/splunk/test', config)
};

export default api;
