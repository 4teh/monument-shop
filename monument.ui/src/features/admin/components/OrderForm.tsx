import { useState, type ReactNode } from 'react';
import { Input } from '@/components/shared/Input';
import { DELIVERY_LABELS, isClosed, PAYMENT_LABELS, STATUS_LABELS } from '@/features/orders/orderLabels';
import { updateOrder } from '@/services/api/orders.api';
import type { Order, OrderStatus, OrderUpdate } from '@/types/models';
import { formatPrice, phoneHref } from '@/utils/format';
import { getFieldErrors } from '@/utils/apiError';
import { useAdminMutation } from '../hooks/useAdminMutation';
import { FormCard } from './FormCard';

const Detail = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <dt className="text-gray-500 mb-0.5">{label}</dt>
    <dd className="font-bold text-gray-800 whitespace-pre-line">{children}</dd>
  </div>
);

const linkClass = 'text-teal-700 hover:underline';

export const OrderForm = ({ order, onClose }: { order: Order; onClose: () => void }) => {
  const [form, setForm] = useState<OrderUpdate>({
    status: order.status,
    completionDate: order.completionDate,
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
    <FormCard title={`📋 Замовлення ${order.number}`} isSaving={isPending} onSubmit={handleSubmit} onCancel={onClose}>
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

          <div>
            <ul className="space-y-2">
              {items.map(item => (
                <li key={item.productId} className="flex justify-between gap-4">
                  <span className="font-bold text-gray-800">{item.productName} × {item.quantity}</span>
                  <span className="text-gray-600 whitespace-nowrap">{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <p className="flex justify-between mt-3 pt-3 border-t border-gray-200 text-lg font-black text-gray-900">
              <span>Разом</span> <span>{formatPrice(order.totalPrice)}</span>
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <Input as="select" label="Статус замовлення" disabled={isClosed(order.status)} value={form.status} onChange={e => setForm({ ...form, status: e.target.value as OrderStatus })}>
            {Object.entries(STATUS_LABELS).map(([status, label]) => <option key={status} value={status}>{label}</option>)}
          </Input>
          <Input
            type="date"
            label="Дедлайн (дата виготовлення)"
            value={form.completionDate?.slice(0, 10) ?? ''}
            onChange={e => setForm({ ...form, completionDate: e.target.value ? `${e.target.value}T00:00:00Z` : undefined })}
          />
          <Input as="textarea" label="Нотатки для майстра" maxLength={2000} className="h-32 resize-y" error={getFieldErrors(error).notes} value={form.notes ?? ''} onChange={e => setForm({ ...form, notes: e.target.value })} />
        </div>
      </div>
    </FormCard>
  );
};
