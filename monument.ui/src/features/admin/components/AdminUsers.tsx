import { useState } from 'react';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/shared/Table';
import { setUserActive } from '@/services/api/users.api';
import { useCurrentUser, useUsers } from '@/services/queries';
import type { User } from '@/types/models';
import { formatDate } from '@/utils/format';
import { useAdminMutation } from '../hooks/useAdminMutation';
import { ROLE_LABELS } from '../utils/roleLabels';
import { AdminHeader } from './AdminHeader';
import { QueryStatus } from './QueryStatus';
import { UserForm } from './UserForm';

export const AdminUsers = () => {
  const users = useUsers();
  const currentUser = useCurrentUser();
  const [isCreating, setIsCreating] = useState(false);
  const { mutate: toggle, isPending } = useAdminMutation((user: User) => setUserActive(user.id, !user.isActive), {
    invalidates: ['users'],
    errorMessage: 'Не вдалося змінити доступ',
  });

  if (!users.data || !currentUser.data) return <QueryStatus queries={[users, currentUser]} />;
  if (isCreating) return <UserForm onClose={() => setIsCreating(false)} />;

  return (
    <div className="space-y-6">
      <AdminHeader title="Користувачі" description="Хто має доступ до панелі">
        <Button onClick={() => setIsCreating(true)}>+ Додати користувача</Button>
      </AdminHeader>

      <Table>
        <TableHeader>
          <TableHead>Логін</TableHead>
          <TableHead>Роль</TableHead>
          <TableHead>Останній вхід</TableHead>
          <TableHead>Доступ</TableHead>
          <TableHead className="text-right">Дії</TableHead>
        </TableHeader>
        <TableBody>
          {users.data.map(user => (
            <TableRow key={user.id}>
              <TableCell className="font-bold text-gray-900 text-base">{user.username}</TableCell>
              <TableCell className="text-gray-600">{ROLE_LABELS[user.role]}</TableCell>
              <TableCell className="text-gray-600">{user.lastLogin ? formatDate(user.lastLogin) : 'Ще не було'}</TableCell>
              <TableCell><Badge variant={user.isActive ? 'green' : 'red'}>{user.isActive ? 'Активний' : 'Вимкнений'}</Badge></TableCell>
              <TableCell className="text-right">
                {user.id !== currentUser.data.id && (
                  <Button variant={user.isActive ? 'danger' : 'outline'} size="sm" disabled={isPending} onClick={() => toggle(user)}>
                    {user.isActive ? 'Вимкнути' : 'Увімкнути'}
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
