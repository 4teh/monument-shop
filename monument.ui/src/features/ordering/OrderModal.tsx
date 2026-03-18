// src/components/modals/OrderModal.tsx
import React, { useState } from 'react';
import { createOrderAsync } from '@/services/api/orders.api'; // 🔥 Новий асинхронний сервіс
import type { Product } from '@/types/models';

interface OrderModalProps {
  product: Product;
  quantity: number;
  onClose: () => void;
  onSuccess: () => void;
}

export const OrderModal: React.FC<OrderModalProps> = ({ product, quantity, onClose, onSuccess }) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false); // 🔥 Стан завантаження для кнопки

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!customerName || !customerPhone) {
      alert('Будь ласка, заповніть усі поля');
      return;
    }

    setIsSubmitting(true);
    try {
      // 🔥 Відправляємо дані у новому форматі
      await createOrderAsync({
        productId: product.id,
        productName: product.name,
        customerName,
        customerPhone,
        quantity,
        totalPrice: product.price * quantity, // Вираховуємо фінальну суму тут
      });
      
      onSuccess();
    } catch (error) {
      alert('Помилка при оформленні замовлення. Спробуйте ще раз.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Оформлення замовлення</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Ваше ім'я</label>
            <input
              type="text"
              required
              className="w-full border-2 border-gray-200 rounded-lg p-3 focus:border-teal-500 outline-none transition"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Іван Іванов"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Номер телефону</label>
            <input
              type="tel"
              required
              className="w-full border-2 border-gray-200 rounded-lg p-3 focus:border-teal-500 outline-none transition"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="+380..."
            />
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 mt-6">
            <p className="text-sm text-gray-500 italic mb-1">Ви замовляєте:</p>
            <p className="font-bold text-gray-900">{product.name} ({quantity} шт.)</p>
            <p className="text-xl font-black text-teal-600 mt-1">
              {(product.price * quantity).toLocaleString('uk-UA')} ₴
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition"
            >
              Скасувати
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`flex-1 px-4 py-3 font-bold text-white rounded-xl transition shadow-md ${
                isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-teal-500 hover:bg-teal-600'
              }`}
            >
              {isSubmitting ? 'Обробка...' : 'Підтвердити'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};