import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import { login } from '@/services/api/auth.api';
import { usePageTitle } from '@/utils/usePageTitle';

const getLoginError = (error: unknown) => {
  const status = isAxiosError(error) ? error.response?.status : undefined;
  if (status === 401 || status === 400) return 'Невірне ім’я користувача або пароль';
  if (status === 429) return 'Забагато спроб. Зачекайте хвилину.';
  return 'Сервер недоступний. Спробуйте пізніше.';
};

export const Login = () => {
  usePageTitle('Вхід');
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { mutate, error, isPending } = useMutation({
    mutationFn: () => login(username, password),
    onSuccess: () => navigate('/admin', { replace: true }),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    mutate();
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <form onSubmit={handleSubmit} className="max-w-md w-full space-y-6 bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-gray-900">Вхід в систему</h1>
          <p className="mt-2 text-sm text-gray-600">Панель управління «Граніт-Сервіс»</p>
        </div>
        {error && <p role="alert" className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100">{getLoginError(error)}</p>}
        <Input label="Логін" type="text" required autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} />
        <Input label="Пароль" type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} />
        <Button type="submit" className="w-full" disabled={isPending}>{isPending ? 'Перевірка...' : 'Увійти'}</Button>
      </form>
    </main>
  );
};
