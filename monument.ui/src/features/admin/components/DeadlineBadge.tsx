import { Badge } from '@/components/shared/Badge';
import type { Order } from '@/types/models';
import { daysUntil } from '../utils/deadline';

const SOON_DAYS = 3;

export const DeadlineBadge = ({ order }: { order: Order }) => {
  if (order.status === 'completed' || order.status === 'cancelled') return null;
  if (!order.completionDate) return <span className="text-slate-500">Не вказано</span>;

  const days = daysUntil(order.completionDate);
  if (days < 0) return <Badge variant="red">Прострочено на {-days} дн.</Badge>;
  if (days === 0) return <Badge variant="orange">Сьогодні</Badge>;
  return <Badge variant={days <= SOON_DAYS ? 'orange' : 'gray'}>Через {days} дн.</Badge>;
};
