import { useOrders, useOrderStatistics } from '@/services/queries';
import { formatPrice } from '@/utils/format';
import { AdminHeader } from './AdminHeader';
import { EmptyState } from './EmptyState';
import { Kpi, KpiBar } from './Kpi';
import { OrdersTable } from './OrdersTable';
import { QueryStatus } from './QueryStatus';

const RECENT_COUNT = 10;

export const AdminStatistics = () => {
  const statistics = useOrderStatistics();
  const orders = useOrders({ pageSize: RECENT_COUNT });

  if (!statistics.data || !orders.data) return <QueryStatus queries={[statistics, orders]} />;

  const { totalRevenue, totalOrders, pendingOrders, inProgressOrders } = statistics.data;

  return (
    <div className="space-y-6">
      <AdminHeader title="Статистика" />
      <KpiBar>
        <Kpi label="Дохід за виконані" value={formatPrice(totalRevenue)} />
        <Kpi label="Усього замовлень" value={totalOrders} />
        <Kpi label="Очікують" value={pendingOrders} />
        <Kpi label="В роботі" value={inProgressOrders} />
      </KpiBar>

      <h2 className="text-lg font-semibold text-slate-900">Останні замовлення</h2>
      {orders.data.items.length > 0
        ? <OrdersTable orders={orders.data.items} />
        : <EmptyState title="Замовлень поки немає" />}
    </div>
  );
};
