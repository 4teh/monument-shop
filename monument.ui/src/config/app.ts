/**
 * Application-wide configuration and constants
 */

export const APP_CONFIG = {
  AUTH_TOKEN_KEY: 'auth_token',
  STORAGE_KEYS: {
    SELECTED_CATEGORY: 'selectedCategory',
    SEARCH_QUERY: 'searchQuery',
  },
} as const;

export default APP_CONFIG;
