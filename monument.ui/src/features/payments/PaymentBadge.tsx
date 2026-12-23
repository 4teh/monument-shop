import { Badge } from '@/components/shared/Badge';
import type { OrderTracking } from '@/types/models';
import { getShownPayment, needsRefund, PAYMENT_STATUS_LABELS, PAYMENT_STATUS_VARIANTS } from './paymentLabels';

/** Wording for staff. */
export const PaymentBadge = ({ order }: { order: OrderTracking }) => {
  const payment = getShownPayment(order);
  if (!payment) return null;
  if (needsRefund(order)) return <Badge variant="red">Повернути кошти</Badge>;
  return <Badge variant={PAYMENT_STATUS_VARIANTS[payment]}>{PAYMENT_STATUS_LABELS[payment]}</Badge>;
};
