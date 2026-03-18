// src/services/api/products.api.ts
import { apiClient } from './api.client';
import type { Product } from '@/types/models';

const ENDPOINT = '/products';

// 🔥 Канал для синхронізації матеріалів між вкладками
const productsChannel = new BroadcastChannel('products_sync_channel');
let cachedProducts: Product[] | null = null;

// Слухаємо оновлення з інших вкладок (коли там щось створили/видалили)
productsChannel.onmessage = (event) => {
  cachedProducts = event.data;
  window.dispatchEvent(new Event('productsUpdated'));
};

// Функція для миттєвого отримання кешу
export const getProductsCached = (): Product[] | null => cachedProducts;

// Отримати всі продукти
export const getProductsAsync = async (categoryId?: string): Promise<Product[]> => {
  const url = categoryId ? `${ENDPOINT}?categoryId=${categoryId}` : ENDPOINT;
  
  // 1. Просто робимо запит до API
  const data = await apiClient.get<any, Product[]>(url);
  
  // 2. Оновлюємо локальний кеш лише для внутрішнього користування
  if (!categoryId) {
    cachedProducts = data;
    // ❌ ТУТ НЕ ПОВИННО БУТИ postMessage або dispatchEvent!
    // Запит на отримання даних не є подією "зміни даних".
  }
  
  return data;
};

export const getProductByIdAsync = async (id: string): Promise<Product> => {
  return apiClient.get(`${ENDPOINT}/${id}`);
};

// Створити новий продукт
export const addProductAsync = async (product: Omit<Product, 'id'>): Promise<Product> => {
  const newProduct = await apiClient.post<any, Product>(ENDPOINT, product);
  
  // ✅ ТУТ подія потрібна, бо дані ЗМІНИЛИСЯ
  if (cachedProducts) {
    cachedProducts = [...cachedProducts, newProduct];
    window.dispatchEvent(new Event('productsUpdated'));
    productsChannel.postMessage(cachedProducts);
  }
  
  return newProduct;
};

// Оновити продукт
export const updateProductAsync = async (id: string, updates: Partial<Product>): Promise<void> => {
  await apiClient.put(`${ENDPOINT}/${id}`, updates);
  
  // ✅ ТУТ подія потрібна, бо дані ЗМІНИЛИСЯ
  if (cachedProducts) {
    cachedProducts = cachedProducts.map(p => p.id === id ? { ...p, ...updates } : p);
    window.dispatchEvent(new Event('productsUpdated'));
    productsChannel.postMessage(cachedProducts);
  }
};

// Видалити продукт
export const deleteProductAsync = async (id: string): Promise<void> => {
  await apiClient.delete(`${ENDPOINT}/${id}`);
  
  // ✅ ТУТ подія потрібна, бо дані ЗМІНИЛИСЯ
  if (cachedProducts) {
    cachedProducts = cachedProducts.filter(p => p.id !== id);
    window.dispatchEvent(new Event('productsUpdated'));
    productsChannel.postMessage(cachedProducts);
  }
};