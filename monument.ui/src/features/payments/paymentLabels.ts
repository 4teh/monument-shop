import type { BadgeVariant } from '@/components/shared/Badge';
import type { OrderTracking, PaymentStatus } from '@/types/models';

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'Не оплачено',
  paid: 'Оплачено',
  failed: 'Оплата не пройшла',
};

export const PAYMENT_STATUS_VARIANTS: Record<PaymentStatus, BadgeVariant> = {
  pending: 'gray',
  paid: 'green',
  failed: 'red',
};

/** Empty when there is nothing to show: the order is not paid online or was cancelled before the payment. */
export const getShownPayment = ({ status, paymentStatus }: OrderTracking) =>
  status === 'cancelled' && paymentStatus !== 'paid' ? undefined : paymentStatus;

/** The order was cancelled after the customer had paid. */
export const needsRefund = ({ status, paymentStatus }: OrderTracking) => status === 'cancelled' && paymentStatus === 'paid';
