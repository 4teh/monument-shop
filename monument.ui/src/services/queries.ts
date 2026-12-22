import { QueryClient, useQuery } from '@tanstack/react-query';
import { getCategories } from './api/categories.api';
import { getMaterials } from './api/materials.api';
import { getMessages, getMessageStatistics } from './api/messages.api';
import { getOrders, getOrderStatistics } from './api/orders.api';
import { getProduct, getProducts } from './api/products.api';
import { getSettings } from './api/settings.api';

export type Resource = 'products' | 'categories' | 'materials' | 'orders' | 'messages' | 'settings';

export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
});

/** Refetches everything under the resource, including single items and statistics. */
export const invalidate = (...resources: Resource[]) =>
  Promise.all(resources.map(resource => queryClient.invalidateQueries({ queryKey: [resource] })));

export const useProducts = () => useQuery({ queryKey: ['products'], queryFn: getProducts });
export const useCategories = () => useQuery({ queryKey: ['categories'], queryFn: getCategories });
export const useMaterials = () => useQuery({ queryKey: ['materials'], queryFn: getMaterials });
export const useOrders = () => useQuery({ queryKey: ['orders'], queryFn: getOrders });
export const useOrderStatistics = () => useQuery({ queryKey: ['orders', 'statistics'], queryFn: getOrderStatistics });
export const useMessages = () => useQuery({ queryKey: ['messages'], queryFn: getMessages });
export const useMessageStatistics = () => useQuery({ queryKey: ['messages', 'statistics'], queryFn: getMessageStatistics });
export const useSettings = () => useQuery({ queryKey: ['settings'], queryFn: getSettings });

export const useProduct = (id: string) => useQuery({
  queryKey: ['products', id],
  queryFn: () => getProduct(id),
  placeholderData: () => queryClient.getQueryData<Awaited<ReturnType<typeof getProducts>>>(['products'])?.find(p => p.id === id),
});
