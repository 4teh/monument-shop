// src/pages/OrderSuccess.tsx
import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/shared/Button';
import { usePageTitle } from '@/utils/usePageTitle';

export const OrderSuccess: React.FC = () => {
  usePageTitle('Дякуємо за замовлення');
  const state = useLocation().state as { number?: string; phone?: string } | null;
  if (!state?.number) return <Navigate to="/" replace />;

  return (
    <section className="flex flex-col items-center text-center px-4 py-24 bg-[#FDFDFB]">
      <h1 className="text-3xl lg:text-4xl font-serif font-bold text-slate-900 mb-4">Дякуємо! Замовлення прийнято</h1>
      <p className="text-slate-500 mb-8 max-w-md">Менеджер зателефонує в робочий час, щоб підтвердити деталі. Збережіть номер: за ним можна перевірити статус.</p>
      <p className="text-3xl font-mono font-bold text-[#B08A3C] bg-white border border-slate-200 rounded-2xl px-8 py-5 mb-8 select-all">{state.number}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button as={Link} to="/track" state={state} variant="premium">Перевірити статус</Button>
        <Button as={Link} to="/" variant="cancel">До каталогу</Button>
      </div>
    </section>
  );
};
