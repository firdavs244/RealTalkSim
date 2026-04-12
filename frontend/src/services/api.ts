import axios, { AxiosError } from 'axios';
import type { ApiError } from '@/types/api';
import { API_BASE } from '@/constants/api';
import { getStoredToken, removeStoredToken } from '@/utils/storage';

export const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    if (error.response?.status === 401) {
      removeStoredToken();
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/register') {
        window.location.href = '/login';
      }
    }

    const apiError: ApiError = error.response?.data ?? {
      error: true,
      error_code: 'NETWORK_ERROR',
      detail: error.message || 'Network error occurred',
      timestamp: new Date().toISOString(),
      path: error.config?.url ?? '',
    };

    return Promise.reject(apiError);
  },
);
