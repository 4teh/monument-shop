// src/pages/Admin.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { AdminProducts } from '../features/admin/components/AdminProducts';
import { AdminOrders } from '../features/admin/components/AdminOrders';
import { AdminStatistics } from '../features/admin/components/AdminStatistics';
import { AdminCategories } from '../features/admin/components/AdminCategories';
import { AdminMaterials } from '../features/admin/components/AdminMaterials';
import { AdminSettings } from '../features/admin/components/AdminSettings';
import { AdminAccount } from '../features/admin/components/AdminAccount';
import { AdminMessages } from '../features/admin/components/AdminMessages';

// Імпортуємо необхідні API функції
import { logout } from '@/services/auth/auth.api';
import { getOrdersAsync } from '@/services/api/orders.api';
import { getMessageStatisticsAsync } from '@/services/api/messages.api';

type TabType = 'statistics' | 'products' | 'orders' | 'categories' | 'materials' | 'settings' | 'messages' | 'account';

export const Admin: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('statistics');
  const navigate = useNavigate();
  const token = localStorage.getItem('auth_token');

  // Стан для індикаторів
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [newOrders, setNewOrders] = useState(0);

  useEffect(() => {
    if (!token) return;

    const loadBadges = async () => {
      try {
        // 1. Отримуємо кількість непрочитаних повідомлень зі статистики
        const msgStats = await getMessageStatisticsAsync();
        setUnreadMessages(msgStats.unreadMessages);

        // 2. Отримуємо замовлення і рахуємо ті, що в статусі 'pending' (нові)
        const orders = await getOrdersAsync();
        setNewOrders(orders.filter(o => o.status === 'pending').length);
      } catch (error) {
        console.error("Помилка завантаження даних для індикаторів", error);
      }
    };

    // Завантажуємо при ініціалізації
    loadBadges();

    // Слухаємо глобальні події (SignalR та інші вкладки)
    window.addEventListener('messagesUpdated', loadBadges);
    window.addEventListener('ordersUpdated', loadBadges);

    return () => {
      window.removeEventListener('messagesUpdated', loadBadges);
      window.removeEventListener('ordersUpdated', loadBadges);
    };
  }, [token]);

  if (!token) { return <Navigate to="/login" replace />; }

  const tabs = [
    { id: 'statistics' as TabType, label: '📊 Статистика' },
    { 
      id: 'orders' as TabType, 
      label: (
        <span className="relative">
          🛒 Замовлення
          {newOrders > 0 && (
            <span className="absolute -top-1 -right-4 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
              {newOrders}
            </span>
          )}
        </span>
      ) 
    },
    { 
      id: 'messages' as TabType, 
      label: (
        <span className="relative">
          ✉️ Повідомлення
          {unreadMessages > 0 && (
            <span className="absolute -top-1 -right-4 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white animate-pulse">
              {unreadMessages}
            </span>
          )}
        </span>
      ) 
    },
    { id: 'products' as TabType, label: '📦 Товари' },
    { id: 'categories' as TabType, label: '📂 Категорії' },
    { id: 'materials' as TabType, label: '🪨 Матеріали' },
    { id: 'settings' as TabType, label: '⚙️ Налаштування' },
    { id: 'account' as TabType, label: '🔑 Пароль' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <main className="flex-grow">
        <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-8">
          
          <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">🔐 Адмін Панель</h1>
              <p className="text-gray-600 mt-2">
                Управління товарами, матеріалами, замовленнями та статистикою
              </p>
            </div>
            
            <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 bg-white border-2 border-gray-200 hover:border-teal-500 hover:text-teal-600 text-gray-700 font-bold py-2.5 px-5 rounded-xl transition shadow-sm"
            >
              <span>🏠</span> На головну
            </button>
            <button
              onClick={logout}
              className="flex items-center gap-2 bg-white border-2 border-gray-200 hover:border-red-400 hover:text-red-600 text-gray-700 font-bold py-2.5 px-5 rounded-xl transition shadow-sm"
            >
              <span>🚪</span> Вийти
            </button>
            </div>
          </div>

          <div className="bg-white rounded-t-lg shadow-md border-b-2 border-gray-200">
            <div className="flex flex-wrap gap-2 p-4 sm:gap-0">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 sm:px-6 py-3 font-semibold transition-all border-b-4 ${
                    activeTab === tab.id
                      ? 'text-teal-600 border-teal-500 bg-teal-50'
                      : 'text-gray-600 border-transparent hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-b-lg shadow-md p-6 min-h-[50vh]">
            {activeTab === 'statistics' && <AdminStatistics />}
            {activeTab === 'categories' && <AdminCategories />}
            {activeTab === 'materials' && <AdminMaterials />}
            {activeTab === 'products' && <AdminProducts />}
            {activeTab === 'orders' && <AdminOrders />}
            {activeTab === 'settings' && <AdminSettings />}
            {activeTab === 'messages' && <AdminMessages />}
            {activeTab === 'account' && <AdminAccount />}
          </div>
        </section>
      </main>
    </div>
  );
};