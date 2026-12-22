import { useCart } from '@/context/CartContext';
import { useProducts } from '@/services/queries';

/** Cart lines joined with current products. Products no longer in the catalog go to missingIds. */
export const useCartItems = () => {
  const { lines } = useCart();
  const { data: products, isPending, isError } = useProducts();

  const items = lines.flatMap(({ productId, quantity }) => {
    const product = products?.find(p => p.id === productId);
    return product ? [{ product, quantity }] : [];
  });
  const foundIds = new Set(items.map(item => item.product.id));

  return {
    items,
    missingIds: products ? lines.map(l => l.productId).filter(id => !foundIds.has(id)) : [],
    total: items.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0),
    isLoading: isPending,
    hasError: isError && !products,
  };
};
