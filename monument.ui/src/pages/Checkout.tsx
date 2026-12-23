import type { ChangeEvent, FormEvent } from 'react';
import toast from 'react-hot-toast';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button } from '@/components/shared/Button';
import { Input, type FieldElement } from '@/components/shared/Input';
import { Spinner } from '@/components/shared/Spinner';
import { useCart } from '@/context/CartContext';
import { DELIVERY_LABELS, PAYMENT_LABELS } from '@/features/orders/orderLabels';
import { PHONE_FIELD } from '@/features/orders/phoneField';
import { useCartItems } from '@/features/orders/useCartItems';
import { useCreateOrder } from '@/features/orders/useCreateOrder';
import { useStartPayment } from '@/features/payments/useStartPayment';
import { usePaymentMethods } from '@/services/queries';
import type { DeliveryType, PaymentMethod } from '@/types/models';
import { getApiErrorMessage, getFieldErrors } from '@/utils/apiError';
import { formatPrice } from '@/utils/format';
import { usePageTitle } from '@/utils/usePageTitle';
import { useSessionDraft } from '@/utils/useSessionDraft';

interface RadioGroupProps<T extends string> {
  legend: string;
  name: string;
  options: T[];
  labels: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
}

const RadioGroup = <T extends string>({ legend, name, options, labels, value, onChange }: RadioGroupProps<T>) => (
  <fieldset>
    <legend className="text-lg font-serif font-bold text-slate-900 mb-3">{legend}</legend>
    <div className="space-y-2">
      {options.map(key => (
        <label key={key} className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3 cursor-pointer transition-colors ${value === key ? 'border-gold bg-gold/5' : 'border-slate-200 hover:border-slate-300'}`}>
          <input type="radio" name={name} checked={value === key} onChange={() => onChange(key)} className="accent-gold w-4 h-4" />
          <span className="font-medium text-slate-800">{labels[key]}</span>
        </label>
      ))}
    </div>
  </fieldset>
);

const DELIVERY_TYPES = Object.keys(DELIVERY_LABELS) as DeliveryType[];
const OFFLINE_METHODS: PaymentMethod[] = ['cash', 'bankTransfer'];

const EMPTY_FORM = {
  name: '', phone: '', email: '', address: '', comment: '',
  deliveryType: 'delivery' as DeliveryType,
  paymentMethod: 'cash' as PaymentMethod,
};

export const Checkout = () => {
  usePageTitle('Оформлення замовлення');
  const navigate = useNavigate();
  const { lines, clear } = useCart();
  const { items, missingIds, total, isLoading, hasError } = useCartItems();

  const [form, setForm, clearDraft] = useSessionDraft('checkout', EMPTY_FORM);
  const { deliveryType } = form;
  const { data: paymentMethods = OFFLINE_METHODS } = usePaymentMethods();
  // The draft may hold a method that is turned off now.
  const paymentMethod = paymentMethods.includes(form.paymentMethod) ? form.paymentMethod : 'cash';

  const { mutateAsync: openPayment } = useStartPayment();
  const { mutate, error, isPending, isSuccess } = useCreateOrder(async ({ number }) => {
    const order = { number, phone: form.phone };
    const isOnline = paymentMethod === 'online';
    // The order exists already: if the payment does not open, the customer can start it from the next page.
    const isOpened = isOnline && await openPayment(order).then(() => true, () => false);
    if (!isOpened) navigate('/order-success', { replace: true, state: { ...order, isUnpaid: isOnline } });
    clear();
    clearDraft();
  });

  const fieldErrors = getFieldErrors(error);

  const handleChange = (e: ChangeEvent<FieldElement>) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    mutate({
      items: lines,
      expectedTotal: total,
      customerName: form.name,
      customerPhone: form.phone,
      customerEmail: form.email || undefined,
      deliveryType,
      deliveryAddress: deliveryType === 'pickup' ? undefined : form.address,
      paymentMethod,
      comment: form.comment || undefined,
    }, {
      onError: error => toast.error(getApiErrorMessage(error, 'Не вдалося оформити замовлення. Перевірте дані й спробуйте ще раз.')),
    });
  };

  // After a successful order the cart is already empty while the next page is opening.
  const isUnavailable = lines.length === 0 || missingIds.length > 0 || hasError;
  if (isUnavailable && !isPending && !isSuccess) return <Navigate to="/cart" replace />;
  if (isLoading) return <Spinner text="Завантажуємо кошик..." />;

  return (
    <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <h1 className="text-3xl lg:text-4xl font-serif font-bold text-slate-900 mb-8">Оформлення замовлення</h1>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8 space-y-8">
          <div className="space-y-4">
            <h2 className="text-lg font-serif font-bold text-slate-900">Контактні дані</h2>
            <Input label="Ім'я та прізвище" name="name" required maxLength={100} autoComplete="name" error={fieldErrors.customerName} value={form.name} onChange={handleChange} />
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Телефон" name="phone" {...PHONE_FIELD} error={fieldErrors.customerPhone} value={form.phone} onChange={handleChange} />
              <Input label="Email (необов'язково)" name="email" type="email" maxLength={200} autoComplete="email" error={fieldErrors.customerEmail} value={form.email} onChange={handleChange} />
            </div>
          </div>

          <div className="space-y-4">
            <RadioGroup legend="Отримання" name="delivery" options={DELIVERY_TYPES} labels={DELIVERY_LABELS} value={deliveryType} onChange={deliveryType => setForm({ ...form, deliveryType })} />
            {deliveryType !== 'pickup' && (
              <Input label="Адреса" name="address" required maxLength={300} autoComplete="street-address" placeholder="Область, населений пункт, адреса" error={fieldErrors.deliveryAddress} value={form.address} onChange={handleChange} />
            )}
          </div>

          <RadioGroup legend="Оплата" name="payment" options={paymentMethods} labels={PAYMENT_LABELS} value={paymentMethod} onChange={paymentMethod => setForm({ ...form, paymentMethod })} />

          <Input as="textarea" label="Коментар (необов'язково)" name="comment" maxLength={2000} placeholder="Розміри, напис, побажання до оформлення" className="h-28 resize-none" error={fieldErrors.comment} value={form.comment} onChange={handleChange} />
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
            <span className="text-2xl font-serif font-bold text-gold tabular-nums">{formatPrice(total)}</span>
          </div>
          <p className="text-xs text-slate-500 mb-6">Без вартості доставки й монтажу. Менеджер зателефонує, щоб усе підтвердити.</p>
          <Button type="submit" variant="goldBright" size="lg" className="w-full" disabled={isPending}>
            {isPending ? 'Відправляємо...' : paymentMethod === 'online' ? 'Перейти до оплати' : 'Підтвердити замовлення'}
          </Button>
        </aside>
      </form>
    </section>
  );
};
