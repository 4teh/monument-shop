import type { CustomerOrder } from '@/types/models';
import { customerClient } from './client';

/** Returns the code itself when the site only demonstrates the message. */
export const sendPhoneCode = async (phone: string) => (await customerClient.post<{ demoCode?: string }>('/account/codes', { phone })).data.demoCode;
export const loginCustomer = async (phone: string, code: string) => (await customerClient.post<{ token: string }>('/account/login', { phone, code })).data.token;

export const getCustomerOrders = async () => (await customerClient.get<CustomerOrder[]>('/account/orders')).data;
export const sendCustomerMessage = async (orderId: string, text: string) => { await customerClient.post(`/account/orders/${orderId}/messages`, { text }); };
