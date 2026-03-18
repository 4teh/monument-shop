// src/services/api/mockClient.ts
// ⚠️ ТИМЧАСОВИЙ ФАЙЛ: Імітація бази даних до підключення ASP.NET Core

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const mockApi = {
  async get<T>(key: string, defaultValue: T): Promise<T> {
    await delay(400); // Імітуємо затримку сервера (400мс)
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch {
      return defaultValue;
    }
  },

  async post<T>(key: string, data: T): Promise<void> {
    await delay(400); // Імітуємо затримку збереження
    localStorage.setItem(key, JSON.stringify(data));
  }
};