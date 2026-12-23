import { saveToken } from '@/services/session';
import { apiClient } from './client';

export const login = async (username: string, password: string) => {
  const { data } = await apiClient.post<{ token: string }>('/auth/login', { username, password });
  saveToken(data.token);
};

/** Ends all other sessions. This one continues with a new token. */
export const changePassword = async (currentPassword: string, newPassword: string) => {
  const { data } = await apiClient.post<{ token: string }>('/auth/change-password', { currentPassword, newPassword });
  saveToken(data.token);
};
