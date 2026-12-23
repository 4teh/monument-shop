import { useEffect, useRef, type ComponentType } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Spinner } from '@/components/shared/Spinner';
import { AdminAccount } from '@/features/admin/components/AdminAccount';
import { AdminCategories } from '@/features/admin/components/AdminCategories';
import { AdminMaterials } from '@/features/admin/components/AdminMaterials';
import { AdminMessages } from '@/features/admin/components/AdminMessages';
import { AdminOrders } from '@/features/admin/components/AdminOrders';
import { AdminProducts } from '@/features/admin/components/AdminProducts';
import { AdminSettings } from '@/features/admin/components/AdminSettings';
import { AdminStatistics } from '@/features/admin/components/AdminStatistics';
import { AdminUsers } from '@/features/admin/components/AdminUsers';
import { confirmLeave, useLeaveConfirmation } from '@/features/admin/utils/unsavedChanges';
import { useCurrentUser, useMessageStatistics, useOrderStatistics } from '@/services/queries';
import { logout } from '@/services/session';
import { usePageTitle } from '@/utils/usePageTitle';

interface TabConfig {
  label: string;
  Content: ComponentType;
  /** The API refuses changes there to a manager. */
  isAdminOnly?: boolean;
}

const TABS = {
  statistics: { label: 'Статистика', Content: AdminStatistics },
  orders: { label: 'Замовлення', Content: AdminOrders },
  messages: { label: 'Повідомлення', Content: AdminMessages },
  products: { label: 'Товари', Content: AdminProducts, isAdminOnly: true },
  categories: { label: 'Категорії', Content: AdminCategories, isAdminOnly: true },
  materials: { label: 'Матеріали', Content: AdminMaterials, isAdminOnly: true },
  settings: { label: 'Налаштування', Content: AdminSettings, isAdminOnly: true },
  users: { label: 'Користувачі', Content: AdminUsers, isAdminOnly: true },
  account: { label: 'Пароль', Content: AdminAccount },
} satisfies Record<string, TabConfig>;
type Tab = keyof typeof TABS;

const ADMIN_TABS = Object.keys(TABS) as Tab[];
const MANAGER_TABS = ADMIN_TABS.filter(tab => !(TABS[tab] as TabConfig).isAdminOnly);

const linkClass = 'whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm transition-colors';
const idleClass = 'text-mist hover:bg-ink-line hover:text-ivory';

export const Admin = () => {
  usePageTitle('Адмін-панель');
  useLeaveConfirmation();
  const [params, setParams] = useSearchParams();
  const { data: user, isPending: isUserPending } = useCurrentUser();
  const { data: orders } = useOrderStatistics();
  const { data: messages } = useMessageStatistics();

  const counters: Partial<Record<Tab, number>> = {
    // Things to do: an order can be new and have a new message too.
    orders: orders && orders.pendingOrders + orders.unreadOrders,
    messages: messages?.unreadMessages,
  };
  const tabs = user?.role === 'admin' ? ADMIN_TABS : MANAGER_TABS;
  const requestedTab = params.get('tab');
  const activeTab = tabs.find(tab => tab === requestedTab) ?? 'statistics';
  // The link may lead to a tab for administrators, and the role is not known yet.
  const isTabUnknown = isUserPending && requestedTab !== null && requestedTab !== activeTab;
  const { Content } = TABS[activeTab];

  // On a phone the tabs are one scrolled line, and the active one could be out of sight.
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => {
    navRef.current?.querySelector('[aria-current]')?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
  }, [activeTab, tabs.length]);

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <aside className="bg-ink lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:flex-shrink-0 lg:flex-col">
        <div className="flex items-center justify-between gap-4 px-4 pt-4 lg:px-6 lg:pt-6">
          <p className="font-serif text-lg text-ivory">Граніт-Сервіс</p>
          <p className="text-xs text-mist">{user?.username}</p>
        </div>

        <div className="flex gap-1 overflow-x-auto p-3 lg:flex-1 lg:flex-col lg:overflow-y-auto lg:pt-6">
          <nav ref={navRef} aria-label="Розділи панелі" className="flex gap-1 lg:flex-col">
            {tabs.map(tab => (
              <button
                key={tab}
                onClick={() => setParams({ tab }, { replace: true })}
                aria-current={activeTab === tab ? 'page' : undefined}
                className={`${linkClass} flex items-center justify-between gap-2 ${activeTab === tab ? 'bg-ink-line font-medium text-gold-pale' : idleClass}`}
              >
                {TABS[tab].label}
                {Boolean(counters[tab]) && (
                  <span className="min-w-5 rounded-full bg-gold px-1.5 text-center text-xs font-semibold leading-5 text-ink">{counters[tab]}</span>
                )}
              </button>
            ))}
          </nav>
          <div className="flex gap-1 lg:mt-auto lg:flex-col lg:border-t lg:border-ink-line lg:pt-3">
            <Link to="/" className={`${linkClass} ${idleClass}`}>На сайт</Link>
            <button onClick={() => { if (confirmLeave()) logout(); }} className={`${linkClass} ${idleClass}`}>Вийти</button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-6xl">{isTabUnknown ? <Spinner /> : <Content />}</div>
      </main>
    </div>
  );
};
