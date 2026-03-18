// src/services/storage.core.ts
import { PRODUCTS as DEFAULT_PRODUCTS } from '@/data/products';
import { DEFAULT_CATEGORIES } from '@/data/categories';

export const STORAGE_KEYS = {
  PRODUCTS: 'monument_products',
  ORDERS: 'monument_orders',
  CATEGORIES: 'monument_categories',
} as const;

export const readData = <T>(key: string, defaultValue: T): T => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch (error) {
    console.error(`Помилка читання ${key} з localStorage`, error);
    return defaultValue;
  }
};

export const writeData = <T>(key: string, data: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Помилка запису ${key} у localStorage`, error);
  }
};

// Ініціалізація бази даних при першому запуску
const initializeData = () => {
  if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
    writeData(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
    writeData(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES);
  }
};

initializeData();