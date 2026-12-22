import type { Category, CategoryInput } from '@/types/models';
import { apiClient } from './client';

export const getCategories = async () => (await apiClient.get<Category[]>('/categories')).data;
export const createCategory = async (category: CategoryInput) => (await apiClient.post<Category>('/categories', category)).data;
export const updateCategory = async (id: string, category: CategoryInput) => (await apiClient.put<Category>(`/categories/${id}`, category)).data;
export const deleteCategory = async (id: string) => { await apiClient.delete(`/categories/${id}`); };
