import { useState } from 'react';
import { deleteOrder } from '@/services/api/orders.api';
import { useOrders } from '@/services/queries';
import type { Order } from '@/types/models';
import { useAdminMutation } from '../hooks/useAdminMutation';
import { AdminHeader } from './AdminHeader';
import { EmptyState } from './EmptyState';
import { OrderForm } from './OrderForm';
import { OrdersTable } from './OrdersTable';
import { OrderTimeline } from './OrderTimeline';
import { QueryStatus } from './QueryStatus';

const VIEWS = { table: '📊 Таблиця', timeline: '📅 Календар' };
type View = keyof typeof VIEWS;

export const AdminOrders = () => {
  const orders = useOrders();
  const [view, setView] = useState<View>('table');
  const [edited, setEdited] = useState<Order | null>(null);
  const { mutate: remove } = useAdminMutation((order: Order) => deleteOrder(order.id), {
    invalidates: ['orders'],
    errorMessage: 'Не вдалося видалити замовлення',
  });

  if (!orders.data) return <QueryStatus queries={[orders]} />;
  if (edited) return <OrderForm order={edited} onClose={() => setEdited(null)} />;

  return (
    <div className="space-y-6">
      <AdminHeader title="Замовлення" description={`Всього: ${orders.data.length}`}>
        <div className="flex gap-1 bg-gray-50 rounded-lg p-1 border border-gray-200">
          {(Object.keys(VIEWS) as View[]).map(key => (
            <button
              key={key}
              onClick={() => setView(key)}
              aria-pressed={view === key}
              className={`px-4 py-2 rounded-md text-xs font-bold transition-colors ${view === key ? 'bg-white text-teal-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {VIEWS[key]}
            </button>
          ))}
        </div>
      </AdminHeader>

      {orders.data.length === 0 && (
        <EmptyState icon="📭" title="Замовлень поки немає" text="Коли клієнт оформить замовлення на сайті, воно з'явиться тут автоматично." />
      )}
      {orders.data.length > 0 && view === 'table' && <OrdersTable orders={orders.data} actions={{ onEdit: setEdited, onDelete: remove }} />}
      {orders.data.length > 0 && view === 'timeline' && <OrderTimeline orders={orders.data} onOrderClick={setEdited} />}
    </div>
  );
};
