// src/pages/Admin.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // 🔥 Додали імпорт для навігації
import { AdminProducts } from '../features/admin/components/AdminProducts';
import { AdminOrders } from '../features/admin/components/AdminOrders';
import { AdminStatistics } from '../features/admin/components/AdminStatistics';
import { AdminCategories } from '../features/admin/components/AdminCategories';
import { AdminMaterials } from '../features/admin/components/AdminMaterials';
import { AdminSettings } from '../features/admin/components/AdminSettings';
import { Navigate } from 'react-router-dom';

type TabType = 'statistics' | 'products' | 'orders' | 'categories' | 'materials' | 'settings';

export const Admin: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('statistics');
  const navigate = useNavigate(); // 🔥 Ініціалізуємо хук навігації
  const token = localStorage.getItem('auth_token');
    if (!token) { return <Navigate to="/login" replace />; }

  const tabs = [
    { id: 'statistics' as TabType, label: '📊 Статистика', icon: '📊' },
    { id: 'orders' as TabType, label: '🛒 Замовлення', icon: '🛒' },
    { id: 'products' as TabType, label: '📦 Товари', icon: '📦' },
    { id: 'categories' as TabType, label: '📂 Категорії', icon: '📂' },
    { id: 'materials' as TabType, label: '🪨 Матеріали', icon: '🪨' },
    { id: 'settings' as TabType, label: '⚙️ Налаштування', icon: '⚙️' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      
      <main className="flex-grow">
        <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-8">
          
          {/* 🔥 Змінено: Flex-контейнер для заголовка та кнопки */}
          <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">🔐 Адмін Панель</h1>
              <p className="text-gray-600 mt-2">
                Управління товарами, матеріалами, замовленнями та статистикою
              </p>
            </div>
            
            {/* 🔥 Нова кнопка */}
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 bg-white border-2 border-gray-200 hover:border-teal-500 hover:text-teal-600 text-gray-700 font-bold py-2.5 px-5 rounded-xl transition shadow-sm"
            >
              <span>🏠</span> На головну
            </button>
          </div>

          {/* Таби */}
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

          {/* Вміст табів */}
          <div className="bg-white rounded-b-lg shadow-md p-6 min-h-[50vh]">
            {activeTab === 'statistics' && <AdminStatistics />}
            {activeTab === 'categories' && <AdminCategories />}
            {activeTab === 'materials' && <AdminMaterials />}
            {activeTab === 'products' && <AdminProducts />}
            {activeTab === 'orders' && <AdminOrders />}
            {activeTab === 'settings' && <AdminSettings />}
          </div>
        </section>
      </main>

    </div>
  );
};