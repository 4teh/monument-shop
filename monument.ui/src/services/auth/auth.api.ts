// src/services/api/auth.api.ts
import { apiClient } from '@/services/api/api.client';
import type { LoginCredentials, AuthResponse } from '@/types/auth';

/**
 * Автентифікація користувача
 * POST /api/auth/login
 */
export const loginAsync = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  // Запит до ASP.NET контролера
  const data = await apiClient.post<any, AuthResponse>('/auth/login', credentials);
  
  // Зберігаємо токен для подальших запитів (apiClient підхопить його автоматично)
  if (data.token) {
    localStorage.setItem('auth_token', data.token);
  }
  
  return data;
};

/**
 * Вихід із системи
 */
export const logout = () => {
  localStorage.removeItem('auth_token');
  window.location.href = '/login';
};