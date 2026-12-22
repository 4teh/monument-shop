import { API_BASE_URL } from '@/config';

/** The API returns image paths relative to its own origin. */
export const getImageUrl = (url: string) => (url.startsWith('http') ? url : `${API_BASE_URL}${url}`);
