import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/shared/Table';
import type { Order } from '@/types/models';
import { formatDate, formatPrice } from '@/utils/format';
import { DeadlineBadge } from './DeadlineBadge';
import { RowActions } from './RowActions';
import { StatusBadge } from './StatusBadge';

interface OrdersTableProps {
  orders: Order[];
  /** Without actions the table is read-only. */
  actions?: { onEdit: (order: Order) => void; onDelete?: (order: Order) => void };
}

const noteClass = 'text-gray-500 text-xs mt-1';

export const OrdersTable = ({ orders, actions }: OrdersTableProps) => (
  <Table>
    <TableHeader>
      <TableHead>Дата / Номер</TableHead>
      <TableHead>Клієнт</TableHead>
      <TableHead>Товар</TableHead>
      <TableHead>Сума</TableHead>
      <TableHead>Дедлайн</TableHead>
      <TableHead>Статус</TableHead>
      {actions && <TableHead className="text-center">Дії</TableHead>}
    </TableHeader>
    <TableBody>
      {orders.map(order => (
        <TableRow key={order.id}>
          <TableCell>
            <div className="text-gray-900 font-bold">{formatDate(order.date)}</div>
            <div className={`${noteClass} font-mono`}>{order.number}</div>
          </TableCell>
          <TableCell>
            <div className="text-gray-900 font-bold">{order.customerName}</div>
            <div className={`${noteClass} font-mono`}>{order.customerPhone}</div>
          </TableCell>
          <TableCell>
            <div className="text-gray-900 font-medium">{order.productName}</div>
            <div className={noteClass}>{order.quantity} шт.</div>
          </TableCell>
          <TableCell className="text-teal-700 font-black text-base whitespace-nowrap">{formatPrice(order.totalPrice)}</TableCell>
          <TableCell><DeadlineBadge order={order} /></TableCell>
          <TableCell><StatusBadge status={order.status} /></TableCell>
          {actions && (
            <TableCell>
              <RowActions onEdit={() => actions.onEdit(order)} onDelete={actions.onDelete && (() => actions.onDelete?.(order))} confirmText={`Видалити замовлення ${order.number}?`} />
            </TableCell>
          )}
        </TableRow>
      ))}
    </TableBody>
  </Table>
);
