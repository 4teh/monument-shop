// src/services/api/settings.api.ts
import { apiClient } from './api.client';
import type { SiteSettings } from '@/types/models';

const ENDPOINT = '/settings';

// ============================================================================
// 1. СИНХРОНІЗАЦІЯ МІЖ ВКЛАДКАМИ (BroadcastChannel)
// ============================================================================
// Мета: Якщо адміністратор змінює номер телефону в адмінці, ці зміни мають 
// миттєво з'явитися у футері та хедері сайту на всіх інших відкритих вкладках.

const settingsChannel = new BroadcastChannel('settings_sync_channel');

// Локальний кеш. Налаштування сайту (телефони, графік роботи) потрібні майже 
// на кожній сторінці, тому тримати їх у пам'яті — критично важливо для швидкодії.
let cachedSettings: SiteSettings | null = null;

// Слухач подій з інших вкладок
settingsChannel.onmessage = (event) => {
  cachedSettings = event.data;
  window.dispatchEvent(new Event('settingsUpdated')); // Сигнал компонентам оновити UI
};

// Миттєве отримання налаштувань (використовується в хуках та при початковому рендері)
export const getSettingsCached = (): SiteSettings | null => cachedSettings;


// ============================================================================
// 2. HTTP-ЗАПИТИ ДО БЕКЕНДУ
// ============================================================================

// GET: Отримати всі налаштування сайту
export const getSettingsAsync = async (): Promise<SiteSettings> => {
  // Пояснення: Фронтенд більше не містить "захардкоджених" дефолтних значень.
  // За ініціалізацію порожньої бази відповідає бекенд (Database Seeder), 
  // тому ми просто довіряємо даним, які прийшли з сервера.
  const data = await apiClient.get<unknown, SiteSettings>(ENDPOINT);
  
  // Тихо оновлюємо кеш без генерації подій, щоб уникнути нескінченних петель
  cachedSettings = data;
  return data;
};

// PUT: Повне оновлення налаштувань (Резервний/Глобальний метод)
export const saveSettingsAsync = async (settings: SiteSettings): Promise<void> => {
  // Пояснення: Цей метод замінює ВЕСЬ документ у базі (ReplaceOne). 
  // Його варто використовувати обережно, адже він може перезаписати зміни, 
  // зроблені іншим адміністратором в іншому розділі.
  await apiClient.put(ENDPOINT, settings);
  
  cachedSettings = settings; 
  window.dispatchEvent(new Event('settingsUpdated'));
  settingsChannel.postMessage(settings);
};


// ============================================================================
// 3. ЧАСТКОВІ ОНОВЛЕННЯ (PATCH) - Рекомендований підхід
// ============================================================================
// Пояснення: Замість відправки гігантського об'єкта з усіма налаштуваннями, 
// ми розділили форму адмінки на логічні частини. Це зменшує трафік і запобігає
// конфліктам (наприклад, один менеджер редагує "Контакти", а інший "Доставку").

// PATCH: Оновити тільки контактну інформацію
export const updateContactSettingsAsync = async (contactData: Partial<SiteSettings>): Promise<void> => {
  await apiClient.patch(`${ENDPOINT}/contact`, contactData);
  await refreshLocalSettings(contactData); // Локальне оновлення кешу
};

// PATCH: Оновити інформацію для сторінки "Про нас"
export const updateAboutSettingsAsync = async (aboutData: Partial<SiteSettings>): Promise<void> => {
  await apiClient.patch(`${ENDPOINT}/about`, aboutData);
  await refreshLocalSettings(aboutData);
};

// PATCH: Оновити інформацію про доставку та монтаж
export const updateDeliverySettingsAsync = async (deliveryData: Partial<SiteSettings>): Promise<void> => {
  await apiClient.patch(`${ENDPOINT}/delivery`, deliveryData);
  await refreshLocalSettings(deliveryData);
};

// ============================================================================
// ДОПОМІЖНІ ФУНКЦІЇ
// ============================================================================

// Внутрішня функція для застосування часткових оновлень (PATCH) до локального кешу.
// Пояснення: Дотримуємося принципу DRY (Don't Repeat Yourself), щоб не дублювати 
// логіку оновлення кешу та виклику подій у кожному PATCH-методі.
async function refreshLocalSettings(updates: Partial<SiteSettings>) {
  if (cachedSettings) {
    // Зливаємо старий кеш із новими полями, які ми щойно відправили на сервер
    cachedSettings = { ...cachedSettings, ...updates };
    window.dispatchEvent(new Event('settingsUpdated'));
    settingsChannel.postMessage(cachedSettings);
  }
}