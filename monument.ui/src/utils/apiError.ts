import { isAxiosError } from 'axios';

interface ApiProblem {
  detail?: string;
  errors?: Record<string, string[]>;
}

export const isUnauthorized = (error: unknown) => isAxiosError(error) && error.response?.status === 401;

/** Validation messages of the API by field name. */
export const getFieldErrors = (error: unknown): Record<string, string | undefined> => {
  const errors = isAxiosError<ApiProblem>(error) ? error.response?.data?.errors : undefined;
  return Object.fromEntries(Object.entries(errors ?? {}).map(([field, messages]) => [field, messages[0]]));
};

/** The message the API wrote for the user, or the fallback. */
export const getApiErrorMessage = (error: unknown, fallback: string) => {
  if (!isAxiosError<ApiProblem>(error)) return fallback;
  if (!error.response) return "Сервер не відповідає. Перевірте з'єднання та спробуйте ще раз.";
  if (error.response.status === 429) return 'Забагато запитів. Зачекайте хвилину і спробуйте ще раз.';
  if (error.response.data?.errors) return 'Перевірте дані у формі.';
  return error.response.data?.detail || fallback;
};
