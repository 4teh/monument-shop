// src/context/CartContext.tsx
import React, { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export interface CartLine {
  productId: string;
  quantity: number;
}

interface CartContextValue {
  lines: CartLine[];
  count: number;
  add: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

const STORAGE_KEY = 'cart';
const MAX_QUANTITY = 100; // Те саме обмеження перевіряє сервер

const isLine = (value: unknown): value is CartLine => {
  const line = value as CartLine | null;
  return typeof line?.productId === 'string'
    && Number.isInteger(line.quantity) && line.quantity >= 1 && line.quantity <= MAX_QUANTITY;
};

// Зберігаємо лише id і кількість: назви й ціни завжди беремо свіжі з каталогу
const readCart = (): CartLine[] => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isLine) : [];
  } catch {
    return [];
  }
};

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [lines, setLines] = useState<CartLine[]>(readCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines]);

  // Кошик, змінений в іншій вкладці
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setLines(readCart());
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const value = useMemo<CartContextValue>(() => ({
    lines,
    count: lines.reduce((sum, l) => sum + l.quantity, 0),
    add: (productId) => setLines(prev => prev.some(l => l.productId === productId)
      ? prev.map(l => l.productId === productId ? { ...l, quantity: Math.min(l.quantity + 1, MAX_QUANTITY) } : l)
      : [...prev, { productId, quantity: 1 }]),
    setQuantity: (productId, quantity) => setLines(prev => prev.map(l =>
      l.productId === productId ? { ...l, quantity: Math.min(Math.max(quantity, 1), MAX_QUANTITY) } : l)),
    remove: (productId) => setLines(prev => prev.filter(l => l.productId !== productId)),
    clear: () => setLines([]),
  }), [lines]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components -- хук тримаємо поруч із провайдером
export const useCart = () => {
  const cart = useContext(CartContext);
  if (!cart) throw new Error('useCart must be used inside CartProvider');
  return cart;
};
