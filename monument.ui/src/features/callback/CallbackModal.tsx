import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import { Modal } from '@/components/shared/Modal';
import { PHONE_FIELD } from '@/features/orders/phoneField';
import { sendMessage } from '@/services/api/messages.api';
import { getApiErrorMessage, getFieldErrors } from '@/utils/apiError';

/** The request comes to the staff as a message. */
export const CallbackModal = ({ onClose }: { onClose: () => void }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const { mutate, error, isPending, isSuccess } = useMutation({ mutationFn: sendMessage });

  const fieldErrors = getFieldErrors(error);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    mutate({ name, phone, email: '', message: 'Прошу зателефонувати мені.' });
  };

  return (
    <Modal title="Замовити дзвінок" onClose={onClose} className="max-w-md">
      {isSuccess ? (
        <div className="space-y-5">
          <p role="status" className="text-slate-700">Дякуємо! Менеджер зателефонує вам у робочий час.</p>
          <Button variant="secondary" onClick={onClose} className="w-full">Закрити</Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input label="Ваше ім'я" required maxLength={100} autoComplete="name" error={fieldErrors.name} value={name} onChange={e => setName(e.target.value)} placeholder="Як ми можемо до вас звертатися?" />
          <Input label="Номер телефону" {...PHONE_FIELD} error={fieldErrors.phone} value={phone} onChange={e => setPhone(e.target.value)} />

          {/* Not a toast: the dialog would cover it. */}
          {error && <p role="alert" className="text-sm text-red-600">{getApiErrorMessage(error, 'Не вдалося надіслати заявку. Спробуйте ще раз.')}</p>}

          <div className="flex gap-3">
            <Button variant="secondary" onClick={onClose} className="flex-1">Скасувати</Button>
            <Button type="submit" variant="goldBright" disabled={isPending} className="flex-1">{isPending ? 'Надсилаємо...' : 'Надіслати'}</Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
