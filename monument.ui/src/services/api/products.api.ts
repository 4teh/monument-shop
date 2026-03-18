// src/services/api/products.api.ts
import { mockApi } from './mockClient';
import type { Product } from '@/types/models';

const KEY = 'api_monument_products';

// 🔥 1. Канал для синхронізації товарів між вкладками
const productsChannel = new BroadcastChannel('products_sync_channel');

// 🔥 2. Кеш у пам'яті
let cachedProducts: Product[] | null = null;

// Слухаємо оновлення з інших вкладок
productsChannel.onmessage = (event) => {
  cachedProducts = event.data;
  window.dispatchEvent(new Event('productsUpdated'));
};

// Функція для миттєвого отримання кешу
export const getProductsCached = (): Product[] | null => cachedProducts;

export const getProductsAsync = async (): Promise<Product[]> => {
  if (cachedProducts) return cachedProducts; // Віддаємо кеш миттєво

  const data = await mockApi.get<Product[]>(KEY, []);
  cachedProducts = data;
  return data;
};

// Централізована функція збереження, яка оновлює кеш
export const saveProductsAsync = async (products: Product[]): Promise<void> => {
  try {
    await mockApi.post(KEY, products);
    cachedProducts = products;
    window.dispatchEvent(new Event('productsUpdated'));
    productsChannel.postMessage(products);
  } catch (error: any) {
    // 🔥 Якщо пам'ять браузера переповнена
    if (error.name === 'QuotaExceededError' || error.message.includes('quota')) {
      alert("❌ Помилка: Немає вільного місця в браузері! \n\nЗображення занадто важкі. Спробуйте завантажити фото меншого розміру або очистіть старі товари.");
    }
    throw error;
  }
};

export const addProductAsync = async (product: Omit<Product, 'id'>): Promise<void> => {
  const products = await getProductsAsync();
  const newProduct = { ...product, id: `prod-${Date.now()}` } as Product;
  await saveProductsAsync([...products, newProduct]);
};

export const updateProductAsync = async (id: string, updates: Partial<Product>): Promise<void> => {
  const products = await getProductsAsync();
  await saveProductsAsync(products.map(p => p.id === id ? { ...p, ...updates } : p));
};

export const deleteProductAsync = async (id: string): Promise<void> => {
  const products = await getProductsAsync();
  await saveProductsAsync(products.filter(p => p.id !== id));
};