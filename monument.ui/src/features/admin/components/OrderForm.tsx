import { useState, type ReactNode } from 'react';
import { Input } from '@/components/shared/Input';
import { DELIVERY_LABELS, isClosed, PAYMENT_LABELS, STAGE_LABELS, STAGES, STATUS_LABELS } from '@/features/orders/orderLabels';
import { PaymentBadge } from '@/features/payments/PaymentBadge';
import { PAYMENT_STATUS_LABELS } from '@/features/payments/paymentLabels';
import { updateOrder } from '@/services/api/orders.api';
import type { Order, OrderStatus, OrderUpdate, ProductionStage } from '@/types/models';
import { formatDateTime, formatPrice, phoneHref } from '@/utils/format';
import { getFieldErrors } from '@/utils/apiError';
import { useAdminMutation } from '../hooks/useAdminMutation';
import { DateField } from './DateField';
import { FormCard } from './FormCard';

const Detail = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <dt className="text-slate-500 mb-0.5">{label}</dt>
    <dd className="text-slate-900 whitespace-pre-line">{children}</dd>
  </div>
);

const linkClass = 'text-gold-dark hover:underline';

export const OrderForm = ({ order, onClose }: { order: Order; onClose: () => void }) => {
  const [form, setForm] = useState<OrderUpdate>({
    status: order.status,
    completionDate: order.completionDate,
    stage: order.stages.at(-1)?.stage,
    notes: order.notes,
  });
  const { mutate: save, error, isPending } = useAdminMutation(() => updateOrder(order.id, form), {
    invalidates: ['orders'],
    errorMessage: 'Не вдалося зберегти замовлення',
    onSuccess: onClose,
  });

  const handleSubmit = () => {
    const isClosing = isClosed(form.status) && form.status !== order.status;
    if (!isClosing || window.confirm(`Статус «${STATUS_LABELS[form.status]}» остаточний, змінити його потім не можна. Зберегти?`)) save();
  };

  // Orders created before the cart existed have no item list.
  const items = order.items.length > 0
    ? order.items
    : [{ productId: order.id, productName: order.productName, quantity: order.quantity, price: order.totalPrice / order.quantity }];

  return (
    <FormCard title={`Замовлення ${order.number}`} isSaving={isPending} onSubmit={handleSubmit} onCancel={onClose}>
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="space-y-8 text-sm">
          <dl className="grid sm:grid-cols-2 gap-4">
            <Detail label="Клієнт">{order.customerName}</Detail>
            <Detail label="Телефон"><a href={phoneHref(order.customerPhone)} className={linkClass}>{order.customerPhone}</a></Detail>
            {order.customerEmail && <Detail label="Email"><a href={`mailto:${order.customerEmail}`} className={linkClass}>{order.customerEmail}</a></Detail>}
            {order.deliveryType && <Detail label="Отримання">{DELIVERY_LABELS[order.deliveryType]}</Detail>}
            {order.deliveryAddress && <Detail label="Адреса">{order.deliveryAddress}</Detail>}
            {order.paymentMethod && <Detail label="Оплата">{PAYMENT_LABELS[order.paymentMethod]}</Detail>}
            {order.customerComment && <Detail label="Коментар клієнта">{order.customerComment}</Detail>}
          </dl>

          {order.payments.length > 0 && (
            <div>
              <div className="mb-2 flex items-center justify-between gap-4">
                <h2 className="font-medium text-slate-900">Онлайн-платежі</h2>
                <PaymentBadge order={order} />
              </div>
              <ul className="space-y-2">
                {order.payments.map(payment => (
                  <li key={payment.id} className="flex flex-wrap justify-between gap-x-4 text-slate-600">
                    <span>{formatDateTime(payment.completedAt ?? payment.createdAt)}, {PAYMENT_STATUS_LABELS[payment.status].toLowerCase()}</span>
                    <span className="tabular-nums">{formatPrice(payment.amount)}</span>
                    {payment.transactionId && <span className="w-full break-all font-mono text-xs text-slate-500">{payment.transactionId}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <ul className="space-y-2">
              {items.map(item => (
                <li key={item.productId} className="flex justify-between gap-4">
                  <span className="text-slate-900">{item.productName} × {item.quantity}</span>
                  <span className="text-slate-600 whitespace-nowrap">{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <p className="flex justify-between mt-3 pt-3 border-t border-slate-200 text-lg font-semibold text-slate-900">
              <span>Разом</span> <span>{formatPrice(order.totalPrice)}</span>
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <Input as="select" label="Статус замовлення" disabled={isClosed(order.status)} value={form.status} onChange={e => setForm({ ...form, status: e.target.value as OrderStatus })}>
            {Object.entries(STATUS_LABELS).map(([status, label]) => <option key={status} value={status}>{label}</option>)}
          </Input>
          <Input as="select" label="Етап виготовлення" value={form.stage ?? ''} onChange={e => setForm({ ...form, stage: (e.target.value || undefined) as ProductionStage | undefined })}>
            <option value="">Ще не почато</option>
            {STAGES.map(stage => <option key={stage} value={stage}>{STAGE_LABELS[stage]}</option>)}
          </Input>
          <DateField
            label="Дедлайн (клієнт бачить як дату готовності)"
            value={form.completionDate?.slice(0, 10) ?? ''}
            onChange={day => setForm({ ...form, completionDate: day ? `${day}T00:00:00Z` : undefined })}
          />
          <Input as="textarea" label="Нотатки для майстра" maxLength={2000} className="h-32 resize-y" error={getFieldErrors(error).notes} value={form.notes ?? ''} onChange={e => setForm({ ...form, notes: e.target.value })} />
        </div>
      </div>
    </FormCard>
  );
};
