import { Navigate, useLocation } from 'react-router-dom';
import { ButtonLink } from '@/components/shared/Button';
import { PayButton } from '@/features/payments/PayButton';
import type { OrderKey } from '@/features/payments/useStartPayment';
import { usePageTitle } from '@/utils/usePageTitle';

export const OrderSuccess = () => {
  usePageTitle('Дякуємо за замовлення');
  const state = useLocation().state as (OrderKey & { isUnpaid?: boolean }) | null;
  if (!state?.number) return <Navigate to="/" replace />;

  return (
    <section className="flex flex-col items-center text-center px-4 py-24">
      <h1 className="text-3xl lg:text-4xl font-serif font-bold text-slate-900 mb-4">Дякуємо! Замовлення прийнято</h1>
      <p className="text-slate-500 mb-8 max-w-md">Менеджер зателефонує в робочий час, щоб підтвердити деталі. Статус і листування з майстром є у вашому кабінеті, вхід за номером телефону.</p>
      <p className="text-3xl font-mono font-bold text-gold bg-white border border-slate-200 rounded-2xl px-8 py-5 mb-8 select-all">{state.number}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {state.isUnpaid && <PayButton order={{ number: state.number, phone: state.phone }} />}
        <ButtonLink to="/account" state={{ phone: state.phone }} variant={state.isUnpaid ? 'secondary' : 'gold'}>Мій кабінет</ButtonLink>
        <ButtonLink to="/" variant="secondary">До каталогу</ButtonLink>
      </div>
    </section>
  );
};
