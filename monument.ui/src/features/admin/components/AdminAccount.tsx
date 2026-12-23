import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import { changePassword } from '@/services/api/auth.api';
import { getApiErrorMessage, getFieldErrors } from '@/utils/apiError';

// The API enforces the same limits.
const NEW_PASSWORD_FIELD = { type: 'password', required: true, minLength: 6, maxLength: 72, autoComplete: 'new-password' };

const EMPTY_FORM = { current: '', next: '', repeat: '' };

export const AdminAccount = () => {
  const [form, setForm] = useState(EMPTY_FORM);
  const { mutate, error, isPending } = useMutation({
    mutationFn: () => changePassword(form.current, form.next),
    onSuccess: () => {
      toast.success('Пароль змінено. На інших пристроях потрібно увійти знову');
      setForm(EMPTY_FORM);
    },
    onError: error => toast.error(getApiErrorMessage(error, 'Не вдалося змінити пароль')),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (form.next === form.repeat) mutate();
    else toast.error('Нові паролі не збігаються');
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-5">
      <h2 className="text-xl font-bold text-gray-800">Зміна пароля</h2>
      <Input label="Поточний пароль" type="password" required autoComplete="current-password" value={form.current} onChange={e => setForm({ ...form, current: e.target.value })} />
      <Input label="Новий пароль" {...NEW_PASSWORD_FIELD} error={getFieldErrors(error).newPassword} value={form.next} onChange={e => setForm({ ...form, next: e.target.value })} />
      <Input label="Повторіть новий пароль" {...NEW_PASSWORD_FIELD} value={form.repeat} onChange={e => setForm({ ...form, repeat: e.target.value })} />
      <Button type="submit" disabled={isPending}>{isPending ? 'Збереження...' : 'Змінити пароль'}</Button>
    </form>
  );
};
