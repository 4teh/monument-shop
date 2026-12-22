import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useOutletContext } from 'react-router-dom';
import { Button } from '@/components/shared/Button';
import { InfoItem, InfoLabel } from '@/components/shared/InfoItem';
import { ClockIcon, EmailIcon, MapPinIcon, PhoneIcon } from '@/components/shared/icons';
import { Input, type FieldElement } from '@/components/shared/Input';
import { SectionTitle } from '@/components/shared/SectionTitle';
import { sendMessage } from '@/services/api/messages.api';
import type { SiteSettings } from '@/types/models';
import { getApiErrorMessage, getFieldErrors } from '@/utils/apiError';
import { phoneHref } from '@/utils/format';
import { usePageTitle } from '@/utils/usePageTitle';

const linkClass = 'text-lg font-bold text-slate-800 hover:text-gold transition-colors';

const ContactForm = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const { mutate, error, isPending, isSuccess } = useMutation({
    mutationFn: sendMessage,
    onError: error => toast.error(getApiErrorMessage(error, 'Не вдалося надіслати повідомлення. Спробуйте ще раз.')),
  });

  const fieldErrors = getFieldErrors(error);

  const handleChange = (e: ChangeEvent<FieldElement>) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    mutate(form);
  };

  if (isSuccess) {
    return (
      <div role="status" className="bg-green-50 text-green-800 p-8 rounded-xl text-center border border-green-200">
        <p className="font-serif text-xl font-bold">Дякуємо!</p>
        <p className="text-sm mt-2">Ми зв'яжемося з вами найближчим часом.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Input label="Ваше ім'я" name="name" required maxLength={100} autoComplete="name" error={fieldErrors.name} value={form.name} onChange={handleChange} placeholder="Як ми можемо до вас звертатися?" />
      <div className="grid sm:grid-cols-2 gap-6">
        <Input label="Email" name="email" type="email" required maxLength={200} autoComplete="email" error={fieldErrors.email} value={form.email} onChange={handleChange} placeholder="example@mail.com" />
        <Input label="Телефон" name="phone" type="tel" required maxLength={30} autoComplete="tel" error={fieldErrors.phone} value={form.phone} onChange={handleChange} placeholder="+380 __ ___ __ __" />
      </div>
      <Input as="textarea" label="Повідомлення" name="message" required maxLength={5000} error={fieldErrors.message} value={form.message} onChange={handleChange} placeholder="Опишіть ваше питання..." className="h-28 resize-none" />
      <Button type="submit" variant="goldBright" size="lg" className="w-full" disabled={isPending}>
        {isPending ? 'Відправка...' : 'Надіслати повідомлення'}
      </Button>
    </form>
  );
};

export const Contacts = () => {
  usePageTitle('Контакти');
  const settings = useOutletContext<SiteSettings>();

  return (
    <>
      <div className="lg:col-span-5 bg-white rounded-2xl p-8 lg:p-10 shadow-lg border border-slate-100">
        <SectionTitle>Відправте повідомлення</SectionTitle>
        <ContactForm />
      </div>

      <div className="lg:col-span-3 space-y-10 py-4">
        <InfoItem icon={<PhoneIcon />}>
          <InfoLabel>Телефон</InfoLabel>
          <a href={phoneHref(settings.phone)} className={linkClass}>{settings.phone}</a>
        </InfoItem>
        <InfoItem icon={<EmailIcon />}>
          <InfoLabel>Електронна пошта</InfoLabel>
          <a href={`mailto:${settings.email}`} className={linkClass}>{settings.email}</a>
        </InfoItem>
        <InfoItem icon={<ClockIcon />}>
          <InfoLabel>Графік роботи</InfoLabel>
          <p className="font-bold text-slate-700">{settings.workingHoursWeekdays}</p>
          <p className="text-sm text-slate-500 mt-1">{settings.workingHoursWeekend}</p>
        </InfoItem>
        <InfoItem icon={<MapPinIcon />}>
          <InfoLabel>Майстерня</InfoLabel>
          <p className="text-slate-800 font-medium leading-relaxed">{settings.address}</p>
        </InfoItem>
      </div>
    </>
  );
};
