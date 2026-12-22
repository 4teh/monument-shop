const TOKEN_KEY = 'auth_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const saveToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
const clearToken = () => localStorage.removeItem(TOKEN_KEY);

/** A full page load, so that no staff data stays in the query cache. */
export const logout = () => {
  clearToken();
  window.location.assign('/login');
};
