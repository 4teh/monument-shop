import { useEffect, useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import { PHONE_FIELD } from '@/features/orders/phoneField';
import { loginCustomer, sendPhoneCode } from '@/services/api/account.api';
import type { CustomerSession } from '@/services/customerSession';
import { getApiErrorMessage, getFieldErrors } from '@/utils/apiError';
import { formatPhone } from '@/utils/format';

interface AccountLoginProps {
  initialPhone: string;
  onLogin: (session: CustomerSession) => void;
}

const formClass = 'space-y-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm';

// The API sends one code a minute to a phone.
const RESEND_SECONDS = 60;

const useSecondsLeft = (from: number | undefined) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (from === undefined) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [from]);
  return from === undefined ? 0 : Math.min(RESEND_SECONDS, Math.max(0, Math.ceil((from + RESEND_SECONDS * 1000 - now) / 1000)));
};

export const AccountLogin = ({ initialPhone, onLogin }: AccountLoginProps) => {
  const [phone, setPhone] = useState(initialPhone);
  const [code, setCode] = useState('');
  const [sentAt, setSentAt] = useState<number>();
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const sending = useMutation({
    mutationFn: () => sendPhoneCode(phone),
    onSuccess: () => {
      setCode('');
      setSentAt(Date.now());
      setStep('code');
    },
  });
  const login = useMutation({
    mutationFn: () => loginCustomer(phone, code),
    onSuccess: token => onLogin({ token, phone }),
  });
  const secondsLeft = useSecondsLeft(sentAt);

  const handleSubmit = (send: () => void) => (e: FormEvent) => {
    e.preventDefault();
    send();
  };

  if (step === 'phone') {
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
        <p role="status" className="text-sm text-slate-600">Ми надіслали SMS з кодом на {formatPhone(phone)}. Код діє 5 хвилин.</p>
      )}
      <Input label="Код із SMS" required autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" title="6 цифр" value={code} onChange={e => setCode(e.target.value)} />
      {login.error && <p role="alert" className="text-sm text-red-600">{getApiErrorMessage(login.error, 'Не вдалося увійти. Спробуйте ще раз.')}</p>}
      {sending.error && <p role="alert" className="text-sm text-red-600">{getApiErrorMessage(sending.error, 'Не вдалося надіслати код. Спробуйте ще раз.')}</p>}
      <Button type="submit" variant="gold" className="w-full" disabled={login.isPending}>{login.isPending ? 'Перевіряємо...' : 'Увійти'}</Button>
      <div className="grid gap-3 sm:grid-cols-2">
        <Button variant="secondary" disabled={secondsLeft > 0 || sending.isPending} onClick={() => { login.reset(); sending.mutate(); }}>
          {secondsLeft > 0 ? `Новий код через 0:${String(secondsLeft).padStart(2, '0')}` : 'Надіслати код ще раз'}
        </Button>
        <Button variant="secondary" onClick={() => { setStep('phone'); sending.reset(); login.reset(); }}>Змінити номер</Button>
      </div>
    </form>
  );
};
