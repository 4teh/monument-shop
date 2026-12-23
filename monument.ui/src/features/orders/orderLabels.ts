import type { DeliveryType, OrderStatus, PaymentMethod } from '@/types/models';

export const DELIVERY_LABELS: Record<DeliveryType, string> = {
  pickup: 'Самовивіз із майстерні',
  delivery: 'Доставка',
  deliveryWithInstallation: 'Доставка з монтажем',
};

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cash: 'Готівкою при отриманні',
  bankTransfer: 'Переказ за рахунком',
  online: 'Карткою онлайн',
};

/** Wording for customers. */
export const TRACKING_LABELS: Record<OrderStatus, string> = {
  pending: 'Очікує підтвердження',
  inProgress: 'Виготовляється',
  completed: 'Виконано',
  cancelled: 'Скасовано',
};

/** Wording for staff. */
export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Очікує',
  inProgress: 'В роботі',
  completed: 'Завершено',
  cancelled: 'Скасовано',
};

/** The API does not let such an order change its status any more. */
export const isClosed = (status: OrderStatus) => status === 'completed' || status === 'cancelled';

export const STATUS_VARIANTS = {
  pending: 'yellow',
  inProgress: 'blue',
  completed: 'green',
  cancelled: 'red',
} as const satisfies Record<OrderStatus, string>;
