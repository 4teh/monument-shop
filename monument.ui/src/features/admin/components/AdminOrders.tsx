// src/features/admin/components/AdminOrders.tsx
import React, { useState, useEffect } from 'react';
import { useAdminOrdersLogic } from '../hooks/useAdminData';
import { OrderTimeline } from './OrderTimeline';
import { Spinner } from '@/components/shared/Spinner';
import { Button } from '@/components/shared/Button';
import { Badge } from '@/components/shared/Badge';
import { TableWrapper, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/shared/Table';
import type { Order } from '@/types/models';

const TABLE_COLUMNS = [
  { key: 'id', label: 'ID / Дата', align: 'left' },
  { key: 'client', label: 'Клієнт', align: 'left' },
  { key: 'product', label: 'Товар', align: 'left' },
  { key: 'price', label: 'Сума (₴)', align: 'left' },
  { key: 'deadline', label: 'Дедлайн', align: 'left' },
  { key: 'status', label: 'Статус', align: 'left' },
  { key: 'actions', label: 'Дії', align: 'center' },
];

export const AdminOrders: React.FC = () => {
  const { orders, isLoading, removeOrder, updateOrder, stats } = useAdminOrdersLogic();

  const [viewMode, setViewMode] = useState<'table' | 'timeline'>('table');
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  
  const [isSaving, setIsSaving] = useState(false);
  const [showSyncStatus, setShowSyncStatus] = useState(false);

  useEffect(() => {
    const handleSync = () => {
      if (!isSaving) {
        setShowSyncStatus(true);
        setTimeout(() => setShowSyncStatus(false), 2000);
      }
    };
    window.addEventListener('ordersUpdated', handleSync);
    return () => window.removeEventListener('ordersUpdated', handleSync);
  }, [isSaving]);

  const getStatusInfo = (status: any): { variant: 'yellow'|'blue'|'green'|'red', text: string } => {
    const s = String(status).toLowerCase();
    switch (s) {
      case '0':
      case 'pending': return { variant: 'yellow', text: '⏳ Очікує' };
      case '1':
      case 'inprogress':
      case 'in_progress': return { variant: 'blue', text: '🔧 В роботі' };
      case '2':
      case 'completed': return { variant: 'green', text: '✓ Завершено' };
      case '3':
      case 'cancelled': return { variant: 'red', text: '✕ Скасовано' };
      default: return { variant: 'yellow', text: 'Невідомо' };
    }
  };

  const getStatusColorClass = (status: any) => {
    const s = String(status).toLowerCase();
    switch (s) {
      case '0':
      case 'pending': return 'bg-yellow-50 text-yellow-800 border-yellow-200';
      case '1':
      case 'inprogress':
      case 'in_progress': return 'bg-blue-50 text-blue-800 border-blue-200';
      case '2':
      case 'completed': return 'bg-green-50 text-green-800 border-green-200';
      case '3':
      case 'cancelled': return 'bg-red-50 text-red-800 border-red-200';
      default: return 'bg-gray-50 text-gray-800 border-gray-200';
    }
  };

  const getNormalizedStatusForSelect = (status: any): string => {
    const s = String(status).toLowerCase();
    if (s === '0' || s === 'pending') return 'Pending';
    if (s === '1' || s === 'inprogress' || s === 'in_progress') return 'InProgress';
    if (s === '2' || s === 'completed') return 'Completed';
    if (s === '3' || s === 'cancelled') return 'Cancelled';
    return 'Pending';
  };

  const handleSaveOrder = () => {
    if (!editingOrder) return;
    
    setIsSaving(true);
    updateOrder(editingOrder)
      .then(() => {
        setEditingOrder(null);
      })
      .catch((err) => {
        console.error(err);
        alert("Помилка збереження. Перевірте дані.");
      })
      .finally(() => {
        setTimeout(() => setIsSaving(false), 1000);
      });
  };

  const handleDeleteOrder = (id: string) => {
    if (window.confirm('Видалити замовлення?')) {
      setIsSaving(true);
      removeOrder(id).finally(() => {
        setTimeout(() => setIsSaving(false), 800);
      });
    }
  };

  if (isLoading && orders.length === 0) return <Spinner text="Завантаження списку замовлень..." />;

  return (
    <div className="space-y-6">
      
      {/* КОМПАКТНА ПАНЕЛЬ KPI */}
      <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-3 pr-6 border-r border-gray-200">
            <span className="text-3xl">📦</span>
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Всі замовлення</p>
              <div className="flex items-center gap-3">
                <p className="text-xl font-black text-gray-900">{stats.total}</p>
                <div className="flex items-center min-h-[20px]">
                  <span className={`text-[10px] font-bold transition-opacity duration-300 ${isSaving ? 'opacity-100 text-teal-600' : 'opacity-0 text-transparent'}`}>
                    ⏳ Збереження...
                  </span>
                  {showSyncStatus && !isSaving && (
                    <span className="text-[10px] font-bold text-amber-600 animate-pulse flex items-center gap-1">
                      ⚡ Синхронізація
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-3xl">✅</span>
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Завершено</p>
              <p className="text-xl font-black text-green-600">{stats.completed}</p>
            </div>
          </div>
        </div>

        {!editingOrder && (
          <div className="flex gap-1 bg-gray-50 rounded-lg p-1 border border-gray-200 self-center">
            <button
              onClick={() => setViewMode('table')}
              className={`px-4 py-2 rounded-md text-xs font-bold transition-all ${
                viewMode === 'table' ? 'bg-white text-indigo-600 shadow-sm border border-gray-200' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              📊 Таблиця
            </button>
            <button
              onClick={() => setViewMode('timeline')}
              className={`px-4 py-2 rounded-md text-xs font-bold transition-all ${
                viewMode === 'timeline' ? 'bg-white text-indigo-600 shadow-sm border border-gray-200' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              📅 Календар
            </button>
          </div>
        )}
      </div>

      {/* ФОРМА РЕДАГУВАННЯ ЗАМОВЛЕННЯ */}
      {editingOrder && (
        <div className={`bg-gray-50 rounded-xl p-6 border-2 shadow-sm animate-fade-in transition-colors duration-500 ${isSaving ? 'border-green-400 bg-green-50' : 'border-indigo-200'}`}>
          <div className="flex justify-between items-center mb-6 border-b-2 border-indigo-100 pb-3">
            <h3 className="text-2xl font-bold text-gray-800">
              📋 Деталі (ID: <span className="font-mono text-indigo-600">{editingOrder.id}</span>)
            </h3>
            <button onClick={() => setEditingOrder(null)} className="text-gray-500 hover:text-gray-700 text-2xl font-bold transition transform hover:scale-110">✕</button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2 border-b pb-2"><span>👤</span> Клієнт</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><span className="text-gray-500 block mb-1">Ім'я:</span> <span className="font-bold text-gray-800 text-base">{editingOrder.customerName}</span></div>
                  <div><span className="text-gray-500 block mb-1">Телефон:</span> <a href={`tel:${editingOrder.customerPhone}`} className="font-bold font-mono text-indigo-600 hover:text-indigo-800 text-base">{editingOrder.customerPhone}</a></div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2 border-b pb-2"><span>🛍️</span> Товар</h4>
                <div className="space-y-4 text-sm">
                  <div><span className="text-gray-500 block mb-1">Назва:</span> <span className="font-bold text-gray-800 text-lg">{editingOrder.productName}</span></div>
                  <div className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded-lg">
                    <div><span className="text-gray-500 block mb-1">Кількість:</span> <span className="font-bold text-gray-800 text-lg">×{editingOrder.quantity} шт.</span></div>
                    <div><span className="text-gray-500 block mb-1">Сума:</span> <span className="font-black text-indigo-500 text-xl">{editingOrder.totalPrice.toLocaleString('uk-UA')} ₴</span></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm space-y-5 h-full">
                <h4 className="font-bold text-gray-900 flex items-center gap-2 border-b pb-2"><span>⚙️</span> Керування виконанням</h4>
                
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Статус замовлення</label>
                  <select
                    value={getNormalizedStatusForSelect(editingOrder.status)}
                    onChange={(e) => setEditingOrder({ ...editingOrder, status: e.target.value as Order['status'] })}
                    className={`w-full border-2 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold transition ${getStatusColorClass(editingOrder.status)}`}
                  >
                    <option value="Pending">⏳ Очікує</option>
                    <option value="InProgress">🔧 В роботі</option>
                    <option value="Completed">✓ Завершено</option>
                    <option value="Cancelled">✕ Скасовано</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Дедлайн (Дата виготовлення)</label>
                  <input
                    type="date"
                    value={editingOrder.completionDate ? editingOrder.completionDate.split('T')[0] : ''}
                    onChange={(e) => setEditingOrder({ 
                      ...editingOrder, 
                      completionDate: e.target.value ? new Date(e.target.value).toISOString() : null as any 
                    })}
                    className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500 font-medium text-gray-800"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Нотатки для майстра</label>
                  <textarea
                    value={editingOrder.notes || ''}
                    onChange={(e) => setEditingOrder({ ...editingOrder, notes: e.target.value })}
                    className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 h-24 resize-none focus:outline-none focus:border-indigo-500 text-gray-800"
                    placeholder="Специфічні вимоги, побажання клієнта, розміри..."
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t-2 border-indigo-100">
            <Button variant="primary" className="w-full sm:w-auto" onClick={handleSaveOrder} disabled={isSaving}>
              {isSaving ? '⏳ Обробка...' : '✓ Зберегти'}
            </Button>
            <Button variant="outline" className="w-full sm:w-auto" onClick={() => setEditingOrder(null)}>
              Скасувати
            </Button>
          </div>
        </div>
      )}

      {/* ТАБЛИЦЯ АБО ТАЙМЛАЙН */}
      {!editingOrder && (
        <>
          {viewMode === 'table' ? (
            <TableWrapper>
              <TableHeader>
                {TABLE_COLUMNS.map((col) => (
                  <TableHead key={col.key} className={`text-${col.align}`}>
                    {col.label}
                  </TableHead>
                ))}
              </TableHeader>
              <TableBody>
                {orders.map((order) => {
                  const completionDate = order.completionDate ? new Date(order.completionDate) : null;
                  const today = new Date();
                  const daysUntil = completionDate
                    ? Math.ceil((completionDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
                    : null;

                  const statusInfo = getStatusInfo(order.status);
                  const normalizedStatus = getNormalizedStatusForSelect(order.status);
                  
                  // 🔥 НОВА ЛОГІКА: Перевірка чи замовлення вже закрите (виконане/скасоване)
                  const isFinished = normalizedStatus === 'Completed';
                  const isCancelled = normalizedStatus === 'Cancelled';

                  return (
                    <TableRow key={order.id}>
                      
                      <TableCell>
                        <div className="text-gray-900 font-bold mb-1">{new Date(order.date).toLocaleDateString('uk-UA')}</div>
                        <div className="text-gray-500 font-mono text-[10px] tracking-tighter">{order.id}</div>
                      </TableCell>
                      
                      <TableCell>
                        <div className="text-gray-900 font-bold text-base mb-1">{order.customerName}</div>
                        <div className="text-gray-500 font-mono text-xs">{order.customerPhone}</div>
                      </TableCell>
                      
                      <TableCell>
                        <div className="text-gray-900 font-medium mb-1">{order.productName}</div>
                        <div className="text-gray-500 text-xs font-bold">x{order.quantity} шт.</div>
                      </TableCell>
                      
                      <TableCell className="text-teal-700 font-black text-base whitespace-nowrap">
                        {order.totalPrice.toLocaleString('uk-UA')}
                      </TableCell>
                      
                      <TableCell className="whitespace-nowrap">
                        {/* 🔥 НОВА ЛОГІКА ВІДОБРАЖЕННЯ ДЕДЛАЙНУ */}
                        {isFinished ? (
                          <Badge variant="green" className="normal-case px-2.5 py-1.5 text-[11px]">
                            ✅ Виконано
                          </Badge>
                        ) : isCancelled ? (
                          <Badge variant="gray" className="normal-case px-2.5 py-1.5 text-[11px]">
                            ➖ Не актуально
                          </Badge>
                        ) : daysUntil !== null ? (
                          <Badge variant={daysUntil < 0 ? 'red' : daysUntil <= 3 ? 'orange' : 'green'} className="normal-case px-2.5 py-1.5 text-[11px]">
                            {daysUntil < 0 ? `⚠️ ПРОСТРОЧЕНО` : `⏳ Залишилось ${daysUntil} дн.`}
                          </Badge>
                        ) : (
                          <span className="text-gray-400 italic text-xs">Не вказано</span>
                        )}
                      </TableCell>

                      <TableCell>
                         <Badge variant={statusInfo.variant}>{statusInfo.text}</Badge>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col sm:flex-row gap-2 justify-center">
                          <Button variant="outline" size="sm" onClick={() => { setEditingOrder(order); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                            ✎ Деталі
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => handleDeleteOrder(order.id)}>
                            🗑️
                          </Button>
                        </div>
                      </TableCell>

                    </TableRow>
                  );
                })}
              </TableBody>
            </TableWrapper>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden p-6">
              <OrderTimeline 
                orders={orders} 
                onOrderClick={(order) => {
                  setEditingOrder(order);
                  setViewMode('table'); 
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }} 
              />
            </div>
          )}

          {orders.length === 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden text-center py-20">
              <span className="text-6xl block mb-4">📭</span>
              <p className="text-gray-500 text-xl font-bold">Замовлень поки немає</p>
              <p className="text-gray-400 text-sm mt-2">Коли клієнт оформить замовлення на сайті, воно з'явиться тут автоматично.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};