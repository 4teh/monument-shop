// src/services/api/orders.api.ts
import { apiClient } from './api.client';
import type { Order } from '@/types/models';

const ENDPOINT = '/orders';

// 🔥 1. Канал для синхронізації замовлень між вкладками
const ordersChannel = new BroadcastChannel('orders_sync_channel');

// 🔥 2. Кеш у пам'яті для миттєвого відображення
let cachedOrders: Order[] | null = null;

ordersChannel.onmessage = (event) => {
  cachedOrders = event.data;
  window.dispatchEvent(new Event('ordersUpdated'));
};

// Функція для отримання кешу без запиту до сервера
export const getOrdersCached = (): Order[] | null => cachedOrders;

// GET: Отримати всі замовлення
export const getOrdersAsync = async (status?: string): Promise<Order[]> => {
  const url = status ? `${ENDPOINT}?status=${status}` : ENDPOINT;
  
  const data = await apiClient.get<any, Order[]>(url);
  
  // Оновлюємо кеш локально
  cachedOrders = data;
  
  // ❌ ВИДАЛЕНО: ordersChannel.postMessage(cachedOrders);
  // GET-запит не має ініціювати глобальну подію оновлення, щоб уникнути циклів.
  
  return data;
};

// GET: Статистика замовлень (для панелі KPI)
export const getOrderStatisticsAsync = async (): Promise<any> => {
  return apiClient.get(`${ENDPOINT}/statistics`);
};

// POST: Створити замовлення
export const createOrderAsync = async (orderData: Omit<Order, 'id' | 'date' | 'status'>): Promise<Order> => {
  const newOrder = await apiClient.post<any, Order>(ENDPOINT, orderData);
  
  // ✅ ТУТ подія потрібна, бо дані ЗМІНИЛИСЯ
  if (cachedOrders) {
    cachedOrders = [newOrder, ...cachedOrders];
    window.dispatchEvent(new Event('ordersUpdated'));
    ordersChannel.postMessage(cachedOrders);
  }
  
  return newOrder;
};

// PATCH: Оновити тільки статус (згідно з ТЗ)
export const updateOrderStatusAsync = async (id: string, status: Order['status']): Promise<void> => {
  await apiClient.patch(`${ENDPOINT}/${id}/status`, { status });
  
  // ✅ Подія для синхронізації статусу
  if (cachedOrders) {
    cachedOrders = cachedOrders.map(o => o.id === id ? { ...o, status } : o);
    window.dispatchEvent(new Event('ordersUpdated'));
    ordersChannel.postMessage(cachedOrders);
  }
};

// PUT: Оновити замовлення повністю
export const updateOrderAsync = async (order: Order): Promise<void> => {
  await apiClient.put(`${ENDPOINT}/${order.id}`, order);
  
  // ✅ Подія для синхронізації змін
  if (cachedOrders) {
    cachedOrders = cachedOrders.map(o => o.id === order.id ? order : o);
    window.dispatchEvent(new Event('ordersUpdated'));
    ordersChannel.postMessage(cachedOrders);
  }
};

// DELETE: Видалити замовлення
export const deleteOrderAsync = async (id: string): Promise<void> => {
  await apiClient.delete(`${ENDPOINT}/${id}`);
  
  // ✅ Подія для видалення з усіх вкладок
  if (cachedOrders) {
    cachedOrders = cachedOrders.filter(o => o.id !== id);
    window.dispatchEvent(new Event('ordersUpdated'));
    ordersChannel.postMessage(cachedOrders);
  }
};