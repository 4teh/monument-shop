// src/services/categories.service.ts
import { readData, writeData, STORAGE_KEYS } from './storage.core';
import type { Category } from '@/types/models'; // 🔥 1. Виправлено імпорт типу!
import { DEFAULT_CATEGORIES } from '@/data/categories';

export const getCategories = () => readData<Category[]>(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES);

export const saveCategories = (categories: Category[]) => writeData(STORAGE_KEYS.CATEGORIES, categories);

export const addCategory = (name: string, icon: string = '📁') => {
  // 🔥 2. Додано обов'язкове поле isVisible
  const newCat: Category = { id: `cat-${Date.now()}`, name, icon, isVisible: true };
  saveCategories([...getCategories(), newCat]);
};

export const updateCategory = (id: string, name: string, icon: string) => {
  // 🔥 3. Додано ...c, щоб не видалити випадково isVisible та isSystem при редагуванні
  saveCategories(getCategories().map(c => c.id === id ? { ...c, name, icon } : c));
};

export const deleteCategory = (id: string) => {
  saveCategories(getCategories().filter(c => c.id !== id));
};

export const getCategoryName = (categoryId: string) => {
  return getCategories().find(c => c.id === categoryId)?.name || categoryId;
};