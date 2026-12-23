import type { ComponentType } from 'react';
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
import { confirmLeave } from '@/features/admin/utils/unsavedChanges';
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
  statistics: { label: '📊 Статистика', Content: AdminStatistics },
  orders: { label: '🛒 Замовлення', Content: AdminOrders },
  messages: { label: '✉️ Повідомлення', Content: AdminMessages },
  products: { label: '📦 Товари', Content: AdminProducts, isAdminOnly: true },
  categories: { label: '📂 Категорії', Content: AdminCategories, isAdminOnly: true },
  materials: { label: '🪨 Матеріали', Content: AdminMaterials, isAdminOnly: true },
  settings: { label: '⚙️ Налаштування', Content: AdminSettings, isAdminOnly: true },
  users: { label: '👥 Користувачі', Content: AdminUsers, isAdminOnly: true },
  account: { label: '🔑 Пароль', Content: AdminAccount },
} satisfies Record<string, TabConfig>;
type Tab = keyof typeof TABS;

const ADMIN_TABS = Object.keys(TABS) as Tab[];
const MANAGER_TABS = ADMIN_TABS.filter(tab => !(TABS[tab] as TabConfig).isAdminOnly);

const actionClass = 'bg-white border-2 border-gray-200 text-gray-700 font-bold py-2.5 px-5 rounded-xl transition shadow-sm';

export const Admin = () => {
  usePageTitle('Адмін-панель');
  const [params, setParams] = useSearchParams();
  const { data: user, isPending: isUserPending } = useCurrentUser();
  const { data: orders } = useOrderStatistics();
  const { data: messages } = useMessageStatistics();

  const counters: Partial<Record<Tab, number>> = {
    orders: orders?.pendingOrders,
    messages: messages?.unreadMessages,
  };
  const tabs = user?.role === 'admin' ? ADMIN_TABS : MANAGER_TABS;
  const requestedTab = params.get('tab');
  const activeTab = tabs.find(tab => tab === requestedTab) ?? 'statistics';
  // The link may lead to a tab for administrators, and the role is not known yet.
  const isTabUnknown = isUserPending && requestedTab !== null && requestedTab !== activeTab;
  const { Content } = TABS[activeTab];

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h1 className="text-4xl font-bold text-gray-900">Адмін-панель</h1>
          <div className="flex gap-3">
            <Link to="/" onClick={e => { if (!confirmLeave()) e.preventDefault(); }} className={`${actionClass} hover:border-teal-500 hover:text-teal-700`}>🏠 На сайт</Link>
            <button onClick={() => { if (confirmLeave()) logout(); }} className={`${actionClass} hover:border-red-400 hover:text-red-600`}>🚪 Вийти</button>
          </div>
        </div>

        <nav className="bg-white rounded-t-lg shadow-md border-b-2 border-gray-200 flex flex-wrap p-4">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => { if (confirmLeave()) setParams({ tab }, { replace: true }); }}
              className={`px-4 sm:px-5 py-3 font-semibold transition-colors border-b-4 ${activeTab === tab ? 'text-teal-700 border-teal-500 bg-teal-50' : 'text-gray-600 border-transparent hover:text-gray-900 hover:bg-gray-50'}`}
            >
              {TABS[tab].label}
              {Boolean(counters[tab]) && (
                <span className="ml-2 inline-flex h-5 min-w-5 px-1 items-center justify-center rounded-full bg-red-700 text-[10px] font-bold text-white">{counters[tab]}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="bg-white rounded-b-lg shadow-md p-6 min-h-[50vh]">
          {isTabUnknown ? <Spinner /> : <Content />}
        </div>
      </div>
    </main>
  );
};
