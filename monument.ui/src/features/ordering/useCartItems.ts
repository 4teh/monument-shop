// src/features/ordering/useCartItems.ts
import { useEffect, useMemo, useState } from 'react';
import { useCart } from '@/context/CartContext';
import { getProductsAsync, getProductsCached } from '@/services/api/products.api';
import type { Product } from '@/types/models';

/** Рядки кошика з актуальними товарами. Товари, яких уже немає в каталозі, потрапляють у missingIds. */
export const useCartItems = () => {
  const { lines } = useCart();
  const [products, setProducts] = useState<Product[] | null>(getProductsCached());
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const load = () => getProductsAsync()
      .then(data => { setProducts(data); setHasError(false); })
      .catch(() => setHasError(true));

    load();
    window.addEventListener('productsUpdated', load);
    return () => window.removeEventListener('productsUpdated', load);
  }, []);

  return useMemo(() => {
    const items = lines.flatMap(line => {
      const product = products?.find(p => p.id === line.productId);
      return product ? [{ product, quantity: line.quantity }] : [];
    });
    return {
      items,
      missingIds: products ? lines.filter(l => !products.some(p => p.id === l.productId)).map(l => l.productId) : [],
      total: items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
      isLoading: !products && !hasError,
      hasError: !products && hasError,
    };
  }, [lines, products, hasError]);
};
