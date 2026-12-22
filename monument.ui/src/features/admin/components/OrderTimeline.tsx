import type { Order } from '@/types/models';
import { formatPrice } from '@/utils/format';
import { DeadlineBadge } from './DeadlineBadge';
import { EmptyState } from './EmptyState';
import { StatusBadge } from './StatusBadge';

interface OrderTimelineProps {
  orders: Order[];
  onOrderClick: (order: Order) => void;
}

/** Orders in work grouped by deadline, the nearest first. */
export const OrderTimeline = ({ orders, onOrderClick }: OrderTimelineProps) => {
  const planned = orders.filter(o => o.completionDate && (o.status === 'pending' || o.status === 'inProgress'));
  const groups = [...Map.groupBy(planned, order => order.completionDate!.slice(0, 10))].sort(([a], [b]) => a.localeCompare(b));

  if (groups.length === 0) {
    return <EmptyState icon="📅" title="Планувальник порожній" text="Немає активних замовлень зі встановленими дедлайнами." />;
  }

  return (
    <div className="space-y-8">
      {groups.map(([date, dateOrders]) => (
        <section key={date} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex flex-wrap items-center gap-3 mb-5 pb-3 border-b-2 border-gray-100">
            <h3 className="font-bold text-gray-900">
              📅 {new Date(date).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}
            </h3>
            <DeadlineBadge order={dateOrders[0]} />
            <span className="ml-auto text-sm font-bold text-gray-500">Замовлень: {dateOrders.length}</span>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {dateOrders.map(order => (
              <button
                key={order.id}
                onClick={() => onOrderClick(order)}
                className="text-left rounded-xl p-5 border border-gray-200 hover:shadow-lg hover:border-teal-300 transition-all space-y-3 text-sm"
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="font-bold text-gray-900 text-base leading-tight">{order.productName}</span>
                  <StatusBadge status={order.status} />
                </span>
                <span className="block text-gray-600">{order.customerName}, {order.customerPhone}</span>
                <span className="flex justify-between pt-3 border-t border-gray-100">
                  <span className="font-mono text-gray-500">{order.number}</span>
                  <span className="font-black text-gray-900">{order.quantity} шт., {formatPrice(order.totalPrice)}</span>
                </span>
                {order.notes && <span className="block bg-yellow-50 p-3 rounded-lg text-gray-700 line-clamp-3">{order.notes}</span>}
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
