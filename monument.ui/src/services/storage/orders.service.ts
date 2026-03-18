// src/services/orders.service.ts
import { readData, writeData, STORAGE_KEYS } from './storage.core';

// Інтерфейс замовлення зберігаємо поруч із логікою замовлень
export interface Order {
  id: string;
  productId: number;
  productName: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  quantity: number;
  price: number;
  totalPrice: number;
  date: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  completionDate?: string;
  notes?: string;
}

export const getOrders = () => readData<Order[]>(STORAGE_KEYS.ORDERS, []);

export const saveOrders = (orders: Order[]) => writeData(STORAGE_KEYS.ORDERS, orders);

export const addOrder = (order: Omit<Order, 'id' | 'date' | 'status'>) => {
  const newOrder: Order = {
    ...order,
    id: `ORD-${Date.now()}`,
    date: new Date().toISOString(),
    status: 'pending',
  };
  saveOrders([...getOrders(), newOrder]);
};

export const updateOrderStatus = (id: string, status: Order['status']) => {
  saveOrders(getOrders().map(o => o.id === id ? { ...o, status } : o));
};

export const updateOrder = (id: string, updates: Partial<Order>) => {
  saveOrders(getOrders().map(o => o.id === id ? { ...o, ...updates } : o));
};

export const deleteOrder = (id: string) => {
  saveOrders(getOrders().filter(o => o.id !== id));
};