// src/services/api/messages.api.ts
import { apiClient } from './api.client';
import type { ContactMessage, MessageStatistics } from '@/types/models';

const ENDPOINT = '/messages';

// Канал для синхронізації між вкладками адмінки
const messagesChannel = new BroadcastChannel('messages_sync_channel');

let cachedMessages: ContactMessage[] | null = null;

messagesChannel.onmessage = (event) => {
  cachedMessages = event.data;
  window.dispatchEvent(new Event('messagesUpdated'));
};

export const getMessagesCached = (): ContactMessage[] | null => cachedMessages;

// ============================================================================
// ПУБЛІЧНИЙ ЕНДПОІНТ (Для клієнтів на сайті)
// ============================================================================

export const sendMessageAsync = async (data: { name: string; email: string; phone: string; message: string }): Promise<{ success: boolean; message: string; id: string }> => {
  // Відправляємо дані з форми. Бекенд повертає { success, message, id }
  return apiClient.post(ENDPOINT, data);
};

// ============================================================================
// ПРИВАТНІ ЕНДПОІНТИ (Для панелі адміністратора)
// ============================================================================

// Отримати всі повідомлення (можна додати параметри фільтрації як у бекенді)
export const getMessagesAsync = async (): Promise<ContactMessage[]> => {
  const data = await apiClient.get<unknown, ContactMessage[]>(ENDPOINT);
  cachedMessages = data;
  return data;
};

// Отримати статистику
export const getMessageStatisticsAsync = async (): Promise<MessageStatistics> => {
  return apiClient.get(`${ENDPOINT}/statistics`);
};

// PATCH: Змінити статус (Прочитано / Не прочитано)
export const markMessageAsReadAsync = async (id: string, isRead: boolean): Promise<void> => {
  await apiClient.patch(`${ENDPOINT}/${id}/read`, { isRead });
  
  if (cachedMessages) {
    cachedMessages = cachedMessages.map(m => m.id === id ? { ...m, isRead } : m);
    window.dispatchEvent(new Event('messagesUpdated'));
    messagesChannel.postMessage(cachedMessages);
  }
};

// PATCH: Зберегти нотатки менеджера
export const updateMessageNotesAsync = async (id: string, notes: string): Promise<void> => {
  await apiClient.patch(`${ENDPOINT}/${id}/notes`, { notes });
  
  if (cachedMessages) {
    cachedMessages = cachedMessages.map(m => m.id === id ? { ...m, notes } : m);
    window.dispatchEvent(new Event('messagesUpdated'));
    messagesChannel.postMessage(cachedMessages);
  }
};

// PATCH: Позначити як "Відповіли"
export const markMessageAsRepliedAsync = async (id: string): Promise<void> => {
  await apiClient.patch(`${ENDPOINT}/${id}/replied`);
  
  if (cachedMessages) {
    // Встановлюємо дату відповіді та статус "Прочитано" (як на бекенді)
    cachedMessages = cachedMessages.map(m => 
      m.id === id ? { ...m, isRead: true, repliedAt: new Date().toISOString() } : m
    );
    window.dispatchEvent(new Event('messagesUpdated'));
    messagesChannel.postMessage(cachedMessages);
  }
};

// DELETE: Видалити повідомлення
export const deleteMessageAsync = async (id: string): Promise<void> => {
  await apiClient.delete(`${ENDPOINT}/${id}`);
  
  if (cachedMessages) {
    cachedMessages = cachedMessages.filter(m => m.id !== id);
    window.dispatchEvent(new Event('messagesUpdated'));
    messagesChannel.postMessage(cachedMessages);
  }
};