// src/features/admin/components/AdminMessages.tsx
import React, { useState, useEffect } from 'react';
import type { ContactMessage, MessageStatistics } from '@/types/models';
import { 
  getMessagesAsync, getMessageStatisticsAsync, markMessageAsReadAsync, 
  markMessageAsRepliedAsync, updateMessageNotesAsync, deleteMessageAsync 
} from '@/services/api/messages.api';

// 🔥 Імпортуємо твої спільні компоненти
import { Spinner } from '@/components/shared/Spinner';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { TableWrapper, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/shared/Table';

export const AdminMessages: React.FC = () => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [statistics, setStatistics] = useState<MessageStatistics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [expandedMessageId, setExpandedMessageId] = useState<string | null>(null);
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [tempNotes, setTempNotes] = useState("");

  const loadData = async () => {
    try {
      const [msgs, stats] = await Promise.all([
        getMessagesAsync(),
        getMessageStatisticsAsync()
      ]);
      setMessages(msgs);
      setStatistics(stats);
    } catch (error) {
      console.error("Помилка завантаження повідомлень", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    window.addEventListener('messagesUpdated', loadData);
    return () => window.removeEventListener('messagesUpdated', loadData);
  }, []);

  const handleToggleRead = async (id: string, currentStatus: boolean) => {
    try { await markMessageAsReadAsync(id, !currentStatus); } 
    catch (error) { alert("Не вдалося змінити статус"); }
  };

  const handleMarkReplied = async (id: string) => {
    try { await markMessageAsRepliedAsync(id); } 
    catch (error) { alert("Не вдалося позначити як відповідено"); }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Ви дійсно хочете видалити це повідомлення?")) {
      try { await deleteMessageAsync(id); } 
      catch (error) { alert("Не вдалося видалити"); }
    }
  };

  const handleSaveNotes = async (id: string) => {
    try {
      await updateMessageNotesAsync(id, tempNotes);
      setEditingNotesId(null);
    } catch (error) { alert("Не вдалося зберегти нотатки"); }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('uk-UA', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  if (isLoading) return <Spinner text="Завантаження повідомлень..." />;

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* 1. Компактна панель KPI (статистика повідомлень) */}
      {statistics && (
        <div className="flex flex-wrap items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-8 animate-fade-in">
          
          {/* Всього повідомлень */}
          <div className="flex items-center gap-3 pr-6 border-r border-gray-200">
            <span className="text-3xl">📬</span>
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Всього</p>
              <p className="text-xl font-black text-blue-600">{statistics.totalMessages}</p>
            </div>
          </div>

          {/* Непрочитані */}
          <div className="flex items-center gap-3 pr-6 border-r border-gray-200">
            <span className="text-3xl">🔴</span>
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Непрочитані</p>
              <p className="text-xl font-black text-red-600">{statistics.unreadMessages}</p>
            </div>
          </div>

          {/* Очікують відповіді */}
          <div className="hidden sm:flex items-center gap-3 pr-6 border-r border-gray-200">
            <span className="text-3xl">⏳</span>
            <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Очікують</p>
                <p className="text-xl font-black text-orange-500">{statistics.unrepliedMessages}</p>
            </div>
            </div>

            {/* Вирішено (Відповіли) */}
            <div className="hidden md:flex items-center gap-3 pr-6"> 
            <span className="text-3xl">✅</span>
            <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Вирішено</p>
                <p className="text-xl font-black text-green-600">{statistics.repliedMessages}</p>
            </div>
            </div>
          
        </div>
      )}

      {/* 2. Таблиця повідомлень (Використовуємо твої компоненти) */}
      {messages.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center text-gray-500">
          <span className="text-4xl block mb-2">📭</span>
          У вас поки немає нових повідомлень
        </div>
      ) : (
        <TableWrapper>
          <TableHeader>
            <TableHead>Статус</TableHead>
            <TableHead>Від кого</TableHead>
            <TableHead>Контакти</TableHead>
            <TableHead>Дата</TableHead>
            <TableHead className="text-right">Дії</TableHead>
          </TableHeader>
          <TableBody>
            {messages.map((msg) => (
              <React.Fragment key={msg.id}>
                <TableRow 
                  className={`cursor-pointer ${!msg.isRead ? 'bg-blue-50/30' : ''}`}
                  onClick={() => {
                    setExpandedMessageId(expandedMessageId === msg.id ? null : msg.id);
                    if (!msg.isRead && expandedMessageId !== msg.id) {
                      handleToggleRead(msg.id, false);
                    }
                  }}
                >
                  <TableCell>
                    <div className="flex gap-2">
                      {/* 🔥 Використовуємо твій Badge */}
                      {!msg.isRead && <Badge variant="red">НОВЕ</Badge>}
                      {msg.repliedAt && <Badge variant="green">ВІДПОВІЛИ</Badge>}
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold text-gray-900">{msg.name}</TableCell>
                  <TableCell className="text-gray-600">
                    {msg.phone && <div className="mb-1">📞 {msg.phone}</div>}
                    {msg.email && <div>📧 {msg.email}</div>}
                  </TableCell>
                  <TableCell className="text-gray-500">{formatDate(msg.createdAt)}</TableCell>
                  <TableCell className="text-right">
                    <span className="text-gray-400 text-xl">
                      {expandedMessageId === msg.id ? '🔼' : '🔽'}
                    </span>
                  </TableCell>
                </TableRow>

                {expandedMessageId === msg.id && (
                  <TableRow className="bg-gray-50 border-b-2 border-gray-200 hover:bg-gray-50">
                    <td colSpan={5} className="p-6">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div>
                          <h4 className="font-bold text-gray-700 mb-2 uppercase text-xs">Текст повідомлення:</h4>
                          <div className="bg-white p-4 rounded-lg border border-gray-200 text-gray-800 whitespace-pre-wrap">
                            {msg.message}
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <h4 className="font-bold text-gray-700 uppercase text-xs">Нотатки менеджера:</h4>
                            {editingNotesId !== msg.id && (
                              <button onClick={() => { setEditingNotesId(msg.id); setTempNotes(msg.notes || ""); }} 
                                      className="text-teal-600 hover:text-teal-800 text-xs font-bold">
                                ✎ Редагувати
                              </button>
                            )}
                          </div>
                          
                          {editingNotesId === msg.id ? (
                            <div className="space-y-2">
                              <textarea
                                value={tempNotes}
                                onChange={(e) => setTempNotes(e.target.value)}
                                className="w-full p-3 border-2 border-teal-300 rounded-lg focus:outline-none"
                                rows={3}
                                placeholder="Наприклад: Зателефонував, домовились про зустріч..."
                              />
                              <div className="flex gap-2">
                                {/* 🔥 Використовуємо твій Button */}
                                <Button variant="primary" size="sm" onClick={() => handleSaveNotes(msg.id)}>
                                  Зберегти
                                </Button>
                                <Button variant="cancel" size="sm" onClick={() => setEditingNotesId(null)}>
                                  Скасувати
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 text-gray-800 whitespace-pre-wrap min-h-[5rem] italic text-sm">
                              {msg.notes || "Немає нотаток"}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-6 flex flex-wrap gap-3 border-t border-gray-200 pt-4">
                        {/* 🔥 Використовуємо твій Button для дій */}
                        {!msg.repliedAt && (
                          <Button variant="success" size="sm" onClick={() => handleMarkReplied(msg.id)}>
                            ✅ Позначити як "Відповіли"
                          </Button>
                        )}
                        <Button variant="cancel" size="sm" onClick={() => handleToggleRead(msg.id, msg.isRead)}>
                          {msg.isRead ? 'Позначити як непрочитане' : 'Позначити як прочитане'}
                        </Button>
                        <div className="flex-grow"></div>
                        <Button variant="danger" size="sm" onClick={() => handleDelete(msg.id)}>
                          🗑️ Видалити
                        </Button>
                      </div>
                    </td>
                  </TableRow>
                )}
              </React.Fragment>
            ))}
          </TableBody>
        </TableWrapper>
      )}
    </div>
  );
};