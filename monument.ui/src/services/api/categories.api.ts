// src/services/api/categories.api.ts
import { apiClient } from './api.client';
import type { Category } from '@/types/models';

const ENDPOINT = '/categories';

// ============================================================================
// 1. СИНХРОНІЗАЦІЯ МІЖ ВКЛАДКАМИ (BroadcastChannel)
// ============================================================================
// Мета: Забезпечити миттєве оновлення UI у всіх відкритих вкладках браузера.
// Якщо адміністратор змінить назву категорії в одній вкладці, 
// випадаючі списки в інших вкладках оновляться автоматично.

const categoriesChannel = new BroadcastChannel('categories_sync_channel');

// Локальний кеш у пам'яті. Зберігає останній стан категорій для Optimistic UI.
// Дозволяє компонентам рендеритись миттєво, не чекаючи мережевих запитів.
let cachedCategories: Category[] | null = null;

// Слухач повідомлень з інших вкладок. Спрацьовує ТІЛЬКИ на зовнішні події.
categoriesChannel.onmessage = (event) => {
  cachedCategories = event.data; // Приймаємо актуальний масив
  window.dispatchEvent(new Event('categoriesUpdated')); // Сповіщаємо React-компоненти
};

// Повертає поточний кеш для синхронної ініціалізації (наприклад, у useState)
export const getCategoriesCached = (): Category[] | null => cachedCategories;


// ============================================================================
// 2. HTTP-ЗАПИТИ ДО БЕКЕНДУ (CRUD Операції)
// ============================================================================

// GET: Отримати весь список категорій з бази даних
export const getCategoriesAsync = async (): Promise<Category[]> => {
  const data = await apiClient.get<unknown, Category[]>(ENDPOINT);
  
  // Пояснення: Ми зберігаємо дані в кеш, але НЕ викликаємо dispatchEvent.
  // Запит на отримання даних не є мутацією, тому він не має провокувати 
  // ланцюгову реакцію оновлень у компонентах (щоб уникнути нескінченних циклів).
  cachedCategories = data;
  
  return data;
};

// POST: Додати нову категорію
export const addCategoryAsync = async (category: Omit<Category, 'id'>): Promise<Category> => {
  // Відправляємо дані на сервер. ASP.NET + MongoDB згенерують ID і повернуть об'єкт.
  const newCategory = await apiClient.post<unknown, Category>(ENDPOINT, category);
  
  // Пояснення: База даних змінилася, тому ми примусово оновлюємо UI.
  if (cachedCategories) {
    cachedCategories = [...cachedCategories, newCategory]; // Додаємо нову категорію в кеш
    window.dispatchEvent(new Event('categoriesUpdated'));  // Оновлюємо поточну вкладку
    categoriesChannel.postMessage(cachedCategories);       // Оновлюємо інші вкладки
  }
  
  return newCategory;
};

// PUT: Оновити існуючу категорію
// Важливо: Оскільки зараз бекенд очікує повний об'єкт (ReplaceOneAsync), 
// з фронтенду краще передавати повну сутність, щоб не затерти існуючі поля null-ами.
export const updateCategoryAsync = async (id: string, updates: Partial<Category>): Promise<void> => {
  // Відправляємо зміни на сервер
  await apiClient.put(`${ENDPOINT}/${id}`, updates);
  
  // Пояснення: Оновлюємо конкретний об'єкт у локальному кеші та сповіщаємо систему
  if (cachedCategories) {
    cachedCategories = cachedCategories.map(c => c.id === id ? { ...c, ...updates } : c);
    window.dispatchEvent(new Event('categoriesUpdated'));
    categoriesChannel.postMessage(cachedCategories);
  }
};

// DELETE: Видалити категорію за ID
export const deleteCategoryAsync = async (id: string): Promise<void> => {
  // Кажемо бекенду видалити документ з колекції
  await apiClient.delete(`${ENDPOINT}/${id}`);
  
  // Пояснення: Фільтруємо кеш, прибираючи видалений елемент, і оновлюємо UI
  if (cachedCategories) {
    cachedCategories = cachedCategories.filter(c => c.id !== id);
    window.dispatchEvent(new Event('categoriesUpdated'));
    categoriesChannel.postMessage(cachedCategories);
  }
};