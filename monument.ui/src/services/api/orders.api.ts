// src/services/api/orders.api.ts
import { mockApi } from './mockClient';
import type { Order } from '@/types/models';

const KEY = 'api_monument_orders';

// 🔥 1. Канал для замовлень
const ordersChannel = new BroadcastChannel('orders_sync_channel');

// 🔥 2. Кеш у пам'яті
let cachedOrders: Order[] | null = null;

ordersChannel.onmessage = (event) => {
  cachedOrders = event.data;
  window.dispatchEvent(new Event('ordersUpdated'));
};

export const getOrdersCached = (): Order[] | null => cachedOrders;

export const getOrdersAsync = async (): Promise<Order[]> => {
  if (cachedOrders) return cachedOrders;
  
  const data = await mockApi.get<Order[]>(KEY, []);
  cachedOrders = data;
  return data;
};

export const saveOrdersAsync = async (orders: Order[]): Promise<void> => {
  await mockApi.post(KEY, orders);
  
  cachedOrders = orders;
  window.dispatchEvent(new Event('ordersUpdated'));
  ordersChannel.postMessage(orders);
};

export const updateOrderStatusAsync = async (id: string, status: Order['status']): Promise<void> => {
  const orders = await getOrdersAsync();
  await saveOrdersAsync(orders.map(o => o.id === id ? { ...o, status } : o));
};

export const deleteOrderAsync = async (id: string): Promise<void> => {
  const orders = await getOrdersAsync();
  await saveOrdersAsync(orders.filter(o => o.id !== id));
};

export const createOrderAsync = async (orderData: Omit<Order, 'id' | 'date' | 'status'>): Promise<void> => {
  const orders = await getOrdersAsync();
  const newOrder: Order = {
    ...orderData,
    id: `ord-${Date.now()}`,
    date: new Date().toISOString(),
    status: 'pending'
  };
  await saveOrdersAsync([newOrder, ...orders]);
};