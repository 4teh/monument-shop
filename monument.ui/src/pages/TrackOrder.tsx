// src/pages/TrackOrder.tsx
import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import { STATUS_LABELS } from '@/features/ordering/orderLabels';
import { trackOrderAsync } from '@/services/api/orders.api';
import type { OrderTracking } from '@/types/models';
import { getApiErrorMessage } from '@/utils/apiError';
import { formatPrice } from '@/utils/format';
import { usePageTitle } from '@/utils/usePageTitle';

const STATUS_VARIANTS = { pending: 'yellow', inProgress: 'blue', completed: 'green', cancelled: 'red' } as const;

export const TrackOrder: React.FC = () => {
  usePageTitle('Статус замовлення');
  const initial = useLocation().state as { number?: string; phone?: string } | null;
  const [number, setNumber] = useState(initial?.number ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [order, setOrder] = useState<OrderTracking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setOrder(null);
    try {
      setOrder(await trackOrderAsync(number, phone));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Не вдалося перевірити статус. Спробуйте пізніше.'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-xl px-4 py-12 lg:py-20">
      <h1 className="text-3xl lg:text-4xl font-serif font-bold text-slate-900 mb-3">Статус замовлення</h1>
      <p className="text-slate-500 mb-8">Вкажіть номер замовлення і телефон, який ви залишили під час оформлення.</p>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <Input label="Номер замовлення" required placeholder="GS-XXXXXXX" value={number} onChange={(e) => setNumber(e.target.value)} />
        <Input label="Телефон" type="tel" required placeholder="+380 __ ___ __ __" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <Button type="submit" variant="premium" className="w-full" disabled={isLoading}>{isLoading ? 'Перевіряємо...' : 'Перевірити'}</Button>
      </form>

      {error && <p role="alert" className="mt-6 rounded-xl border border-red-100 bg-red-50 px-5 py-4 text-red-700 text-sm">{error}</p>}

      {order && (
        <div className="mt-6 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <p className="font-mono font-bold text-slate-900">{order.number}</p>
              <p className="text-sm text-slate-400">від {new Date(order.date).toLocaleDateString('uk-UA')}</p>
            </div>
            <Badge variant={STATUS_VARIANTS[order.status]}>{STATUS_LABELS[order.status]}</Badge>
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
        </div>
      )}
    </section>
  );
};
