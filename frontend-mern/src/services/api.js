import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// Use environment variable if available, otherwise default to Render (Cloud)
const API_URL = import.meta.env.VITE_API_URL || 'https://soc-backend-aedh.onrender.com/api';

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
    
    // Skip refresh token logic for auth routes (like login, register, forgot-password)
    const isAuthRoute = originalRequest.url.includes('/auth/login') || 
                        originalRequest.url.includes('/auth/register') || 
                        originalRequest.url.includes('/auth/forgot-password') ||
                        originalRequest.url.includes('/auth/reset-password');

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthRoute) {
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
            
            // Redirect to login only if we're not already on a page that handles login
            if (!window.location.pathname.includes('/login')) {
              window.location.href = '/login';
            }
            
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
  logoutWithToken: (token) => api.post('/auth/logout', {}, { headers: { Authorization: `Bearer ${token}` } }),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/update-profile', data),
  updatePassword: (data) => api.put('/auth/update-password', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
  deleteAccount: () => api.delete('/auth/deleteMe')
};

export const eventsApi = {
  getAll: (params) => api.get('/events', { params }),
  getById: (id) => api.get(`/events/${id}`),
  update: (id, data) => api.put(`/events/${id}`, data),
  acknowledge: (id) => api.patch(`/events/${id}/acknowledge`),
  verify: (id, isThreat = true) => api.patch(`/events/${id}/verify`, { isThreat }),
  getStats: () => api.get('/events/stats'),
  getAIInsights: (id) => api.get(`/events/${id}/ai-insights`),
  search: (data) => api.post('/events/search', data)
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
  getDashboard: () => api.get('/metrics/dashboard'),
  getCompliance: () => api.get('/metrics/compliance'),
  getAIInsights: () => api.get('/metrics/ai-insights')
};

export const playbooksApi = {
  getAll: (params) => api.get('/playbooks', { params }),
  getByCategory: (category) => api.get('/playbooks', { params: { category } }),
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
  testSplunkConnection: (config) => api.post('/integrations/splunk/test', config),
  getIntegrations: () => api.get('/webhooks/integrations'),
  registerIntegration: (data) => api.post('/webhooks/register', data),
  deleteIntegration: (id) => api.delete(`/webhooks/integrations/${id}`)
};

export const mitigationApi = {
  blockIP: (data) => api.post('/mitigation/block', data),
  unblockIP: (data) => api.post('/mitigation/unblock', data)
};

export const huntingApi = {
  getFindings: () => api.get('/hunting/findings'),
  triggerHunt: () => api.post('/hunting/trigger'),
  updateStatus: (id, status) => api.patch(`/hunting/findings/${id}`, { status })
};

export default api;
