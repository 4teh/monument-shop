import type { User, UserInput } from '@/types/models';
import { apiClient } from './client';

export const getCurrentUser = async () => (await apiClient.get<User>('/auth/profile')).data;
export const getUsers = async () => (await apiClient.get<User[]>('/auth/users')).data;
export const createUser = async (user: UserInput) => (await apiClient.post<User>('/auth/users', user)).data;
export const setUserActive = async (id: string, isActive: boolean) => { await apiClient.patch(`/auth/users/${id}`, { isActive }); };
