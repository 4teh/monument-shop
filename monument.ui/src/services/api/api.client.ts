import axios from 'axios';
import { API_CONFIG, APP_CONFIG } from '@/config';

/**
 * Shared HTTP client with automatic auth token injection and error handling.
 * - Injects Bearer token from localStorage for authenticated requests
 * - Redirects to login on 401 (Unauthorized) response
 * - Strips response envelope (returns response.data directly)
 */
export const apiClient = axios.create({
  baseURL: API_CONFIG.API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: API_CONFIG.TIMEOUT,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(APP_CONFIG.AUTH_TOKEN_KEY);
  
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  return config;
}, (error) => {
  return Promise.reject(error);
});

apiClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(APP_CONFIG.AUTH_TOKEN_KEY);
      
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);