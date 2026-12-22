import type { Material, MaterialInput } from '@/types/models';
import { apiClient } from './client';

export const getMaterials = async () => (await apiClient.get<Material[]>('/materials')).data;
export const createMaterial = async (material: MaterialInput) => (await apiClient.post<Material>('/materials', material)).data;
export const updateMaterial = async (id: string, material: MaterialInput) => (await apiClient.put<Material>(`/materials/${id}`, material)).data;
export const deleteMaterial = async (id: string) => { await apiClient.delete(`/materials/${id}`); };
