import { Badge } from '@/components/shared/Badge';
import { STATUS_LABELS, STATUS_VARIANTS } from '@/features/orders/orderLabels';
import type { OrderStatus } from '@/types/models';

export const StatusBadge = ({ status }: { status: OrderStatus }) => (
  <Badge variant={STATUS_VARIANTS[status]}>{STATUS_LABELS[status]}</Badge>
);
