import type { ContactMessage, MessageInput, MessageStatistics, Page, PageQuery } from '@/types/models';
import { apiClient } from './client';

export const getMessages = async (query: PageQuery) => (await apiClient.get<Page<ContactMessage>>('/messages', { params: query })).data;
export const getMessageStatistics = async () => (await apiClient.get<MessageStatistics>('/messages/statistics')).data;
export const sendMessage = async (message: MessageInput) => { await apiClient.post('/messages', message); };
export const markMessageAsRead = async (id: string, isRead: boolean) => { await apiClient.patch(`/messages/${id}/read`, { isRead }); };
export const markMessageAsReplied = async (id: string) => { await apiClient.patch(`/messages/${id}/replied`); };
export const updateMessageNotes = async (id: string, notes: string) => { await apiClient.patch(`/messages/${id}/notes`, { notes }); };
export const deleteMessage = async (id: string) => { await apiClient.delete(`/messages/${id}`); };
