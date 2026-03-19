// src/services/api/settings.api.ts
import { apiClient } from './api.client';
import type { SiteSettings } from '@/types/models';

const ENDPOINT = '/settings';

// Канал для синхронізації між вкладками
const settingsChannel = new BroadcastChannel('settings_sync_channel');

// Кеш
let cachedSettings: SiteSettings | null = null;

// Синхронізація з іншими вкладками
settingsChannel.onmessage = (event) => {
  cachedSettings = event.data;
  window.dispatchEvent(new Event('settingsUpdated'));
};

export const getSettingsCached = (): SiteSettings | null => cachedSettings;

// GET: Отримати налаштування з сервера
export const getSettingsAsync = async (): Promise<SiteSettings> => {
  // Сервер (ASP.NET) сам відповідає за повернення дефолтних налаштувань, якщо база порожня
  const data = await apiClient.get<any, SiteSettings>(ENDPOINT);
  
  cachedSettings = data;
  return data;
};

// PUT: Повне оновлення налаштувань
export const saveSettingsAsync = async (settings: SiteSettings): Promise<void> => {
  await apiClient.put(ENDPOINT, settings);
  
  cachedSettings = settings; 
  window.dispatchEvent(new Event('settingsUpdated'));
  settingsChannel.postMessage(settings);
};

// --- ЧАСТКОВІ ОНОВЛЕННЯ (PATCH) ---

export const updateContactSettingsAsync = async (contactData: Partial<SiteSettings>): Promise<void> => {
  await apiClient.patch(`${ENDPOINT}/contact`, contactData);
  await refreshLocalSettings(contactData);
};

export const updateAboutSettingsAsync = async (aboutData: Partial<SiteSettings>): Promise<void> => {
  await apiClient.patch(`${ENDPOINT}/about`, aboutData);
  await refreshLocalSettings(aboutData);
};

export const updateDeliverySettingsAsync = async (deliveryData: Partial<SiteSettings>): Promise<void> => {
  await apiClient.patch(`${ENDPOINT}/delivery`, deliveryData);
  await refreshLocalSettings(deliveryData);
};

// Внутрішня функція для оновлення кешу
async function refreshLocalSettings(updates: Partial<SiteSettings>) {
  if (cachedSettings) {
    cachedSettings = { ...cachedSettings, ...updates };
    window.dispatchEvent(new Event('settingsUpdated'));
    settingsChannel.postMessage(cachedSettings);
  }
}