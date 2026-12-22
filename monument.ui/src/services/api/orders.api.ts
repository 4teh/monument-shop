// src/services/api/orders.api.ts
import { apiClient } from './api.client';
import type { CreateOrderRequest, Order, OrderStatistics, OrderTracking } from '@/types/models';

const ENDPOINT = '/orders';

// ============================================================================
// 1. СИНХРОНІЗАЦІЯ МІЖ ВКЛАДКАМИ (BroadcastChannel)
// ============================================================================
// Мета: Забезпечити миттєве оновлення списку замовлень у всіх відкритих вкладках 
// адмінки (наприклад, якщо менеджер змінив статус в одній вкладці, інша це одразу побачить).

const ordersChannel = new BroadcastChannel('orders_sync_channel');

// Локальний кеш у пам'яті. Дозволяє компонентам миттєво рендерити дані (Optimistic UI),
// не чекаючи відповіді від сервера при переході між сторінками.
let cachedOrders: Order[] | null = null;

// Слухач подій з інших вкладок
ordersChannel.onmessage = (event) => {
  cachedOrders = event.data;
  window.dispatchEvent(new Event('ordersUpdated')); // Сигнал для React-компонентів перемалювати UI
};

// Миттєве отримання даних з кешу (використовується для ініціалізації useState)
export const getOrdersCached = (): Order[] | null => cachedOrders;


// ============================================================================
// 2. HTTP-ЗАПИТИ (CRUD)
// ============================================================================

// GET: Отримати замовлення (з опціональною фільтрацією по статусу)
export const getOrdersAsync = async (status?: string): Promise<Order[]> => {
  // Пояснення: Фільтрацію делеговано бекенду. Фронтенд просто передає параметр у URL.
  const url = status ? `${ENDPOINT}?status=${status}` : ENDPOINT;
  const data = await apiClient.get<unknown, Order[]>(url);
  
  // Тихо оновлюємо кеш. 
  // Жодних подій (dispatchEvent) тут не викликається, щоб уникнути нескінченної петлі запитів.
  cachedOrders = data;
  
  return data;
};

// GET: Отримати статистику (наприклад, для дашборду/KPI)
export const getOrderStatisticsAsync = async (): Promise<OrderStatistics> => {
  // Пояснення: Агрегацію даних (підрахунок сум, кількості) має робити база даних (MongoDB),
  // а не фронтенд. Тому ми просто робимо запит на спеціальний ендпоінт.
  return apiClient.get(`${ENDPOINT}/statistics`);
};

// POST: Створити нове замовлення
export const createOrderAsync = async (orderData: CreateOrderRequest): Promise<Order> => {
  // Сервер створить замовлення, призначить йому ID, дату (date) та початковий статус (наприклад, 'new')
  const newOrder = await apiClient.post<unknown, Order>(ENDPOINT, orderData);
  
  // Пояснення: Мутація даних пройшла успішно. Оновлюємо кеш та сповіщаємо всі компоненти і вкладки.
  if (cachedOrders) {
    cachedOrders = [newOrder, ...cachedOrders]; // Додаємо нове замовлення на початок списку
    window.dispatchEvent(new Event('ordersUpdated'));
    ordersChannel.postMessage(cachedOrders);
  }
  
  return newOrder;
};

// GET: Статус замовлення для клієнта (за номером і телефоном)
export const trackOrderAsync = async (number: string, phone: string): Promise<OrderTracking> => {
  return apiClient.get(`${ENDPOINT}/track`, { params: { number, phone } });
};

// PATCH: Оновити ТІЛЬКИ статус замовлення (Легкий запит)
export const updateOrderStatusAsync = async (id: string, status: Order['status']): Promise<void> => {
  // Пояснення: Використовуємо PATCH замість PUT, щоб не ганяти по мережі весь об'єкт 
  // замовлення (з усіма товарами), коли треба змінити лише одне слово.
  await apiClient.patch(`${ENDPOINT}/${id}/status`, { status });
  
  if (cachedOrders) {
    cachedOrders = cachedOrders.map(o => o.id === id ? { ...o, status } : o);
    window.dispatchEvent(new Event('ordersUpdated'));
    ordersChannel.postMessage(cachedOrders);
  }
};

// PUT: Повне оновлення замовлення (Деталі, нотатки, товари)
export const updateOrderAsync = async (order: Order): Promise<void> => {
  // Відправляємо весь об'єкт на сервер для повної заміни (ReplaceOne в MongoDB)
  await apiClient.put(`${ENDPOINT}/${order.id}`, order);
  
  if (cachedOrders) {
    cachedOrders = cachedOrders.map(o => o.id === order.id ? order : o);
    window.dispatchEvent(new Event('ordersUpdated'));
    ordersChannel.postMessage(cachedOrders);
  }
};

// DELETE: Видалити замовлення
export const deleteOrderAsync = async (id: string): Promise<void> => {
  await apiClient.delete(`${ENDPOINT}/${id}`);
  
  if (cachedOrders) {
    cachedOrders = cachedOrders.filter(o => o.id !== id);
    window.dispatchEvent(new Event('ordersUpdated'));
    ordersChannel.postMessage(cachedOrders);
  }
};