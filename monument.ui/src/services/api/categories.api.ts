// src/services/api/categories.api.ts
import { mockApi } from './mockClient';
import type { Category } from '@/types/models';

const KEY = 'api_monument_categories';

// 🔥 1. Канал для синхронізації між вкладками
const categoriesChannel = new BroadcastChannel('categories_sync_channel');

// 🔥 2. Кеш у пам'яті
let cachedCategories: Category[] | null = null;

categoriesChannel.onmessage = (event) => {
  cachedCategories = event.data;
  window.dispatchEvent(new Event('categoriesUpdated'));
};

export const getCategoriesCached = (): Category[] | null => cachedCategories;

export const getCategoriesAsync = async (): Promise<Category[]> => {
  // Миттєва віддача з кешу!
  if (cachedCategories) return cachedCategories;

  const data = await mockApi.get<Category[]>(KEY, []);
  
  // Якщо база порожня, створюємо системну категорію "Не обрано"
  if (data.length === 0) {
    const sysCat: Category = { id: 'uncategorized', name: '❓ Не обрано', icon: '', isVisible: true, isSystem: true };
    await mockApi.post(KEY, [sysCat]);
    cachedCategories = [sysCat];
    return [sysCat];
  }
  
  cachedCategories = data;
  return data;
};

export const saveCategoriesAsync = async (categories: Category[]): Promise<void> => {
  await mockApi.post(KEY, categories);
  
  cachedCategories = categories;
  window.dispatchEvent(new Event('categoriesUpdated'));
  categoriesChannel.postMessage(categories);
};

export const addCategoryAsync = async (category: Omit<Category, 'id'>): Promise<void> => {
  const categories = await getCategoriesAsync();
  const newCategory = { ...category, id: `cat-${Date.now()}` } as Category;
  await saveCategoriesAsync([...categories, newCategory]);
};

export const updateCategoryAsync = async (id: string, updates: Partial<Category>): Promise<void> => {
  const categories = await getCategoriesAsync();
  await saveCategoriesAsync(categories.map(c => c.id === id ? { ...c, ...updates } : c));
};

export const deleteCategoryAsync = async (id: string): Promise<void> => {
  const categories = await getCategoriesAsync();
  await saveCategoriesAsync(categories.filter(c => c.id !== id));
};