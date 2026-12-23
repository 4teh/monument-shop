import type { SiteSettings } from '@/types/models';
import { apiClient } from './client';

export const getSettings = async () => (await apiClient.get<SiteSettings>('/settings')).data;

export const updateContactSettings = async ({ phone, email, address, workingHoursWeekdays, workingHoursWeekend }: SiteSettings) => {
  await apiClient.patch('/settings/contact', { phone, email, address, workingHoursWeekdays, workingHoursWeekend });
};

export const updateAboutSettings = async ({ aboutHistory, aboutValues, aboutStats }: SiteSettings) => {
  await apiClient.patch('/settings/about', { aboutHistory, aboutValues, aboutStats });
};

export const updateDeliverySettings = async ({ deliveryMethods, deliveryRates, deliveryNote }: SiteSettings) => {
  await apiClient.patch('/settings/delivery', { deliveryMethods, deliveryRates, deliveryNote });
};

export const updateOrderGuide = async ({ orderSteps, questions }: SiteSettings) => {
  await apiClient.patch('/settings/order-guide', { orderSteps, questions });
};
