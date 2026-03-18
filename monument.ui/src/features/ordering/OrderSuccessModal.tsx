// src/components/modals/OrderSuccessModal.tsx
import React from 'react';

interface OrderSuccessModalProps {
  onClose: () => void;
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({ onClose }) => {
  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-2xl z-50 w-96 max-w-full p-6 sm:p-8">
        <div className="text-center">
          <div className="text-6xl mb-4">✓</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Замовлення отримано!</h2>
          <p className="text-gray-600 mb-6">
            Дякуємо за вашу розповідь! Ми зв'яжемося з вами найближчим часом для підтвердження замовлення.
          </p>

          <div className="bg-teal-50 rounded-lg p-4 mb-6 border-l-4 border-teal-500">
            <p className="text-sm text-teal-900">
              📧 Перевірте свою електронну пошту для отримання деталей замовлення
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-full bg-teal-500 hover:bg-teal-600 text-white font-semibold py-3 rounded-lg transition"
          >
            Закрити
          </button>
        </div>
      </div>
    </>
  );
};
