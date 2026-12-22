// src/pages/Checkout.tsx
import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import { Spinner } from '@/components/shared/Spinner';
import { useCart } from '@/context/CartContext';
import { DELIVERY_LABELS, PAYMENT_LABELS } from '@/features/ordering/orderLabels';
import { useCartItems } from '@/features/ordering/useCartItems';
import { createOrderAsync } from '@/services/api/orders.api';
import { notify } from '@/services/toast';
import type { DeliveryType, PaymentMethod } from '@/types/models';
import { getApiErrorMessage } from '@/utils/apiError';
import { formatPrice } from '@/utils/format';
import { usePageTitle } from '@/utils/usePageTitle';

interface RadioGroupProps<T extends string> {
  legend: string;
  name: string;
  options: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
}

const RadioGroup = <T extends string>({ legend, name, options, value, onChange }: RadioGroupProps<T>) => (
  <fieldset>
    <legend className="text-lg font-serif font-bold text-slate-900 mb-3">{legend}</legend>
    <div className="space-y-2">
      {(Object.keys(options) as T[]).map(key => (
        <label key={key} className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3 cursor-pointer transition-colors ${value === key ? 'border-[#B08A3C] bg-[#B08A3C]/5' : 'border-slate-200 hover:border-slate-300'}`}>
          <input type="radio" name={name} checked={value === key} onChange={() => onChange(key)} className="accent-[#B08A3C] w-4 h-4" />
          <span className="font-medium text-slate-800">{options[key]}</span>
        </label>
      ))}
    </div>
  </fieldset>
);

export const Checkout: React.FC = () => {
  usePageTitle('Оформлення замовлення');
  const navigate = useNavigate();
  const { lines, clear } = useCart();
  const { items, missingIds, total, isLoading, hasError } = useCartItems();

  const [contact, setContact] = useState({ name: '', phone: '', email: '', address: '', comment: '' });
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setContact(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const order = await createOrderAsync({
        items: lines,
        customerName: contact.name,
        customerPhone: contact.phone,
        customerEmail: contact.email || undefined,
        deliveryType,
        deliveryAddress: deliveryType === 'pickup' ? undefined : contact.address,
        paymentMethod,
        comment: contact.comment || undefined,
      });
      navigate('/order-success', { replace: true, state: { number: order.number, phone: contact.phone } });
      clear();
    } catch (error) {
      notify.error(getApiErrorMessage(error, 'Не вдалося оформити замовлення. Перевірте дані й спробуйте ще раз.'));
      setIsSubmitting(false);
    }
  };

  // Під час відправки кошик очищується раніше, ніж відкриється сторінка подяки
  if (!isSubmitting && (lines.length === 0 || missingIds.length > 0 || hasError)) return <Navigate to="/cart" replace />;
  if (isLoading) return <div className="py-32"><Spinner text="Завантажуємо кошик..." /></div>;

  return (
    <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <h1 className="text-3xl lg:text-4xl font-serif font-bold text-slate-900 mb-8">Оформлення замовлення</h1>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8 space-y-8">
          <div className="space-y-4">
            <h2 className="text-lg font-serif font-bold text-slate-900">Контактні дані</h2>
            <Input label="Ім'я та прізвище" name="name" required maxLength={100} autoComplete="name" value={contact.name} onChange={handleChange} />
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Телефон" name="phone" type="tel" required pattern="\+?[\d\s\(\)\-]{9,20}" title="Наприклад, +380 50 111 22 33" autoComplete="tel" placeholder="+380 __ ___ __ __" value={contact.phone} onChange={handleChange} />
              <Input label="Email (необов'язково)" name="email" type="email" maxLength={200} autoComplete="email" value={contact.email} onChange={handleChange} />
            </div>
          </div>

          <div className="space-y-4">
            <RadioGroup legend="Отримання" name="delivery" options={DELIVERY_LABELS} value={deliveryType} onChange={setDeliveryType} />
            {deliveryType !== 'pickup' && (
              <Input label="Адреса" name="address" required maxLength={300} autoComplete="street-address" placeholder="Область, населений пункт, адреса" value={contact.address} onChange={handleChange} />
            )}
          </div>

          <RadioGroup legend="Оплата" name="payment" options={PAYMENT_LABELS} value={paymentMethod} onChange={setPaymentMethod} />

          <Input as="textarea" label="Коментар (необов'язково)" name="comment" maxLength={2000} placeholder="Розміри, напис, побажання до оформлення" className="h-28 resize-none" value={contact.comment} onChange={handleChange} />
        </div>

        <aside className="lg:sticky lg:top-[130px] bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-lg font-serif font-bold text-slate-900 mb-4">Ваше замовлення</h2>
          <ul className="space-y-3 text-sm mb-5">
            {items.map(({ product, quantity }) => (
              <li key={product.id} className="flex justify-between gap-4">
                <span className="text-slate-600">{product.name} × {quantity}</span>
                <span className="font-bold text-slate-900 whitespace-nowrap tabular-nums">{formatPrice(product.price * quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between items-baseline border-t border-slate-100 pt-4 mb-2">
            <span className="text-slate-500">Разом</span>
            <span className="text-2xl font-serif font-bold text-[#B08A3C] tabular-nums">{formatPrice(total)}</span>
          </div>
          <p className="text-xs text-slate-400 mb-6">Без вартості доставки й монтажу. Менеджер зателефонує, щоб усе підтвердити.</p>
          <Button type="submit" variant="premiumV2" className="w-full py-4" disabled={isSubmitting}>
            {isSubmitting ? 'Відправляємо...' : 'Підтвердити замовлення'}
          </Button>
        </aside>
      </form>
    </section>
  );
};
