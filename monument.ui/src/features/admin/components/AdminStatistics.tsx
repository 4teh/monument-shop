// src/features/admin/components/AdminStatistics.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { getOrdersAsync } from '@/services/api/orders.api';
import { Spinner } from '@/components/shared/Spinner';
import { Badge } from '@/components/shared/Badge';
import { TableWrapper, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/shared/Table';
import type { Order } from '@/types/models';

export const AdminStatistics: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Завантажуємо ТІЛЬКИ замовлення (швидше працює)
  useEffect(() => {
    const fetchStatsData = async () => {
      setIsLoading(true);
      try {
        const ordersData = await getOrdersAsync();
        setOrders(ordersData);
      } catch (error) {
        console.error("Помилка завантаження статистики", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStatsData();
  }, []);

  // Обчислення компактної статистики
  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    const inProgressOrders = orders.filter(o => o.status === 'in_progress').length;
    
    const totalRevenue = orders
      .filter(o => o.status === 'completed')
      .reduce((sum, o) => sum + o.totalPrice, 0);

    // Беремо 10 останніх замовлень (сортуємо за датою від найновішого)
    const recentOrders = [...orders]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);

    return {
      totalOrders,
      pendingOrders,
      inProgressOrders,
      totalRevenue,
      recentOrders,
    };
  }, [orders]);

  // 🔥 Використовуємо наш спільний компонент Badge
  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'completed': return <Badge variant="green">✓ Завершено</Badge>;
      case 'in_progress': return <Badge variant="blue">🔧 В роботі</Badge>;
      case 'pending': return <Badge variant="yellow">⏳ Очікує</Badge>;
      case 'cancelled': return <Badge variant="red">✕ Скасовано</Badge>;
      default: return null;
    }
  };

  if (isLoading) return <Spinner text="Синхронізація даних..." />;

  return (
    <div className="space-y-6">
      
      {/* 1. Компактна панель KPI (замість великих карток) */}
      <div className="flex flex-wrap items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <div className="flex items-center gap-3 pr-6 border-r border-gray-200">
          <span className="text-3xl">💰</span>
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Дохід (Виконано)</p>
            <p className="text-xl font-black text-green-600">{stats.totalRevenue.toLocaleString('uk-UA')} ₴</p>
          </div>
        </div>

        <div className="flex items-center gap-3 pr-6 border-r border-gray-200">
          <span className="text-3xl">📦</span>
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Всі замовлення</p>
            <p className="text-xl font-black text-gray-900">{stats.totalOrders}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-3xl">⚠️</span>
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Потребують уваги</p>
            <p className="text-sm font-bold text-gray-700">
              <span className="text-yellow-600">{stats.pendingOrders} нових</span> • <span className="text-blue-600">{stats.inProgressOrders} в роботі</span>
            </p>
          </div>
        </div>
      </div>

      {/* 2. Стрічка активності (Останні замовлення) на всю ширину */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <span>⚡</span> Стрічка активності (Останні 10 замовлень)
        </h2>
        
        {/* 🔥 Використовуємо нові компоненти таблиці */}
        <TableWrapper>
          <TableHeader>
            <TableHead className="w-1/5">Дата та ID</TableHead>
            <TableHead className="w-1/4">Клієнт</TableHead>
            <TableHead className="w-1/4">Замовлення</TableHead>
            <TableHead className="w-1/6">Сума</TableHead>
            <TableHead>Статус</TableHead>
          </TableHeader>
          
          <TableBody>
            {stats.recentOrders.length > 0 ? (
              stats.recentOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <div className="font-bold text-gray-900">
                      {new Date(order.date).toLocaleDateString('uk-UA', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </div>
                    <div className="text-xs text-gray-500 font-mono mt-0.5">{order.id}</div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="font-bold text-gray-800">{order.customerName}</div>
                    <div className="text-xs text-gray-500 font-mono mt-0.5">{order.customerPhone}</div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="font-medium text-gray-800">{order.productName}</div>
                    <div className="text-xs text-gray-500 font-bold mt-0.5">x{order.quantity} шт.</div>
                  </TableCell>
                  
                  <TableCell className="font-black text-teal-700 text-base">
                    {order.totalPrice.toLocaleString('uk-UA')} ₴
                  </TableCell>
                  
                  <TableCell>
                    {getStatusBadge(order.status)}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-gray-500 bg-gray-50">
                  <span className="text-4xl block mb-2">📭</span>
                  Замовлень поки немає
                </td>
              </tr>
            )}
          </TableBody>
        </TableWrapper>
      </div>
      
    </div>
  );
};