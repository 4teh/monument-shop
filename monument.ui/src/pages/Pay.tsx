import { useEffect, type ReactNode } from 'react';
import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import toast from 'react-hot-toast';
import { useLocation, useParams } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/shared/Button';
import { PageMessage } from '@/components/shared/PageMessage';
import { Spinner } from '@/components/shared/Spinner';
import { CardForm } from '@/features/payments/CardForm';
import { PayButton } from '@/features/payments/PayButton';
import type { OrderKey } from '@/features/payments/useStartPayment';
import { chargeFakePayment } from '@/services/api/payments.api';
import { usePayment } from '@/services/queries';
import type { FakePaymentScenario } from '@/types/models';
import { getApiErrorMessage } from '@/utils/apiError';
import { formatPrice } from '@/utils/format';
import { usePageTitle } from '@/utils/usePageTitle';

const Result = ({ title, text, children }: { title: string; text: string; children: ReactNode }) => (
  <div role="status" className="text-center">
    <h2 className="mb-2 font-serif text-2xl font-bold text-slate-900">{title}</h2>
    <p className="mb-6 text-slate-500">{text}</p>
    <div className="flex flex-wrap justify-center gap-3">{children}</div>
  </div>
);

/** Stands in for the page of a payment service. */
export const Pay = () => {
  usePageTitle('Оплата замовлення');
  const { id = '' } = useParams();
  const order = useLocation().state as OrderKey | null;
  const { data: payment, error, refetch } = usePayment(id);
  const { mutate: pay, isPending, isSuccess, reset } = useMutation({
    mutationFn: (scenario: FakePaymentScenario) => chargeFakePayment(id, scenario),
    onError: error => toast.error(getApiErrorMessage(error, 'Не вдалося надіслати оплату. Спробуйте ще раз.')),
  });

  // A new attempt opens the same page with another id.
  useEffect(reset, [id, reset]);

  if (!payment) {
    if (!error) return <Spinner />;
    if (isAxiosError(error) && error.response?.status === 404) {
      return <PageMessage title="Платіж не знайдено" text="Відкрийте оплату зі сторінки замовлення."><ButtonLink to="/track" variant="gold">Статус замовлення</ButtonLink></PageMessage>;
    }
    return <PageMessage title="Не вдалося завантажити платіж" text="Перевірте з'єднання й спробуйте ще раз."><Button variant="gold" onClick={() => refetch()}>Спробувати ще раз</Button></PageMessage>;
  }

  const trackLink = (
    <ButtonLink to="/track" state={order ?? { number: payment.orderNumber }} variant={payment.status === 'paid' ? 'gold' : 'secondary'}>Статус замовлення</ButtonLink>
  );

  return (
    <section className="mx-auto max-w-lg px-4 py-12 lg:py-20">
      <h1 className="mb-3 font-serif text-3xl font-bold text-slate-900 lg:text-4xl">Оплата замовлення</h1>
      <p className="mb-6 text-slate-500">Демонстраційна оплата: гроші не списуються, дані картки нікуди не надсилаються.</p>

      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <dl className="mb-6 flex justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <dt className="text-sm text-slate-500">Замовлення</dt>
            <dd className="font-mono font-bold text-slate-900">{payment.orderNumber}</dd>
          </div>
          <div className="text-right">
            <dt className="text-sm text-slate-500">До сплати</dt>
            <dd className="font-serif text-xl font-bold tabular-nums text-gold-dark">{formatPrice(payment.amount)}</dd>
          </div>
        </dl>

        {payment.status === 'paid' && (
          <Result title="Оплачено" text="Дякуємо! Менеджер зателефонує, щоб підтвердити деталі.">{trackLink}</Result>
        )}
        {payment.status === 'failed' && (
          <Result title="Оплата не пройшла" text="Банк відхилив платіж, гроші не списано.">
            {order && <PayButton order={order} label="Спробувати ще раз" />}
            {trackLink}
          </Result>
        )}
        {payment.status === 'pending' && (isSuccess
          ? <Spinner text="Банк обробляє платіж. Якщо відповіді немає понад хвилину, оновіть сторінку." />
          : <CardForm amount={payment.amount} isSending={isPending} onPay={pay} />)}
      </div>
    </section>
  );
};
