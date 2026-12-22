import { API_CONFIG } from '@/config';

/** Повна адреса зображення: сервер віддає шляхи відносно API. */
export const getImageUrl = (url: string) =>
  !url || url.startsWith('http') ? url : `${API_CONFIG.BASE_URL}${url}`;
