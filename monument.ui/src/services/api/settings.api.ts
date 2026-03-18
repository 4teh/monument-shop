// src/services/api/settings.api.ts
import { mockApi } from './mockClient';
import type { SiteSettings } from '@/types/models';

const KEY = 'api_monument_settings';

// 🔥 1. Створюємо канал
const settingsChannel = new BroadcastChannel('settings_sync_channel');

const DEFAULT_SETTINGS: SiteSettings = {
  phone: '+38 (099) 123-45-67',
  email: 'info@granite-master.ua',
  address: 'м. Київ, вул. Приклад, будинок 1, офіс 10',
  workingHoursWeekdays: 'Пн-Пт: 09:00 - 18:00',
  workingHoursWeekend: 'Сб: 10:00 - 16:00',
  aboutHistory: "Компанія \"Граніт-Майстер\" була заснована у 2010 році як маленька майстерня з великою мрією - створювати пам'ятники, які зберігатимуть світлу пам'ять та любов до близьких людей.\n\nЗа 16 років ми виросли в одного з провідних виробників монументальних виробів в Україні, обслуговуючи тисячі задоволених клієнтів.\n\nСьогодні наша команда з 50+ фахівців щодня працює над створенням унікальних творів мистецтва з найкращого граніту та мармуру.",
  aboutValues: [
    { icon: '🎯', title: 'Якість', description: 'Використовуємо лише найкращі матеріали від надійних постачальників' },
    { icon: '💼', title: 'Професіоналізм', description: 'Наша команда складається з досвідчених майстрів та художників' },
    { icon: '💚', title: 'Відповідальність', description: 'Ми розуміємо важливість кожного замовлення для наших клієнтів' },
  ],
  aboutStats: [
    { value: '3000+', label: 'Завершених проектів' },
    { value: '50+', label: 'Членів команди' },
    { value: '16', label: 'Років досвіду' },
  ],
  // Доставка
  deliveryMethods: [
    {
      icon: '🚚',
      title: 'Доставка по Україні',
      description: 'Ми доставляємо замовлення до вашого міста будь-де в Україні.',
      features: 'Страхування вантажу\nВідстеження замовлення в реальному часі\nПрямі доставки без посередників'
    },
    {
      icon: '🏗️',
      title: 'Монтаж на місці',
      description: 'Професійний монтаж, виконаний нашими спеціалістами.',
      features: 'Кваліфіковані монтажники\nГарантія на монтаж 5 років\nПідготовка місця за необхідності'
    }
  ],
  deliveryRates: [
    { region: 'м. Київ та область', price: '2 000 ₴', time: '1-2 дні' },
    { region: 'Центральна Україна', price: '5 000 ₴', time: '3-5 днів' },
    { region: 'Західна і Східна Україна', price: '8 000 ₴', time: '5-7 днів' },
    { region: 'Інші регіони', price: 'договірна', time: 'індивідуально' },
  ],
  deliveryNote: "Вартість доставки залежить від розміру, ваги пам'ятника, відстані доставки та складності монтажу. Точна ціна розраховується після обговорення всіх деталей вашого замовлення. Ми пропонуємо найкращі ціни та умови на ринку!"
};

// Кеш
let cachedSettings: SiteSettings | null = null;

// 🔥 2. Прослуховувач каналу. ВІН ПОВИНЕН БУТИ ТУТ!
// Коли інша вкладка зберігає дані, ми ловимо їх тут.
settingsChannel.onmessage = (event) => {
  console.log('🔄 Синхронізація з іншою вкладкою...', event.data);
  // Оновлюємо кеш для поточної вкладки
  cachedSettings = event.data;
  // Кажемо всім React-компонентам у цій вкладці перемалюватись
  window.dispatchEvent(new Event('settingsUpdated'));
};

export const getSettingsCached = (): SiteSettings | null => cachedSettings;

export const getSettingsAsync = async (): Promise<SiteSettings> => {
  if (cachedSettings) return cachedSettings;

  const data = await mockApi.get<SiteSettings | null>(KEY, null);
  cachedSettings = data ? { ...DEFAULT_SETTINGS, ...data } : DEFAULT_SETTINGS;
  return cachedSettings;
};

export const saveSettingsAsync = async (settings: SiteSettings): Promise<void> => {
  await mockApi.post(KEY, settings);
  
  // Оновлюємо кеш у вкладці, де натиснули "Зберегти"
  cachedSettings = settings; 
  
  // Сповіщаємо компоненти в цій самій вкладці
  window.dispatchEvent(new Event('settingsUpdated'));

  // 🔥 3. ВІДПРАВЛЯЄМО ПОВІДОМЛЕННЯ В ІНШІ ВКЛАДКИ
  settingsChannel.postMessage(settings);
};