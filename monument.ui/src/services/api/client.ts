import axios, { isAxiosError } from 'axios';
import { API_BASE_URL } from '@/config';
import { getToken, logout } from '@/services/session';

export const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 10_000,
  // The API reads a list as ids=1&ids=2.
  paramsSerializer: { indexes: null },
});

apiClient.interceptors.request.use(config => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(undefined, (error: unknown) => {
  const isExpiredSession = isAxiosError(error) && error.response?.status === 401 && getToken() !== null;
  if (isExpiredSession) logout();
  return Promise.reject(error);
});
