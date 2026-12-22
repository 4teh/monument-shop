import { isAxiosError } from 'axios';

/** Повідомлення, яке сервер повернув для користувача, або запасний текст. */
export const getApiErrorMessage = (error: unknown, fallback: string) =>
  (isAxiosError<{ message?: string }>(error) && error.response?.data?.message) || fallback;
