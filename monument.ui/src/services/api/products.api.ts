// src/services/api/products.api.ts
import { apiClient } from './api.client';
import type { Product } from '@/types/models';

const ENDPOINT = '/products';

// ============================================================================
// 1. СИНХРОНІЗАЦІЯ МІЖ ВКЛАДКАМИ (BroadcastChannel)
// ============================================================================
// Мета: Забезпечити консистентність даних. Якщо клієнт або менеджер відкрив 
// сайт у двох вкладках, зміна товару в одній миттєво відобразиться в іншій.

const productsChannel = new BroadcastChannel('products_sync_channel');

// Локальний кеш у пам'яті. Використовується для швидкого рендеру сторінок 
// (наприклад, ProductDetail) без очікування відповіді від сервера.
let cachedProducts: Product[] | null = null;

// Слухач подій з інших вкладок.
productsChannel.onmessage = (event) => {
  cachedProducts = event.data; // Оновлюємо кеш поточними даними з іншої вкладки
  window.dispatchEvent(new Event('productsUpdated')); // Сигнал для React-хуків перемалювати UI
};

// Функція для миттєвого доступу до кешу (використовується для початкового стану useState)
export const getProductsCached = (): Product[] | null => cachedProducts;


// ============================================================================
// 2. HTTP-ЗАПИТИ (Читання даних)
// ============================================================================

// GET: Отримати список продуктів (з опціональним фільтром по категорії)
export const getProductsAsync = async (categoryId?: string): Promise<Product[]> => {
  // Пояснення: Фільтрація відбувається на стороні бекенду через Query-параметр.
  // Фронтенд не повинен завантажувати 1000 товарів, щоб відфільтрувати 10.
  const url = categoryId ? `${ENDPOINT}?categoryId=${categoryId}` : ENDPOINT;
  
  const data = await apiClient.get<unknown, Product[]>(url);
  
  // Пояснення: Ми кешуємо лише повний список товарів. Якщо був запит з фільтром,
  // ми не перезаписуємо загальний кеш, щоб не "зламати" інші компоненти.
  // ЖОДНИХ ПОДІЙ (dispatchEvent) тут немає, щоб уникнути циклічних запитів.
  if (!categoryId) {
    cachedProducts = data;
  }
  
  return data;
};

// GET: Отримати деталі одного конкретного товару
export const getProductByIdAsync = async (id: string): Promise<Product> => {
  // Пояснення: Використовується на сторінці товару, щоб не тягнути весь масив з бази
  return apiClient.get(`${ENDPOINT}/${id}`);
};


// ============================================================================
// 3. HTTP-ЗАПИТИ (Створення, Оновлення, Видалення)
// ============================================================================

// POST: Створити новий продукт
export const addProductAsync = async (product: Omit<Product, 'id'>): Promise<Product> => {
  // Бекенд (MongoDB) сам генерує Guid/ObjectId та повертає створений документ
  const newProduct = await apiClient.post<unknown, Product>(ENDPOINT, product);
  
  // Пояснення: Дані змінилися. Ми мутуємо кеш і "кричимо" системі про оновлення,
  // щоб таблиці та списки відрендерили новий товар.
  if (cachedProducts) {
    cachedProducts = [...cachedProducts, newProduct];
    window.dispatchEvent(new Event('productsUpdated')); // Для поточної вкладки
    productsChannel.postMessage(cachedProducts);        // Для інших вкладок
  }
  
  return newProduct;
};

// PUT: Оновити існуючий продукт
// Примітка: Для уникнення багів із затиранням полів (ReplaceOneAsync в MongoDB),
// передавайте сюди ПОВНИЙ об'єкт товару з оновленими полями.
export const updateProductAsync = async (id: string, updates: Partial<Product>): Promise<void> => {
  await apiClient.put(`${ENDPOINT}/${id}`, updates);
  
  if (cachedProducts) {
    cachedProducts = cachedProducts.map(p => p.id === id ? { ...p, ...updates } : p);
    window.dispatchEvent(new Event('productsUpdated'));
    productsChannel.postMessage(cachedProducts);
  }
};

// DELETE: Видалити продукт
export const deleteProductAsync = async (id: string): Promise<void> => {
  await apiClient.delete(`${ENDPOINT}/${id}`);
  
  // Пояснення: Видаляємо товар з локального масиву
  if (cachedProducts) {
    cachedProducts = cachedProducts.filter(p => p.id !== id);
    window.dispatchEvent(new Event('productsUpdated'));
    productsChannel.postMessage(cachedProducts);
  }
};