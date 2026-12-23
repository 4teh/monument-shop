import type { FakePaymentScenario, Payment, PaymentMethod } from '@/types/models';
import { apiClient } from './client';

export const getPaymentMethods = async () => (await apiClient.get<PaymentMethod[]>('/payments/methods')).data;
export const getPayment = async (id: string) => (await apiClient.get<Payment>(`/payments/${id}`)).data;

/** Returns the address of the page where the customer pays. */
export const startPayment = async (number: string, phone: string) =>
  (await apiClient.post<{ url: string }>('/payments', { number, phone })).data.url;

export const chargeFakePayment = async (id: string, scenario: FakePaymentScenario) => {
  await apiClient.post(`/payments/${id}/fake-charge`, { scenario });
};
