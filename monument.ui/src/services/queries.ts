import { keepPreviousData, QueryClient, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import type { OrderQuery, PageQuery, ProductQuery } from '@/types/models';
import { getCustomerOrders, getUnreadReplies } from './api/account.api';
import { getCategories } from './api/categories.api';
import { getMaterials } from './api/materials.api';
import { getMessages, getMessageStatistics } from './api/messages.api';
import { getOrder, getOrders, getOrderStatistics, getPlannedOrders } from './api/orders.api';
import { getPayment, getPaymentMethods } from './api/payments.api';
import { getProduct, getProducts, getProductsByIds } from './api/products.api';
import { getSettings } from './api/settings.api';
import { getCurrentUser, getUsers } from './api/users.api';
import { isUnauthorized } from '@/utils/apiError';

export type Resource = 'products' | 'categories' | 'materials' | 'orders' | 'messages' | 'settings' | 'users' | 'account';

export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
});

/** Refetches everything under the resource, including single items and statistics. */
export const invalidate = (...resources: Resource[]) =>
  Promise.all(resources.map(resource => queryClient.invalidateQueries({ queryKey: [resource] })));

// While the next page or filter is loading, lists keep showing the previous one.
const placeholderData = keepPreviousData;

/** The catalog: visible products, loaded page by page. */
export const useCatalog = (query: Omit<ProductQuery, 'page' | 'visibleOnly'>) => useInfiniteQuery({
  queryKey: ['products', 'catalog', query],
  queryFn: ({ pageParam }) => getProducts({ ...query, visibleOnly: true, page: pageParam }),
  initialPageParam: 1,
  getNextPageParam: ({ page, totalPages }) => (page < totalPages ? page + 1 : undefined),
  placeholderData,
});

export const useProducts = (query: ProductQuery) =>
  useQuery({ queryKey: ['products', 'list', query], queryFn: () => getProducts(query), placeholderData });

export const useProductsByIds = (ids: string[]) =>
  useQuery({ queryKey: ['products', 'ids', ids], queryFn: () => getProductsByIds(ids), enabled: ids.length > 0, placeholderData });

export const useProduct = (id: string) => useQuery({ queryKey: ['products', 'item', id], queryFn: () => getProduct(id) });
export const useCategories = () => useQuery({ queryKey: ['categories'], queryFn: getCategories });
export const useMaterials = () => useQuery({ queryKey: ['materials'], queryFn: getMaterials });

export const useOrders = (query: OrderQuery) =>
  useQuery({ queryKey: ['orders', 'list', query], queryFn: () => getOrders(query), placeholderData });

export const useOrder = (id: string) => useQuery({ queryKey: ['orders', 'item', id], queryFn: () => getOrder(id) });
export const usePlannedOrders = () => useQuery({ queryKey: ['orders', 'planned'], queryFn: getPlannedOrders });
export const useOrderStatistics = () => useQuery({ queryKey: ['orders', 'statistics'], queryFn: getOrderStatistics });

export const usePaymentMethods = () => useQuery({ queryKey: ['payments', 'methods'], queryFn: getPaymentMethods });

/** Live updates about orders go only to the staff, so the open page asks for answers and new statuses. */
export const useCustomerOrders = (phone: string) => useQuery({
  queryKey: ['account', 'orders', phone],
  queryFn: getCustomerOrders,
  staleTime: 0,
  refetchInterval: 15_000,
  retry: (failures, error) => failures < 1 && !isUnauthorized(error),
});
/** The counter in the header. Without a session there is nothing to ask. */
export const useUnreadReplies = (phone: string | undefined) => useQuery({
  queryKey: ['account', 'unread', phone],
  queryFn: getUnreadReplies,
  enabled: phone !== undefined,
  refetchInterval: 60_000,
  retry: false,
});


/** The customer waits for the result here too. */
export const usePayment = (id: string) => useQuery({
  queryKey: ['payments', 'item', id],
  queryFn: () => getPayment(id),
  refetchInterval: ({ state }) => (state.data?.status === 'pending' ? 1500 : false),
});

export const useMessages = (query: PageQuery) =>
  useQuery({ queryKey: ['messages', 'list', query], queryFn: () => getMessages(query), placeholderData });

export const useMessageStatistics = () => useQuery({ queryKey: ['messages', 'statistics'], queryFn: getMessageStatistics });
export const useSettings = () => useQuery({ queryKey: ['settings'], queryFn: getSettings });
export const useUsers = () => useQuery({ queryKey: ['users', 'list'], queryFn: getUsers });
export const useCurrentUser = () => useQuery({ queryKey: ['users', 'current'], queryFn: getCurrentUser });
