import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import { createOrder } from '@/services/api/orders.api';
import type { Product } from '@/types/models';
import { getApiErrorMessage } from '@/utils/apiError';
import { formatPrice } from '@/utils/format';
import { PHONE_FIELD } from './phoneField';

interface OrderModalProps {
  product: Product;
  onClose: () => void;
  onSuccess: (orderNumber: string, phone: string) => void;
}

export const OrderModal = ({ product, onClose, onSuccess }: OrderModalProps) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const { mutate, isPending } = useMutation({
    mutationFn: () => createOrder({ items: [{ productId: product.id, quantity: 1 }], customerName: name, customerPhone: phone }),
    onSuccess: order => onSuccess(order.number, phone),
    onError: error => toast.error(getApiErrorMessage(error, 'Не вдалося оформити замовлення. Перевірте телефон і спробуйте ще раз.')),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    mutate();
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="order-modal-title" className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5">
        <h2 id="order-modal-title" className="text-2xl font-bold text-gray-900">Купити в 1 клік</h2>
        <Input label="Ваше ім'я" required maxLength={100} autoComplete="name" autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="Іван Іванов" />
        <Input label="Номер телефону" {...PHONE_FIELD} value={phone} onChange={e => setPhone(e.target.value)} />

        <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
          <p className="font-bold text-gray-900">{product.name}</p>
          <p className="mt-2 pt-2 border-t border-gray-200 flex justify-between items-end">
            <span className="text-sm font-bold text-gray-500">До сплати:</span>
            <span className="text-2xl font-black text-gold">{formatPrice(product.price)}</span>
          </p>
        </div>

        <div className="flex gap-3">
          <Button variant="cancel" onClick={onClose} className="flex-1">Скасувати</Button>
          <Button type="submit" variant="goldBright" disabled={isPending} className="flex-1">{isPending ? 'Обробка...' : 'Підтвердити'}</Button>
        </div>
      </form>
    </div>
  );
};
