import { Fragment, useState } from 'react';
import { Badge } from '@/components/shared/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/shared/Table';
import { markMessageAsRead } from '@/services/api/messages.api';
import { useMessages, useMessageStatistics } from '@/services/queries';
import type { ContactMessage } from '@/types/models';
import { useAdminMutation } from '../hooks/useAdminMutation';
import { EmptyState } from './EmptyState';
import { Kpi, KpiBar } from './Kpi';
import { MessageDetails } from './MessageDetails';
import { Pagination } from './Pagination';
import { QueryStatus } from './QueryStatus';

const formatDateTime = (iso: string) => new Date(iso).toLocaleString('uk-UA', { dateStyle: 'short', timeStyle: 'short' });

export const AdminMessages = () => {
  const [page, setPage] = useState(1);
  const messages = useMessages({ page });
  const statistics = useMessageStatistics();
  const [openId, setOpenId] = useState<string | null>(null);
  const { mutate: markAsRead } = useAdminMutation((id: string) => markMessageAsRead(id, true), {
    invalidates: ['messages'],
    errorMessage: 'Не вдалося змінити статус',
  });

  if (!messages.data || !statistics.data) return <QueryStatus queries={[messages, statistics]} />;

  const { totalMessages, unreadMessages, unrepliedMessages, repliedMessages } = statistics.data;

  const toggle = ({ id, isRead }: ContactMessage) => {
    const isOpening = openId !== id;
    setOpenId(isOpening ? id : null);
    if (isOpening && !isRead) markAsRead(id);
  };

  return (
    <div className="space-y-6">
      <KpiBar>
        <Kpi icon="📬" label="Всього" value={totalMessages} />
        <Kpi icon="🔴" label="Непрочитані" value={unreadMessages} valueClass="text-red-600" />
        <Kpi icon="⏳" label="Очікують відповіді" value={unrepliedMessages} valueClass="text-orange-500" />
        <Kpi icon="✅" label="Відповіли" value={repliedMessages} valueClass="text-green-600" />
      </KpiBar>

      {messages.data.totalItems === 0 ? (
        <EmptyState icon="📭" title="Повідомлень поки немає" />
      ) : (
        <Table>
          <TableHeader>
            <TableHead>Статус</TableHead>
            <TableHead>Від кого</TableHead>
            <TableHead>Контакти</TableHead>
            <TableHead>Дата</TableHead>
            <TableHead className="text-right">Подробиці</TableHead>
          </TableHeader>
          <TableBody>
            {messages.data.items.map(message => {
              const isOpen = openId === message.id;
              return (
                <Fragment key={message.id}>
                  <TableRow className={`cursor-pointer ${message.isRead ? '' : 'bg-blue-50/30'}`} onClick={() => toggle(message)}>
                    <TableCell className="space-x-2">
                      {!message.isRead && <Badge variant="red">Нове</Badge>}
                      {message.repliedAt && <Badge variant="green">Відповіли</Badge>}
                    </TableCell>
                    <TableCell className="font-semibold text-gray-900">{message.name}</TableCell>
                    <TableCell className="text-gray-600">
                      <div>{message.phone}</div>
                      <div>{message.email}</div>
                    </TableCell>
                    <TableCell className="text-gray-500">{formatDateTime(message.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <button aria-expanded={isOpen} aria-label="Подробиці" className="text-gray-500 text-lg p-1">{isOpen ? '▴' : '▾'}</button>
                    </TableCell>
                  </TableRow>
                  {isOpen && (
                    <tr className="bg-gray-50">
                      <td colSpan={5} className="p-6"><MessageDetails message={message} /></td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </TableBody>
        </Table>
      )}
      <Pagination page={page} totalPages={messages.data.totalPages} onChange={setPage} />
    </div>
  );
};
