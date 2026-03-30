// src/services/api/contacts.api.ts
import { apiClient } from './api.client';
import type { ContactMessagePayload } from '@/types/models'

const ENDPOINT = '/messages'; // Контролер в ASP.NET

// ============================================================================
// HTTP-ЗАПИТИ
// ============================================================================

/**
 * POST: Відправити повідомлення з контактної форми на сервер.
 * @param data Об'єкт з даними форми (ім'я, email, телефон, текст)
 */
export const sendMessageAsync = async (data: ContactMessagePayload): Promise<void> => {
  // Пояснення: Ми просто відправляємо POST-запит. 
  // Бекенд має прийняти ці дані, зберегти їх у колекцію MongoDB (наприклад, 'Messages')
  // та/або автоматично відправити email-сповіщення адміністратору сайту.
  await apiClient.post(ENDPOINT, data);
};