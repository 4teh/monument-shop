import { saveToken } from '@/services/session';
import { apiClient } from './client';

export const login = async (username: string, password: string) => {
  const { data } = await apiClient.post<{ token: string }>('/auth/login', { username, password });
  saveToken(data.token);
};

export const changePassword = async (currentPassword: string, newPassword: string) => {
  await apiClient.post('/auth/change-password', { currentPassword, newPassword });
};
