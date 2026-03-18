// src/features/admin/components/OrderTimeline.tsx
import React, { useMemo } from 'react';
import type { Order } from '@/types/models';
import { Badge } from '@/components/shared/Badge';

interface OrderTimelineProps {
  orders: Order[];
  onOrderClick: (order: Order) => void; // 🔥 Додано пропс для кліку
}

export const OrderTimeline: React.FC<OrderTimelineProps> = ({ orders, onOrderClick }) => {
  const groupedOrders = useMemo(() => {
    const grouped: Record<string, Order[]> = {};

    orders
      .filter((o) => o.status !== 'cancelled' && o.completionDate)
      .forEach((order) => {
        const date = order.completionDate ? order.completionDate.split('T')[0] : 'Без дати';
        if (!grouped[date]) {
          grouped[date] = [];
        }
        grouped[date].push(order);
      });

    const sortedKeys = Object.keys(grouped).sort();
    
    return sortedKeys.reduce((acc, key) => {
      acc[key] = grouped[key].sort((a, b) => {
        if (a.status === 'completed' && b.status !== 'completed') return 1;
        if (a.status !== 'completed' && b.status === 'completed') return -1;
        return 0;
      });
      return acc;
    }, {} as Record<string, Order[]>);
  }, [orders]);

  const getCardStyle = (status: Order['status']) => {
    switch (status) {
      case 'pending': return 'border-l-yellow-400 bg-white';
      case 'in_progress': return 'border-l-blue-400 bg-blue-50/30';
      case 'completed': return 'border-l-green-400 bg-gray-50 opacity-75 hover:opacity-100';
      default: return 'border-l-gray-400 bg-white';
    }
  };

  const getStatusInfo = (status: Order['status']): { variant: 'yellow'|'blue'|'green'|'red', text: string } => {
    switch (status) {
      case 'pending': return { variant: 'yellow', text: 'Очікує' };
      case 'in_progress': return { variant: 'blue', text: 'В роботі' };
      case 'completed': return { variant: 'green', text: 'Завершено' };
      default: return { variant: 'red', text: 'Невідомо' };
    }
  };

  if (Object.keys(groupedOrders).length === 0) {
    return (
      <div className="bg-gray-50 rounded-xl p-10 border-2 border-dashed border-gray-200 text-center">
        <span className="text-5xl block mb-4">📅</span>
        <p className="text-gray-800 text-lg font-bold mb-1">Планувальник порожній</p>
        <p className="text-gray-500 font-medium text-sm">Немає активних замовлень із встановленими дедлайнами.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {Object.entries(groupedOrders).map(([date, dateOrders]) => {
        const isNoDate = date === 'Без дати';
        let isToday = false;
        let isPassed = false;
        let formattedDate = '';
        let daysUntil: number | null = null;

        if (!isNoDate) {
          const dateObj = new Date(date);
          const today = new Date();
          today.setHours(0, 0, 0, 0); 
          const currentOrderDate = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());

          const timeDiff = currentOrderDate.getTime() - today.getTime();
          daysUntil = Math.ceil(timeDiff / (1000 * 3600 * 24));

          isToday = daysUntil === 0;
          isPassed = daysUntil < 0;
          formattedDate = dateObj.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' });
        }

        return (
          <div key={date} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm relative">
            
            {/* ШАПКА ГРУПИ */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b-2 border-gray-100">
              <div className="flex items-center gap-3">
                <div className={`px-4 py-2 rounded-lg font-bold tracking-wide uppercase text-sm ${
                    isToday ? 'bg-red-100 text-red-900 border border-red-200' 
                  : isPassed ? 'bg-gray-800 text-white' 
                  : isNoDate ? 'bg-gray-200 text-gray-800' 
                  : 'bg-indigo-50 text-indigo-900 border border-indigo-100'
                }`}>
                  {isToday ? '🔥 СЬОГОДНІ' : isPassed ? '⚠️ ПРОСТРОЧЕНО' : isNoDate ? '❓ БЕЗ ДАТИ' : `📅 ${formattedDate}`}
                </div>
                
                {!isNoDate && daysUntil !== null && (
                  <Badge variant={isPassed ? 'red' : isToday ? 'orange' : daysUntil <= 3 ? 'yellow' : 'green'} className="normal-case px-3 py-1.5 text-xs">
                    {isPassed ? `Прострочено на ${Math.abs(daysUntil)} дн.` 
                    : isToday ? 'Дедлайн сьогодні!' 
                    : `Залишилось ${daysUntil} дн.`}
                  </Badge>
                )}
              </div>
              
              <span className="text-sm font-bold text-gray-500 bg-gray-100 px-3 py-1.5 rounded-md border border-gray-200">
                Замовлень: {dateOrders.length}
              </span>
            </div>

            {/* КАРТКИ ЗАМОВЛЕНЬ */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {dateOrders.map((order) => {
                const statusInfo = getStatusInfo(order.status);
                
                return (
                  // 🔥 Робимо всю картку клікабельною (cursor-pointer) і додаємо ефект наведення
                  <div 
                    key={order.id} 
                    onClick={() => onOrderClick(order)}
                    className={`cursor-pointer rounded-xl p-5 border border-y-gray-200 border-r-gray-200 border-l-4 transition-all duration-200 hover:shadow-lg hover:border-y-indigo-300 hover:border-r-indigo-300 transform hover:-translate-y-1 ${getCardStyle(order.status)}`}
                  >
                    
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1 pr-3">
                        <p className="font-bold text-gray-900 text-base leading-tight mb-2">
                          {order.productName}
                        </p>
                        <Badge variant={statusInfo.variant}>{statusInfo.text}</Badge>
                      </div>
                      <span className="text-xl font-black text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                        ×{order.quantity}
                      </span>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-3 mb-4 border border-gray-100 text-sm">
                      <p className="font-bold text-gray-800 mb-1">👤 {order.customerName}</p>
                      {/* 🔥 Зробили телефон звичайним текстом замість <a> */}
                      <p className="text-gray-600 flex items-center gap-1 font-mono font-semibold">
                        📞 {order.customerPhone}
                      </p>
                    </div>

                    <div className="space-y-2 text-xs pt-3 border-t border-gray-100">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500 font-medium">ID замовлення:</span> 
                        <span className="font-mono font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">{order.id}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500 font-medium">Сума:</span> 
                        <span className="font-black text-gray-900 text-sm">{order.totalPrice.toLocaleString('uk-UA')} ₴</span>
                      </div>
                      
                      {order.notes && (
                        <div className="mt-3 bg-yellow-50/50 p-3 rounded-lg border border-yellow-100">
                          <p className="text-yellow-800 font-bold mb-1 uppercase tracking-wider text-[10px]">⚠️ Нотатки майстру:</p>
                          <p className="text-gray-700 italic leading-relaxed line-clamp-3">
                            {order.notes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};