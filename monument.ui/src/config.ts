// An empty VITE_API_BASE_URL means that the API is on the same origin as the site.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'https://localhost:5001';
export const IS_DEMO = import.meta.env.VITE_DEMO === 'true';
