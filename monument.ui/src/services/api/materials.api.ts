// src/services/api/materials.api.ts
import { apiClient } from './api.client';
import type { Material } from '@/types/models';

const ENDPOINT = '/materials';

// ============================================================================
// 1. СИНХРОНІЗАЦІЯ МІЖ ВКЛАДКАМИ (BroadcastChannel)
// ============================================================================
// Мета: Якщо у вас відкрито дві вкладки адмінки, і в одній ви додали матеріал, 
// інша вкладка миттєво оновиться без перезавантаження сторінки.

const materialsChannel = new BroadcastChannel('materials_sync_channel');

// Локальний кеш у пам'яті. Зберігає останній стан матеріалів, щоб компоненти 
// могли малювати інтерфейс миттєво, не чекаючи відповіді від сервера (Optimistic UI).
let cachedMaterials: Material[] | null = null;

// Цей слухач спрацьовує ТІЛЬКИ тоді, коли інша вкладка надсилає повідомлення.
materialsChannel.onmessage = (event) => {
  cachedMaterials = event.data; // Приймаємо нові дані з іншої вкладки
  window.dispatchEvent(new Event('materialsUpdated')); // Кажемо React-компонентам перемалюватися
};

// Повертає поточний стан кешу. Корисно для початкової ініціалізації useState.
export const getMaterialsCached = (): Material[] | null => cachedMaterials;


// ============================================================================
// 2. HTTP-ЗАПИТИ ДО БЕКЕНДУ (CRUD Операції)
// ============================================================================

// GET: Завантажити весь список матеріалів
export const getMaterialsAsync = async (): Promise<Material[]> => {
  // Звертаємося до бази даних через ASP.NET
  const data = await apiClient.get<unknown, Material[]>(ENDPOINT);
  
  // Оновлюємо кеш тихо. 
  // Пояснення: Ми НЕ викликаємо тут події (dispatchEvent), щоб уникнути 
  // нескінченного циклу запитів, коли отримання даних провокує нове отримання.
  cachedMaterials = data;
  
  return data;
};

// POST: Створити новий матеріал
export const addMaterialAsync = async (material: Omit<Material, 'id'>): Promise<Material> => {
  // Відправляємо дані без ID. MongoDB сама згенерує унікальний ObjectId і поверне його.
  const newMaterial = await apiClient.post<unknown, Material>(ENDPOINT, material);
  
  // Пояснення: Оскільки ми змінили базу даних, нам треба оновити UI.
  if (cachedMaterials) {
    cachedMaterials = [...cachedMaterials, newMaterial]; // Додаємо новий елемент до кешу
    window.dispatchEvent(new Event('materialsUpdated')); // Оновлюємо поточну вкладку
    materialsChannel.postMessage(cachedMaterials);       // Оновлюємо інші вкладки
  }
  
  return newMaterial;
};

// PUT: Оновити існуючий матеріал
// Примітка: Якщо ваш контролер ASP.NET використовує ReplaceOneAsync (повну заміну), 
// передавайте сюди весь об'єкт `Material`, а не лише частину (Partial).
export const updateMaterialAsync = async (id: string, updates: Partial<Material>): Promise<void> => {
  // Відправляємо зміни на сервер
  await apiClient.put(`${ENDPOINT}/${id}`, updates);
  
  // Пояснення: Знаходимо змінений матеріал у кеші та мутуємо його новими полями
  if (cachedMaterials) {
    cachedMaterials = cachedMaterials.map(m => m.id === id ? { ...m, ...updates } : m);
    window.dispatchEvent(new Event('materialsUpdated'));
    materialsChannel.postMessage(cachedMaterials);
  }
};

// DELETE: Видалити матеріал за ID
export const deleteMaterialAsync = async (id: string): Promise<void> => {
  // Кажемо бекенду видалити запис
  await apiClient.delete(`${ENDPOINT}/${id}`);
  
  // Пояснення: Вичищаємо видалений матеріал з локального кешу
  if (cachedMaterials) {
    cachedMaterials = cachedMaterials.filter(m => m.id !== id);
    window.dispatchEvent(new Event('materialsUpdated'));
    materialsChannel.postMessage(cachedMaterials);
  }
};