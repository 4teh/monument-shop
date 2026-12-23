import { Link } from 'react-router-dom';
import { useOrders, useOrderStatistics } from '@/services/queries';
import { formatPrice } from '@/utils/format';
import { AdminHeader } from './AdminHeader';
import { EmptyState } from './EmptyState';
import { Kpi, KpiBar } from './Kpi';
import { OrdersTable } from './OrdersTable';
import { QueryStatus } from './QueryStatus';
import { SalesChart } from './SalesChart';

const RECENT_COUNT = 5;

export const AdminStatistics = () => {
  const statistics = useOrderStatistics();
  const orders = useOrders({ pageSize: RECENT_COUNT });

  if (!statistics.data || !orders.data) return <QueryStatus queries={[statistics, orders]} />;

  const { totalRevenue, paidOnline, pendingOrders, inProgressOrders, lastDays } = statistics.data;

  return (
    <div className="space-y-6">
      <AdminHeader title="Статистика" />
      <KpiBar>
        <Kpi label="Дохід за виконані" value={formatPrice(totalRevenue)} />
        <Kpi label="Оплачено онлайн" value={formatPrice(paidOnline)} />
        <Kpi label="Нові замовлення" value={pendingOrders} />
        <Kpi label="В роботі" value={inProgressOrders} />
      </KpiBar>

      <SalesChart days={lastDays} />

      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold text-slate-900">Останні замовлення</h2>
        <Link to="?tab=orders" replace className="text-sm text-gold-dark hover:underline">Усі замовлення</Link>
      </div>
      {orders.data.items.length > 0
        ? <OrdersTable orders={orders.data.items} />
        : <EmptyState title="Замовлень поки немає" />}
    </div>
  );
};
