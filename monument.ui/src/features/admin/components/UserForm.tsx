import { useState } from 'react';
import { Input } from '@/components/shared/Input';
import { createUser } from '@/services/api/users.api';
import type { UserRole } from '@/types/models';
import { getFieldErrors } from '@/utils/apiError';
import { useAdminMutation } from '../hooks/useAdminMutation';
import { NEW_PASSWORD_FIELD } from '../utils/passwordField';
import { ROLE_LABELS } from '../utils/roleLabels';
import { FormCard } from './FormCard';

export const UserForm = ({ onClose }: { onClose: () => void }) => {
  const [form, setForm] = useState({ username: '', password: '', role: 'manager' as UserRole });
  const { mutate: save, error, isPending } = useAdminMutation(() => createUser(form), {
    invalidates: ['users'],
    errorMessage: 'Не вдалося створити користувача',
    onSuccess: onClose,
  });
  const fieldErrors = getFieldErrors(error);

  return (
    <FormCard title="➕ Новий користувач" isSaving={isPending} onSubmit={save} onCancel={onClose}>
      <div className="max-w-md space-y-5">
        <Input label="Логін" required maxLength={50} autoComplete="off" error={fieldErrors.username} value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
        <Input label="Пароль" {...NEW_PASSWORD_FIELD} error={fieldErrors.password} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
        <Input as="select" label="Роль" value={form.role} onChange={e => setForm({ ...form, role: e.target.value as UserRole })}>
          {Object.entries(ROLE_LABELS).map(([role, label]) => <option key={role} value={role}>{label}</option>)}
        </Input>
      </div>
    </FormCard>
  );
};
