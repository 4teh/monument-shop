import type { Order } from '@/types/models';

/** What the staff has to do with the order now. A refund has its own badge, see PaymentBadge. */
export const getNextStep = (order: Order) => {
  if (order.status === 'pending') {
    if (order.paymentStatus === 'paid') return 'Оплачено, беріть у роботу';
    if (order.paymentStatus) return 'Чекаємо на оплату';
    return 'Зателефонуйте клієнту';
  }
  if (order.status === 'inProgress' && !order.completionDate) return 'Вкажіть дедлайн';
  return undefined;
};
