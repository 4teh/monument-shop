import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/shared/Button';
import { PageMessage } from '@/components/shared/PageMessage';
import { Spinner } from '@/components/shared/Spinner';
import { AccountLogin } from '@/features/account/AccountLogin';
import { CustomerOrderCard } from '@/features/account/CustomerOrderCard';
import { isClosed } from '@/features/orders/orderLabels';
import { logoutCustomer } from '@/services/api/account.api';
import { clearCustomerSession, saveCustomerSession, useCustomerSession } from '@/services/customerSession';
import { queryClient, useCustomerOrders } from '@/services/queries';
import { isUnauthorized } from '@/utils/apiError';
import { formatPhone } from '@/utils/format';
import { usePageTitle } from '@/utils/usePageTitle';

const Orders = ({ phone, onSignOut }: { phone: string; onSignOut: () => void }) => {
  const { data: orders, error, refetch } = useCustomerOrders(phone);

  const isExpired = isUnauthorized(error);
  useEffect(() => {
    if (isExpired) onSignOut();
  }, [isExpired, onSignOut]);

  if (!orders) {
    return error && !isExpired
      ? <PageMessage title="Не вдалося завантажити замовлення" text="Перевірте з'єднання й спробуйте ще раз."><Button variant="gold" onClick={() => refetch()}>Спробувати ще раз</Button></PageMessage>
      : <Spinner />;
  }

  if (orders.length === 0) {
    return <PageMessage title="Замовлень поки немає" text="На цей номер ще нічого не замовляли. Якщо ви вказали інший телефон, вийдіть і увійдіть з ним."><ButtonLink to="/" variant="gold">До каталогу</ButtonLink></PageMessage>;
  }

  // Open orders first; the sort keeps the newest first within each group.
  const sorted = orders.toSorted((a, b) => Number(isClosed(a.status)) - Number(isClosed(b.status)));
  return <div className="space-y-6">{sorted.map(order => <CustomerOrderCard key={order.id} order={order} phone={phone} />)}</div>;
};

export const Account = () => {
  usePageTitle('Мій кабінет');
  const initial = useLocation().state as { phone?: string } | null;
  const session = useCustomerSession();

  const forget = () => {
    clearCustomerSession();
    queryClient.removeQueries({ queryKey: ['account'] });
  };

  // The token must still be there for the request. A failed request does not keep the customer signed in.
  const signOut = async () => {
    await logoutCustomer().catch(() => undefined);
    forget();
  };

  return (
    <section className={`mx-auto px-4 py-12 lg:py-20 ${session ? 'max-w-3xl' : 'max-w-xl'}`}>
      <h1 className="mb-3 font-serif text-3xl font-bold text-slate-900 lg:text-4xl">Мій кабінет</h1>
      {session ? (
        <>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 text-slate-500">
            <p>Замовлення на номер {formatPhone(session.phone)}</p>
            <Button variant="secondary" size="sm" onClick={signOut}>Вийти</Button>
          </div>
          <Orders phone={session.phone} onSignOut={forget} />
        </>
      ) : (
        <>
          <p className="mb-8 text-slate-500">Тут видно ваші замовлення, їхній статус і оплату, а майстрові можна написати побажання. Увійдіть за телефоном, який ви вказали в замовленні.</p>
          <AccountLogin initialPhone={initial?.phone ?? ''} onLogin={saveCustomerSession} />
        </>
      )}
    </section>
  );
};
