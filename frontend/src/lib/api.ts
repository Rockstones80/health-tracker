import axios from 'axios';
import type { Activity, AuthResponse } from './types';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/auth';
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post<AuthResponse>('/api/auth/register', data).then((r) => r.data),

  login: (data: { email: string; password: string }) =>
    api.post<AuthResponse>('/api/auth/login', data).then((r) => r.data),
};

export const activitiesApi = {
  list: (params?: { type?: string; startDate?: string; endDate?: string; days?: number }) =>
    api.get<Activity[]>('/api/activities', { params }).then((r) => r.data),

  create: (data: {
    date?: string;
    type: string;
    value: number;
    unit: string;
    notes?: string;
  }) => api.post<Activity>('/api/activities', data).then((r) => r.data),

  delete: (id: string) =>
    api.delete<{ message: string }>(`/api/activities/${id}`).then((r) => r.data),
};

export default api;
