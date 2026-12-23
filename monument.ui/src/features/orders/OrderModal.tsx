import { useState, type FormEvent } from 'react';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import { Modal } from '@/components/shared/Modal';
import type { Product } from '@/types/models';
import { getApiErrorMessage, getFieldErrors } from '@/utils/apiError';
import { formatPrice } from '@/utils/format';
import { PHONE_FIELD } from './phoneField';
import { useCreateOrder } from './useCreateOrder';

interface OrderModalProps {
  product: Product;
  onClose: () => void;
  onSuccess: (orderNumber: string, phone: string) => void;
}

export const OrderModal = ({ product, onClose, onSuccess }: OrderModalProps) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const { mutate, error, isPending } = useCreateOrder(order => onSuccess(order.number, phone));

  const fieldErrors = getFieldErrors(error);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    mutate({ items: [{ productId: product.id, quantity: 1 }], expectedTotal: product.price, customerName: name, customerPhone: phone });
  };

  return (
    <Modal title="Купити в 1 клік" onClose={onClose} className="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input label="Ваше ім'я" required maxLength={100} autoComplete="name" error={fieldErrors.customerName} value={name} onChange={e => setName(e.target.value)} placeholder="Іван Іванов" />
        <Input label="Номер телефону" {...PHONE_FIELD} error={fieldErrors.customerPhone} value={phone} onChange={e => setPhone(e.target.value)} />

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
          <p className="font-bold text-slate-900">{product.name}</p>
          <p className="mt-2 pt-2 border-t border-slate-200 flex justify-between items-end">
            <span className="text-sm font-bold text-slate-500">До сплати:</span>
            <span className="text-2xl font-semibold text-gold">{formatPrice(product.price)}</span>
          </p>
        </div>

        {/* Not a toast: the dialog would cover it. */}
        {error && <p role="alert" className="text-sm text-red-600">{getApiErrorMessage(error, 'Не вдалося оформити замовлення. Спробуйте ще раз.')}</p>}

        <div className="flex gap-3">
          <Button variant="secondary" onClick={onClose} className="flex-1">Скасувати</Button>
          <Button type="submit" variant="goldBright" disabled={isPending} className="flex-1">{isPending ? 'Обробка...' : 'Підтвердити'}</Button>
        </div>
      </form>
    </Modal>
  );
};
