import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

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

// The API enforces the same limit.
const MAX_QUANTITY = 100;

const isCartLine = (value: unknown): value is CartLine => {
  const line = value as CartLine | null;
  return typeof line?.productId === 'string'
    && Number.isInteger(line.quantity) && line.quantity >= 1 && line.quantity <= MAX_QUANTITY;
};

const readCart = (): CartLine[] => {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(stored) ? stored.filter(isCartLine) : [];
  } catch {
    return [];
  }
};

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [lines, setLines] = useState<CartLine[]>(readCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines]);

  useEffect(() => {
    const syncWithOtherTabs = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setLines(readCart());
    };
    window.addEventListener('storage', syncWithOtherTabs);
    return () => window.removeEventListener('storage', syncWithOtherTabs);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const setQuantity = (productId: string, quantity: number) => setLines(prev => prev.map(line =>
      line.productId === productId ? { ...line, quantity: Math.min(Math.max(quantity, 1), MAX_QUANTITY) } : line));

    return {
      lines,
      count: lines.reduce((sum, line) => sum + line.quantity, 0),
      add: productId => setLines(prev => {
        const line = prev.find(l => l.productId === productId);
        const quantity = Math.min((line?.quantity ?? 0) + 1, MAX_QUANTITY);
        return line
          ? prev.map(l => (l === line ? { productId, quantity } : l))
          : [...prev, { productId, quantity }];
      }),
      setQuantity,
      remove: productId => setLines(prev => prev.filter(line => line.productId !== productId)),
      clear: () => setLines([]),
    };
  }, [lines]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components -- the hook belongs next to its provider
export const useCart = () => {
  const cart = useContext(CartContext);
  if (!cart) throw new Error('useCart must be used inside CartProvider');
  return cart;
};
