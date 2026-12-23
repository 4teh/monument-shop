import { Fragment, useState } from 'react';
import { Badge } from '@/components/shared/Badge';
import { ChevronDownIcon } from '@/components/shared/icons';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/shared/Table';
import { markMessageAsRead } from '@/services/api/messages.api';
import { useMessages, useMessageStatistics } from '@/services/queries';
import type { ContactMessage } from '@/types/models';
import { useAdminMutation } from '../hooks/useAdminMutation';
import { AdminHeader } from './AdminHeader';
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
      <AdminHeader title="Повідомлення" />
      <KpiBar>
        <Kpi label="Усього" value={totalMessages} />
        <Kpi label="Непрочитані" value={unreadMessages} />
        <Kpi label="Очікують відповіді" value={unrepliedMessages} />
        <Kpi label="Відповіли" value={repliedMessages} />
      </KpiBar>

      {messages.data.totalItems === 0 ? (
        <EmptyState title="Повідомлень поки немає" />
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
                  <TableRow className={`cursor-pointer ${message.isRead ? '' : 'bg-gold/5'}`} onClick={() => toggle(message)}>
                    <TableCell className="space-x-2">
                      {!message.isRead && <Badge variant="yellow">Нове</Badge>}
                      {message.repliedAt && <Badge variant="green">Відповіли</Badge>}
                    </TableCell>
                    <TableCell className="font-medium text-slate-900">{message.name}</TableCell>
                    <TableCell className="text-slate-600">
                      <div>{message.phone}</div>
                      <div>{message.email}</div>
                    </TableCell>
                    <TableCell className="text-slate-500">{formatDateTime(message.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <button aria-expanded={isOpen} aria-label="Подробиці" className="rounded-lg p-2 text-slate-500"><ChevronDownIcon className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} /></button>
                    </TableCell>
                  </TableRow>
                  {isOpen && (
                    <tr className="bg-slate-50">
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
