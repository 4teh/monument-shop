import { useSyncExternalStore } from 'react';

export interface CustomerSession {
  token: string;
  phone: string;
}

const KEY = 'customer_session';
const listeners = new Set<() => void>();

// The same object until the stored text changes: React compares snapshots by reference.
let storedText: string | null = null;
let session: CustomerSession | null = null;

export const getCustomerSession = (): CustomerSession | null => {
  const text = localStorage.getItem(KEY);
  if (text !== storedText) {
    storedText = text;
    session = JSON.parse(text ?? 'null');
  }
  return session;
};

const notify = () => listeners.forEach(listener => listener());

export const saveCustomerSession = (session: CustomerSession) => {
  localStorage.setItem(KEY, JSON.stringify(session));
  notify();
};

export const clearCustomerSession = () => {
  localStorage.removeItem(KEY);
  notify();
};

// The storage event comes from other tabs only.
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
};

/** The account page and the header show the same session. */
export const useCustomerSession = () => useSyncExternalStore(subscribe, getCustomerSession);
