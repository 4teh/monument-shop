import { useOrders, useOrderStatistics } from '@/services/queries';
import { formatPrice } from '@/utils/format';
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
      <KpiBar>
        <Kpi icon="💰" label="Дохід (виконано)" value={formatPrice(totalRevenue)} valueClass="text-green-600" />
        <Kpi icon="📦" label="Всі замовлення" value={totalOrders} />
        <Kpi icon="⚠️" label="Потребують уваги" value={`${pendingOrders} нових • ${inProgressOrders} в роботі`} valueClass="text-yellow-700" />
      </KpiBar>

      <h2 className="text-xl font-bold text-gray-800">Останні замовлення</h2>
      {orders.data.items.length > 0
        ? <OrdersTable orders={orders.data.items} />
        : <EmptyState icon="📭" title="Замовлень поки немає" />}
    </div>
  );
};
