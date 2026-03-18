// src/services/api/materials.api.ts
import { apiClient } from './api.client';
import type { Material } from '@/types/models';

const ENDPOINT = '/materials';

// 🔥 1. Канал для синхронізації матеріалів між вкладками
const materialsChannel = new BroadcastChannel('materials_sync_channel');

// 🔥 2. Кеш у пам'яті для миттєвої реакції UI
let cachedMaterials: Material[] | null = null;

materialsChannel.onmessage = (event) => {
  cachedMaterials = event.data;
  window.dispatchEvent(new Event('materialsUpdated'));
};

// ✅ Функція для отримання кешу (потрібна для хуків)
export const getMaterialsCached = (): Material[] | null => cachedMaterials;

// GET: Отримати всі матеріали з сервера
export const getMaterialsAsync = async (): Promise<Material[]> => {
  // Просто робимо запит до API
  const data = await apiClient.get<any, Material[]>(ENDPOINT);
  
  // Оновлюємо локальну змінну кешу
  cachedMaterials = data;

  // ❌ ВИДАЛЕНО: materialsChannel.postMessage(cachedMaterials);
  // Запит GET не є подією зміни даних, тому не має ініціювати синхронізацію.
  
  return data;
};

// POST: Додати новий матеріал
export const addMaterialAsync = async (material: Omit<Material, 'id'>): Promise<Material> => {
  const newMaterial = await apiClient.post<any, Material>(ENDPOINT, material);
  
  // ✅ ТУТ подія потрібна, бо дані дійсно змінилися в базі
  if (cachedMaterials) {
    cachedMaterials = [...cachedMaterials, newMaterial];
    window.dispatchEvent(new Event('materialsUpdated'));
    materialsChannel.postMessage(cachedMaterials);
  }
  
  return newMaterial;
};

// PUT: Оновити існуючий матеріал
export const updateMaterialAsync = async (id: string, updates: Partial<Material>): Promise<void> => {
  await apiClient.put(`${ENDPOINT}/${id}`, updates);
  
  // ✅ Подія для синхронізації оновлення
  if (cachedMaterials) {
    cachedMaterials = cachedMaterials.map(m => m.id === id ? { ...m, ...updates } : m);
    window.dispatchEvent(new Event('materialsUpdated'));
    materialsChannel.postMessage(cachedMaterials);
  }
};

// DELETE: Видалити матеріал
export const deleteMaterialAsync = async (id: string): Promise<void> => {
  await apiClient.delete(`${ENDPOINT}/${id}`);
  
  // ✅ Подія для видалення з усіх вкладок
  if (cachedMaterials) {
    cachedMaterials = cachedMaterials.filter(m => m.id !== id);
    window.dispatchEvent(new Event('materialsUpdated'));
    materialsChannel.postMessage(cachedMaterials);
  }
};