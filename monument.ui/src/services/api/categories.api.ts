// src/services/api/categories.api.ts
import { apiClient } from './api.client';
import type { Category } from '@/types/models';

const ENDPOINT = '/categories';

// 🔥 Канал для синхронізації між вкладками
const categoriesChannel = new BroadcastChannel('categories_sync_channel');

// 🔥 Кеш у пам'яті
let cachedCategories: Category[] | null = null;

// Слухаємо оновлення з інших вкладок (коли там щось змінили)
categoriesChannel.onmessage = (event) => {
  cachedCategories = event.data;
  window.dispatchEvent(new Event('categoriesUpdated'));
};

// Функція для миттєвого доступу до кешу
export const getCategoriesCached = (): Category[] | null => cachedCategories;

// GET: Отримати всі категорії
export const getCategoriesAsync = async (): Promise<Category[]> => {
  // Звертаємося до ASP.NET: GET /api/categories
  const data = await apiClient.get<any, Category[]>(ENDPOINT);
  
  cachedCategories = data;
  
  // ❌ ВИДАЛЕНО: categoriesChannel.postMessage(cachedCategories);
  // Отримання даних не повинно спамити подіями оновлення.
  
  return data;
};

// POST: Додати нову категорію
export const addCategoryAsync = async (category: Omit<Category, 'id'>): Promise<Category> => {
  const newCategory = await apiClient.post<any, Category>(ENDPOINT, category);
  
  // ✅ Тут подія потрібна, бо ми фізично змінили базу
  if (cachedCategories) {
    cachedCategories = [...cachedCategories, newCategory];
    window.dispatchEvent(new Event('categoriesUpdated'));
    categoriesChannel.postMessage(cachedCategories);
  }
  
  return newCategory;
};

// PUT: Оновити категорію
export const updateCategoryAsync = async (id: string, updates: Partial<Category>): Promise<void> => {
  await apiClient.put(`${ENDPOINT}/${id}`, updates);
  
  // ✅ Подія для синхронізації змін
  if (cachedCategories) {
    cachedCategories = cachedCategories.map(c => c.id === id ? { ...c, ...updates } : c);
    window.dispatchEvent(new Event('categoriesUpdated'));
    categoriesChannel.postMessage(cachedCategories);
  }
};

// DELETE: Видалити категорію
export const deleteCategoryAsync = async (id: string): Promise<void> => {
  await apiClient.delete(`${ENDPOINT}/${id}`);
  
  // ✅ Подія для видалення з усіх вкладок
  if (cachedCategories) {
    cachedCategories = cachedCategories.filter(c => c.id !== id);
    window.dispatchEvent(new Event('categoriesUpdated'));
    categoriesChannel.postMessage(cachedCategories);
  }
};