import { useCart } from '@/context/CartContext';
import { useProductsByIds } from '@/services/queries';

/** Cart lines joined with current products. Products no longer in the catalog go to missingIds. */
export const useCartItems = () => {
  const { lines } = useCart();
  // Sorted, so that the order of the lines does not matter for the cache.
  const { data: products, isLoading, isPlaceholderData, isError } = useProductsByIds(lines.map(l => l.productId).sort());

  const items = lines.flatMap(({ productId, quantity }) => {
    const product = products?.find(p => p.id === productId);
    return product ? [{ product, quantity }] : [];
  });
  const foundIds = new Set(items.map(item => item.product.id));

  return {
    items,
    missingIds: products && !isPlaceholderData ? lines.map(l => l.productId).filter(id => !foundIds.has(id)) : [],
    total: items.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0),
    isLoading,
    hasError: isError && !products,
  };
};
