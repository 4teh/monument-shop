import type { CreateOrderRequest, Order, OrderStatistics, OrderTracking, OrderUpdate } from '@/types/models';
import { apiClient } from './client';

export const getOrders = async () => (await apiClient.get<Order[]>('/orders')).data;
export const getOrderStatistics = async () => (await apiClient.get<OrderStatistics>('/orders/statistics')).data;
export const createOrder = async (order: CreateOrderRequest, idempotencyKey: string) =>
  (await apiClient.post<Order>('/orders', order, { headers: { 'Idempotency-Key': idempotencyKey } })).data;
export const updateOrder = async (id: string, update: OrderUpdate) => (await apiClient.patch<Order>(`/orders/${id}`, update)).data;
export const deleteOrder = async (id: string) => { await apiClient.delete(`/orders/${id}`); };

export const trackOrder = async (number: string, phone: string) =>
  (await apiClient.get<OrderTracking>('/orders/track', { params: { number, phone } })).data;
