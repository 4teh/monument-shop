/**
 * Centralized API configuration
 * Uses environment variables with fallbacks for development.
 * An empty VITE_API_BASE_URL means the API is served from the same origin as the site.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'https://localhost:5001';

export const API_CONFIG = {
  BASE_URL: API_BASE_URL,
  API_URL: `${API_BASE_URL}/api`,
  HUB_URL: `${API_BASE_URL}/hubs/datasync`,
  TIMEOUT: 10000,
  RETRY_DELAY: [0, 2000, 10000, 30000],
};

export default API_CONFIG;
