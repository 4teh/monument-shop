// src/features/admin/components/AdminAccount.tsx
import React, { useState } from 'react';
import { isAxiosError } from 'axios';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import { changePasswordAsync } from '@/services/auth/auth.api';
import { notify } from '@/services/toast';

const MIN_LENGTH = 6; // Те саме обмеження перевіряє сервер

export const AdminAccount: React.FC = () => {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (next !== repeat) {
      notify.error('Нові паролі не збігаються');
      return;
    }

    setIsSaving(true);
    try {
      await changePasswordAsync(current, next);
      notify.success('Пароль змінено');
      setCurrent('');
      setNext('');
      setRepeat('');
    } catch (error) {
      const isWrongPassword = isAxiosError(error) && error.response?.status === 400;
      notify.error(isWrongPassword ? 'Поточний пароль невірний' : 'Не вдалося змінити пароль');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-5">
      <h2 className="text-2xl font-bold text-gray-900">🔑 Зміна пароля</h2>
      <Input label="Поточний пароль" type="password" required autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
      <Input label="Новий пароль" type="password" required minLength={MIN_LENGTH} autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
      <Input label="Повторіть новий пароль" type="password" required minLength={MIN_LENGTH} autoComplete="new-password" value={repeat} onChange={(e) => setRepeat(e.target.value)} />
      <Button type="submit" disabled={isSaving}>{isSaving ? 'Збереження...' : 'Змінити пароль'}</Button>
    </form>
  );
};
