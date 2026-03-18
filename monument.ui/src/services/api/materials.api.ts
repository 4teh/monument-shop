// src/services/api/materials.api.ts
import { mockApi } from './mockClient';
import type { Material } from '@/types/models';

const KEY = 'api_monument_materials';

// 🔥 Канал для синхронізації матеріалів між вкладками
const materialsChannel = new BroadcastChannel('materials_sync_channel');

// 🔥 Кеш у пам'яті
let cachedMaterials: Material[] | null = null;

materialsChannel.onmessage = (event) => {
  cachedMaterials = event.data;
  window.dispatchEvent(new Event('materialsUpdated'));
};

export const getMaterialsCached = (): Material[] | null => cachedMaterials;

export const getMaterialsAsync = async (): Promise<Material[]> => {
  if (cachedMaterials) return cachedMaterials;

  const data = await mockApi.get<Material[]>(KEY, []);
  cachedMaterials = data;
  return data;
};

export const saveMaterialsAsync = async (materials: Material[]): Promise<void> => {
  await mockApi.post(KEY, materials);
  
  cachedMaterials = materials;
  window.dispatchEvent(new Event('materialsUpdated'));
  materialsChannel.postMessage(materials);
};

export const addMaterialAsync = async (material: Omit<Material, 'id'>): Promise<void> => {
  const materials = await getMaterialsAsync();
  const newMaterial = { ...material, id: `mat-${Date.now()}` } as Material;
  await saveMaterialsAsync([...materials, newMaterial]);
};

export const updateMaterialAsync = async (id: string, updates: Partial<Material>): Promise<void> => {
  const materials = await getMaterialsAsync();
  await saveMaterialsAsync(materials.map(m => m.id === id ? { ...m, ...updates } : m));
};

export const deleteMaterialAsync = async (id: string): Promise<void> => {
  const materials = await getMaterialsAsync();
  await saveMaterialsAsync(materials.filter(m => m.id !== id));
};