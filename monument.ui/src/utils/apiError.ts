import { isAxiosError } from 'axios';

/** The message the API wrote for the user (ProblemDetails.detail), or the fallback. */
export const getApiErrorMessage = (error: unknown, fallback: string) =>
  (isAxiosError<{ detail?: string }>(error) && error.response?.data?.detail) || fallback;
