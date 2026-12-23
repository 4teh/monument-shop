import { Badge } from '@/components/shared/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/shared/Table';
import { PaymentBadge } from '@/features/payments/PaymentBadge';
import type { Order } from '@/types/models';
import { formatDate, formatPrice } from '@/utils/format';
import { DeadlineBadge } from './DeadlineBadge';
import { NextStep } from './NextStep';
import { RowActions } from './RowActions';
import { StatusBadge } from './StatusBadge';

interface OrdersTableProps {
  orders: Order[];
  /** Without actions the table is read-only. */
  actions?: { onEdit: (order: Order) => void; onDelete?: (order: Order) => void };
}

const noteClass = 'text-slate-500 text-xs mt-1 whitespace-nowrap';

export const OrdersTable = ({ orders, actions }: OrdersTableProps) => (
  <Table>
    <TableHeader>
      <TableHead>Замовлення</TableHead>
      <TableHead>Клієнт</TableHead>
      <TableHead>Товар</TableHead>
      <TableHead>Сума</TableHead>
      <TableHead>Дедлайн</TableHead>
      <TableHead>Статус</TableHead>
      {actions && <TableHead className="text-right">Дії</TableHead>}
    </TableHeader>
    <TableBody>
      {orders.map(order => (
        <TableRow key={order.id}>
          <TableCell>
            <div className="text-slate-900 font-medium">{formatDate(order.date)}</div>
            <div className={`${noteClass} font-mono`}>{order.number}</div>
          </TableCell>
          <TableCell>
            <div className="text-slate-900 font-medium">{order.customerName}</div>
            <div className={`${noteClass} font-mono`}>{order.customerPhone}</div>
          </TableCell>
          <TableCell>
            <div className="text-slate-900 font-medium">{order.productName}</div>
            <div className={noteClass}>{order.quantity} шт.</div>
          </TableCell>
          <TableCell className="tabular-nums text-slate-900 whitespace-nowrap">
            <div>{formatPrice(order.totalPrice)}</div>
            <PaymentBadge order={order} />
          </TableCell>
          <TableCell><DeadlineBadge order={order} /></TableCell>
          <TableCell>
            <StatusBadge status={order.status} />
            <NextStep order={order} />
            {order.hasUnreadMessage && <div className="mt-1"><Badge variant="yellow">Нове повідомлення</Badge></div>}
          </TableCell>
          {actions && (
            <TableCell>
              <RowActions
                onEdit={() => actions.onEdit(order)}
                onDelete={actions.onDelete && (() => actions.onDelete?.(order))}
                deleteBlockedReason={order.paymentStatus === 'paid' ? 'Оплачене замовлення не можна видалити' : undefined}
                confirmText={`Видалити замовлення ${order.number}?`}
              />
            </TableCell>
          )}
        </TableRow>
      ))}
    </TableBody>
  </Table>
);
