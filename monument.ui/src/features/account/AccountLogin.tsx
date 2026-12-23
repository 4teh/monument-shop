import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import { PHONE_FIELD } from '@/features/orders/phoneField';
import { loginCustomer, sendPhoneCode } from '@/services/api/account.api';
import type { CustomerSession } from '@/services/customerSession';
import { getApiErrorMessage, getFieldErrors } from '@/utils/apiError';

interface AccountLoginProps {
  initialPhone: string;
  onLogin: (session: CustomerSession) => void;
}

const formClass = 'space-y-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm';

export const AccountLogin = ({ initialPhone, onLogin }: AccountLoginProps) => {
  const [phone, setPhone] = useState(initialPhone);
  const [code, setCode] = useState('');
  const sending = useMutation({ mutationFn: () => sendPhoneCode(phone), onSuccess: () => setCode('') });
  const login = useMutation({
    mutationFn: () => loginCustomer(phone, code),
    onSuccess: token => onLogin({ token, phone }),
  });

  const handleSubmit = (send: () => void) => (e: FormEvent) => {
    e.preventDefault();
    send();
  };

  if (!sending.isSuccess) {
    return (
      <form onSubmit={handleSubmit(sending.mutate)} className={formClass}>
        <Input label="Номер телефону" {...PHONE_FIELD} error={getFieldErrors(sending.error).phone} value={phone} onChange={e => setPhone(e.target.value)} />
        {sending.error && <p role="alert" className="text-sm text-red-600">{getApiErrorMessage(sending.error, 'Не вдалося надіслати код. Спробуйте ще раз.')}</p>}
        <Button type="submit" variant="gold" className="w-full" disabled={sending.isPending}>{sending.isPending ? 'Надсилаємо...' : 'Отримати код'}</Button>
      </form>
    );
  }

  const demoCode = sending.data;

  return (
    <form onSubmit={handleSubmit(login.mutate)} className={formClass}>
      {demoCode ? (
        <p role="status" className="rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-slate-700">
          Демонстраційний режим: SMS не надсилається. Ваш код <strong className="font-mono text-base text-slate-900">{demoCode}</strong>
        </p>
      ) : (
        <p role="status" className="text-sm text-slate-600">Ми надіслали SMS з кодом на {phone}. Код діє 5 хвилин.</p>
      )}
      <Input label="Код із SMS" required autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" title="6 цифр" value={code} onChange={e => setCode(e.target.value)} />
      {login.error && <p role="alert" className="text-sm text-red-600">{getApiErrorMessage(login.error, 'Не вдалося увійти. Спробуйте ще раз.')}</p>}
      <Button type="submit" variant="gold" className="w-full" disabled={login.isPending}>{login.isPending ? 'Перевіряємо...' : 'Увійти'}</Button>
      <Button variant="secondary" className="w-full" onClick={() => { sending.reset(); login.reset(); }}>Змінити номер або отримати новий код</Button>
    </form>
  );
};
