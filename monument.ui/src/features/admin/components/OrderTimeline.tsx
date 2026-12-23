import type { Order } from '@/types/models';
import { formatPrice } from '@/utils/format';
import { DeadlineBadge } from './DeadlineBadge';
import { EmptyState } from './EmptyState';
import { StatusBadge } from './StatusBadge';

interface OrderTimelineProps {
  orders: Order[];
  onOrderClick: (order: Order) => void;
}

/** Orders grouped by deadline. */
export const OrderTimeline = ({ orders, onOrderClick }: OrderTimelineProps) => {
  const groups = [...Map.groupBy(orders, order => order.completionDate!.slice(0, 10))];

  if (groups.length === 0) {
    return <EmptyState title="Запланованих замовлень немає" text="Тут з'являються активні замовлення з дедлайном." />;
  }

  return (
    <div className="space-y-8">
      {groups.map(([date, dateOrders]) => (
        <section key={date} className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-semibold text-slate-900">
              {new Date(date).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}
            </h2>
            <DeadlineBadge order={dateOrders[0]} />
            <span className="ml-auto text-sm text-slate-500">Замовлень: {dateOrders.length}</span>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {dateOrders.map(order => (
              <button
                key={order.id}
                onClick={() => onOrderClick(order)}
                className="rounded-lg border border-slate-200 bg-white p-4 text-left transition-colors hover:border-gold space-y-3 text-sm"
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="font-medium text-slate-900">{order.productName}</span>
                  <StatusBadge status={order.status} />
                </span>
                <span className="block text-slate-600">{order.customerName}, {order.customerPhone}</span>
                <span className="flex justify-between pt-3 border-t border-slate-100">
                  <span className="font-mono text-slate-500">{order.number}</span>
                  <span className="font-semibold text-slate-900">{order.quantity} шт., {formatPrice(order.totalPrice)}</span>
                </span>
                {order.notes && <span className="block text-slate-500 line-clamp-3">{order.notes}</span>}
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
