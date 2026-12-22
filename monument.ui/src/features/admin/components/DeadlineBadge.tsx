import { Badge } from '@/components/shared/Badge';
import type { Order } from '@/types/models';
import { daysUntil } from '../utils/deadline';

const SOON_DAYS = 3;
const className = 'text-[11px] whitespace-nowrap';

export const DeadlineBadge = ({ order }: { order: Order }) => {
  if (order.status === 'completed' || order.status === 'cancelled') return null;
  if (!order.completionDate) return <span className="text-gray-400 italic text-xs">Не вказано</span>;

  const days = daysUntil(order.completionDate);
  if (days < 0) return <Badge variant="red" className={className}>⚠️ Прострочено на {-days} дн.</Badge>;
  if (days === 0) return <Badge variant="orange" className={className}>🔥 Сьогодні</Badge>;
  return <Badge variant={days <= SOON_DAYS ? 'orange' : 'green'} className={className}>⏳ Залишилось {days} дн.</Badge>;
};
