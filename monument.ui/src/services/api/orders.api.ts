import type { CreateOrderRequest, MessageDraft, Order, OrderQuery, OrderStatistics, OrderTracking, OrderUpdate, Page } from '@/types/models';
import { apiClient } from './client';
import { messageForm } from './messageForm';

export const getOrders = async (query: OrderQuery) => (await apiClient.get<Page<Order>>('/orders', { params: query })).data;
export const getOrder = async (id: string) => (await apiClient.get<Order>(`/orders/${id}`)).data;
export const getPlannedOrders = async () => (await apiClient.get<Order[]>('/orders/planned')).data;
export const getOrderStatistics = async () => (await apiClient.get<OrderStatistics>('/orders/statistics')).data;
export const createOrder = async (order: CreateOrderRequest, idempotencyKey: string) =>
  (await apiClient.post<OrderTracking>('/orders', order, { headers: { 'Idempotency-Key': idempotencyKey } })).data;
export const updateOrder = async (id: string, update: OrderUpdate) => (await apiClient.put<Order>(`/orders/${id}`, update)).data;
export const deleteOrder = async (id: string) => { await apiClient.delete(`/orders/${id}`); };

export const sendOrderFiles = async (id: string, draft: MessageDraft) => {
  await apiClient.post(`/orders/${id}/files`, messageForm(draft), { timeout: 120_000 });
};
export const getOrderFile = async (id: string, fileId: string) => (await apiClient.get<Blob>(`/orders/${id}/files/${fileId}`, { responseType: 'blob' })).data;
export const sendOrderReply = async (id: string, text: string) => { await apiClient.post(`/orders/${id}/messages`, { text }); };
/** The count says which messages were on the screen. */
export const markOrderMessagesAsRead = async (id: string, count: number) => { await apiClient.patch(`/orders/${id}/messages/read`, { count }); };
