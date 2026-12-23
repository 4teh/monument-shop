import { useState } from 'react';
import { deleteOrder } from '@/services/api/orders.api';
import { useOrders, usePlannedOrders } from '@/services/queries';
import { STATUS_LABELS } from '@/features/orders/orderLabels';
import type { Order, OrderStatus } from '@/types/models';
import { useDebounced } from '@/utils/useDebounced';
import { useAdminMutation } from '../hooks/useAdminMutation';
import { useIsAdmin } from '../hooks/useIsAdmin';
import { AdminHeader } from './AdminHeader';
import { EmptyState } from './EmptyState';
import { OrderForm } from './OrderForm';
import { OrdersTable } from './OrdersTable';
import { OrderTimeline } from './OrderTimeline';
import { Pagination } from './Pagination';
import { QueryStatus } from './QueryStatus';
import { SearchField } from './SearchField';

interface ViewProps {
  onEdit: (order: Order) => void;
}

const TableView = ({ onEdit }: ViewProps) => {
  const isAdmin = useIsAdmin();
  const [filter, setFilter] = useState<{ search: string; status?: OrderStatus; page: number }>({ search: '', page: 1 });
  const search = useDebounced(filter.search.trim());
  const orders = useOrders({ ...filter, search: search || undefined });
  const { mutate: remove } = useAdminMutation((order: Order) => deleteOrder(order.id), {
    invalidates: ['orders'],
    errorMessage: 'Не вдалося видалити замовлення',
  });

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <SearchField label="Номер, ім'я або телефон" value={filter.search} onChange={search => setFilter({ ...filter, search, page: 1 })} />
        <select
          aria-label="Статус"
          value={filter.status ?? ''}
          onChange={e => setFilter({ ...filter, status: (e.target.value || undefined) as OrderStatus | undefined, page: 1 })}
          className="border-2 border-gray-200 rounded-lg px-4 py-2 bg-white text-gray-900"
        >
          <option value="">Усі статуси</option>
          {Object.entries(STATUS_LABELS).map(([status, label]) => <option key={status} value={status}>{label}</option>)}
        </select>
      </div>

      {!orders.data && <QueryStatus queries={[orders]} />}
      {orders.data?.totalItems === 0 && <EmptyState icon="📭" title="Замовлень не знайдено" text="Нові замовлення з'являються тут автоматично." />}
      {orders.data && orders.data.totalItems > 0 && (
        <>
          <OrdersTable orders={orders.data.items} actions={{ onEdit, onDelete: isAdmin ? remove : undefined }} />
          <Pagination page={filter.page} totalPages={orders.data.totalPages} onChange={page => setFilter({ ...filter, page })} />
        </>
      )}
    </>
  );
};

const TimelineView = ({ onEdit }: ViewProps) => {
  const orders = usePlannedOrders();
  return orders.data ? <OrderTimeline orders={orders.data} onOrderClick={onEdit} /> : <QueryStatus queries={[orders]} />;
};

const VIEWS = {
  table: { label: '📊 Таблиця', Content: TableView },
  timeline: { label: '📅 Календар', Content: TimelineView },
};
type View = keyof typeof VIEWS;

export const AdminOrders = () => {
  const [view, setView] = useState<View>('table');
  const [edited, setEdited] = useState<Order | null>(null);
  const { Content } = VIEWS[view];

  if (edited) return <OrderForm order={edited} onClose={() => setEdited(null)} />;

  return (
    <div className="space-y-6">
      <AdminHeader title="Замовлення" description="Статуси, дедлайни й нотатки">
        <div className="flex gap-1 bg-gray-50 rounded-lg p-1 border border-gray-200">
          {(Object.keys(VIEWS) as View[]).map(key => (
            <button
              key={key}
              onClick={() => setView(key)}
              aria-pressed={view === key}
              className={`px-4 py-2 rounded-md text-xs font-bold transition-colors ${view === key ? 'bg-white text-teal-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {VIEWS[key].label}
            </button>
          ))}
        </div>
      </AdminHeader>
      <Content onEdit={setEdited} />
    </div>
  );
};
