import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import { isClosed, STATUS_VARIANTS, TRACKING_LABELS } from '@/features/orders/orderLabels';
import { PayButton } from '@/features/payments/PayButton';
import { getShownPayment, needsRefund, PAYMENT_STATUS_LABELS, PAYMENT_STATUS_VARIANTS } from '@/features/payments/paymentLabels';
import { trackOrder } from '@/services/api/orders.api';
import { getApiErrorMessage } from '@/utils/apiError';
import { formatDate, formatPrice } from '@/utils/format';
import { usePageTitle } from '@/utils/usePageTitle';

export const TrackOrder = () => {
  usePageTitle('Статус замовлення');
  const initial = useLocation().state as { number?: string; phone?: string } | null;
  const [number, setNumber] = useState(initial?.number ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const { mutate, data: order, error, isPending } = useMutation({ mutationFn: () => trackOrder(number, phone) });

  const payment = order && getShownPayment(order);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    mutate();
  };

  return (
    <section className="mx-auto max-w-xl px-4 py-12 lg:py-20">
      <h1 className="text-3xl lg:text-4xl font-serif font-bold text-slate-900 mb-3">Статус замовлення</h1>
      <p className="text-slate-500 mb-8">Вкажіть номер замовлення і телефон, який ви залишили під час оформлення.</p>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <Input label="Номер замовлення" required maxLength={20} placeholder="GS-XXXXXXX" value={number} onChange={(e) => setNumber(e.target.value)} />
        <Input label="Телефон" type="tel" required maxLength={25} placeholder="+380 __ ___ __ __" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <Button type="submit" variant="gold" className="w-full" disabled={isPending}>{isPending ? 'Перевіряємо...' : 'Перевірити'}</Button>
      </form>

      {error && <p role="alert" className="mt-6 rounded-xl border border-red-100 bg-red-50 px-5 py-4 text-red-700 text-sm">{getApiErrorMessage(error, 'Не вдалося перевірити статус. Спробуйте пізніше.')}</p>}

      {order && (
        <div className="mt-6 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <p className="font-mono font-bold text-slate-900">{order.number}</p>
              <p className="text-sm text-slate-500">від {formatDate(order.date)}</p>
            </div>
            <Badge variant={STATUS_VARIANTS[order.status]}>{TRACKING_LABELS[order.status]}</Badge>
          </div>
          <ul className="space-y-2 text-sm border-t border-slate-100 pt-4">
            {order.items.map(item => (
              <li key={item.productId} className="flex justify-between gap-4">
                <span className="text-slate-600">{item.productName} × {item.quantity}</span>
                <span className="font-bold whitespace-nowrap tabular-nums">{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between border-t border-slate-100 mt-4 pt-4 font-bold"><span>Разом</span><span className="tabular-nums">{formatPrice(order.totalPrice)}</span></p>
          {payment && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <Badge variant={PAYMENT_STATUS_VARIANTS[payment]}>{PAYMENT_STATUS_LABELS[payment]}</Badge>
              {payment !== 'paid' && !isClosed(order.status) && <PayButton order={{ number: order.number, phone }} />}
              {needsRefund(order) && <p className="text-sm text-slate-600">Менеджер зв'яжеться з вами, щоб повернути кошти.</p>}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
