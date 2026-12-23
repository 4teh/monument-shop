import axios, { isAxiosError } from 'axios';
import { API_BASE_URL } from '@/config';
import { getCustomerSession } from '@/services/customerSession';
import { getToken, logout } from '@/services/session';

const options = {
  baseURL: `${API_BASE_URL}/api`,
  timeout: 10_000,
  // The API reads a list as ids=1&ids=2.
  paramsSerializer: { indexes: null },
};

export const apiClient = axios.create(options);

/** For the account: the same person can be signed in as staff and as a customer. */
export const customerClient = axios.create(options);

customerClient.interceptors.request.use(config => {
  const session = getCustomerSession();
  if (session) config.headers.Authorization = `Bearer ${session.token}`;
  return config;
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
