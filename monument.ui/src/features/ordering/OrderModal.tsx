import React, { useState } from 'react';
import { createOrderAsync } from '@/services/api/orders.api';
import { notify } from '@/services/toast';
import { getApiErrorMessage } from '@/utils/apiError';
import type { Product } from '@/types/models';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';

interface OrderModalProps {
  product: Product;
  quantity: number;
  onClose: () => void;
  onSuccess: (orderNumber: string | undefined, phone: string) => void;
}

export const OrderModal: React.FC<OrderModalProps> = ({ product, quantity, onClose, onSuccess }) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!customerName || !customerPhone) {
      notify.error('Будь ласка, заповніть усі поля');
      return;
    }

    setIsSubmitting(true);
    try {
      const order = await createOrderAsync({
        items: [{ productId: product.id, quantity }],
        customerName,
        customerPhone,
      });
      
      onSuccess(order.number, customerPhone);
    } catch (error) {
      notify.error(getApiErrorMessage(error, 'Не вдалося оформити замовлення. Перевірте телефон і спробуйте ще раз.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl transform transition-all">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Купити в 1 клік</h2>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          
          <Input 
            label="Ваше ім'я"
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Іван Іванов"
          />

          <Input 
            label="Номер телефону"
            type="tel"
            required
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="+380..."
          />

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 mt-6 shadow-inner">
            <p className="text-sm text-gray-500 font-medium mb-1">Ви замовляєте:</p>
            <p className="font-bold text-gray-900">{product.name} ({quantity} шт.)</p>
            <div className="mt-2 pt-2 border-t border-gray-200 flex justify-between items-end">
               <span className="text-sm font-bold text-gray-500">До сплати:</span>
               <span className="text-2xl font-black text-teal-600">
                 {(product.price * quantity).toLocaleString('uk-UA')} ₴
               </span>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button 
              type="button" 
              variant="cancel" 
              onClick={onClose} 
              className="flex-1 py-3"
            >
              Скасувати
            </Button>
            
            <Button 
              type="submit" 
              variant="primary" 
              disabled={isSubmitting} 
              className="flex-1 py-3 text-lg"
            >
              {isSubmitting ? 'Обробка...' : 'Підтвердити'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};