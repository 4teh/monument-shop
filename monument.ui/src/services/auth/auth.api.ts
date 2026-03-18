// src/services/auth/auth.api.ts
import { apiClient } from '@/services/api/api.client';
import type { LoginCredentials, AuthResponse } from '@/types/auth';

export const loginAsync = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  const data = await apiClient.post<any, AuthResponse>('/auth/login', credentials);
  localStorage.setItem('auth_token', data.token);
  return data;
};

export const logout = () => {
  localStorage.removeItem('auth_token');
  window.location.href = '/login';
};