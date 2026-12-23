export interface CustomerSession {
  token: string;
  phone: string;
}

const KEY = 'customer_session';

export const getCustomerSession = (): CustomerSession | null => JSON.parse(localStorage.getItem(KEY) ?? 'null');
export const saveCustomerSession = (session: CustomerSession) => localStorage.setItem(KEY, JSON.stringify(session));
export const clearCustomerSession = () => localStorage.removeItem(KEY);
