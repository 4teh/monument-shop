import type { DeliveryType, Order, PaymentMethod } from '@/types/models';

export const DELIVERY_LABELS: Record<DeliveryType, string> = {
  pickup: 'Самовивіз із майстерні',
  delivery: 'Доставка',
  deliveryWithInstallation: 'Доставка з монтажем',
};

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cash: 'Готівкою при отриманні',
  bankTransfer: 'Переказ за рахунком',
};

export const STATUS_LABELS: Record<Order['status'], string> = {
  pending: 'Очікує підтвердження',
  inProgress: 'Виготовляється',
  completed: 'Виконано',
  cancelled: 'Скасовано',
};
