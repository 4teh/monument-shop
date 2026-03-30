// src/components/modals/OrderSuccessModal.tsx
import React from 'react';
import { Button } from '@/components/shared/Button';

interface OrderSuccessModalProps {
  onClose: () => void;
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center transform transition-all scale-100">
        
        {/* Іконка успіху */}
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
          <span className="text-5xl">✅</span>
        </div>
        
        <h2 className="text-3xl font-bold text-gray-900 mb-3">Дякуємо!</h2>
        <h3 className="text-xl font-bold text-gray-700 mb-4">Замовлення отримано</h3>
        
        <p className="text-gray-600 mb-8 leading-relaxed">
          Ми вже отримали вашу заявку. Наш менеджер зв'яжеться з вами найближчим часом за вказаним номером телефону для підтвердження деталей.
        </p>

        <div className="bg-teal-50 rounded-xl p-4 mb-8 border border-teal-100 text-left flex gap-3 items-start">
          <span className="text-xl">📞</span>
          <p className="text-sm text-teal-900 font-medium">
            Будь ласка, залишайтеся на зв'язку. Дзвінок надійде у робочий час.
          </p>
        </div>

        <Button 
          onClick={onClose} 
          variant="primary" 
          className="w-full py-4 text-lg shadow-md"
        >
          Повернутися на головну
        </Button>
      </div>
    </div>
  );
};