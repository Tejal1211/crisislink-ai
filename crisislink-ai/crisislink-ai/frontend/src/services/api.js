import axios from 'axios';
import { auth } from '../config/firebase';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
});

// Attach Firebase ID token to every request
api.interceptors.request.use(async (config) => {
  try {
    const user = auth.currentUser;
    if (user) {
      const token = await user.getIdToken();
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (err) {
    console.error('Token error:', err);
  }
  return config;
});

// Response error handler
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const message =
      error.response?.data?.error ||
      error.message ||
      'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

// ── Auth ──────────────────────────────────────────────
export const registerUser = (data) => api.post('/api/auth/register', data);
export const loginUser = () => api.post('/api/auth/login');
export const getProfile = () => api.get('/api/auth/profile');

// ── Emergency ─────────────────────────────────────────
export const createEmergency = (formData) =>
  api.post('/api/emergency/create', formData);
export const getAllEmergencies = (params) =>
  api.get('/api/emergency/all', { params });
export const getMyEmergencies = () => api.get('/api/emergency/my');
export const getEmergencyById = (id) => api.get(`/api/emergency/${id}`);
export const assignResponder = (id, data) =>
  api.patch(`/api/emergency/assign/${id}`, data);
export const resolveEmergency = (id, data) =>
  api.patch(`/api/emergency/resolve/${id}`, data);

// ── AI ────────────────────────────────────────────────
export const analyzeEmergency = (data) => api.post('/api/ai/analyze', data);
export const getEmergencyAdvice = (data) => api.post('/api/ai/advice', data);
export const translateText = (data) => api.post('/api/ai/translate', data);
export const generateAdminSummary = (data) => api.post('/api/ai/summary', data);

// ── Analytics ─────────────────────────────────────────
export const getAnalytics = () => api.get('/api/analytics');
export const getResponders = () => api.get('/api/analytics/responders');
export const updateResponderLocation = (data) =>
  api.post('/api/analytics/responder/location', data);

export default api;
