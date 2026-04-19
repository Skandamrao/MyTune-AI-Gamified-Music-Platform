import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

export const songService = {
  getAll: (skip = 0, limit = 20) => api.get(`/songs/?skip=${skip}&limit=${limit}`),
  search: (q) => api.get(`/songs/search?q=${q}`),
  like: (id) => api.post(`/songs/like/${id}`),
  rate: (data) => api.post('/songs/rate', data),
  getTrending: () => api.get('/songs/trending'),
  addToHistory: (id) => api.post(`/songs/history/${id}`),
};

export const recommendationService = {
  get: (mode = 'hybrid', n = 10) => api.get(`/recommendations/?mode=${mode}&n=${n}`),
  getMood: (mood, n = 10) => api.get(`/recommendations/mood/${mood}?n=${n}`),
  getSimilar: (id, n = 5) => api.get(`/recommendations/similar/${id}?n=${n}`),
};

export default api;
