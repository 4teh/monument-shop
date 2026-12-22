// src/pages/Contacts.tsx
import React, { useState } from 'react';
import { isAxiosError } from 'axios';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import { useSettings } from '@/context/SettingsContext';
import { notify } from '@/services/toast';
import { sendMessageAsync } from '@/services/api/messages.api';

const PhoneIcon = () => <svg className="w-5 h-5 text-[#B08A3C]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-2.896-1.596-5.48-4.18-7.076-7.076l1.293-.97c.362-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" /></svg>;
const EmailIcon = () => <svg className="w-5 h-5 text-[#B08A3C]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>;
const ClockIcon = () => <svg className="w-5 h-5 text-[#B08A3C]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const MapPinIcon = () => <svg className="w-5 h-5 text-[#B08A3C]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>;

export const Contacts: React.FC = () => {
  const settings = useSettings();

  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setIsSubmitting(true);
    try {
      await sendMessageAsync(formData);
      setSubmitSuccess(true);
      setFormData({ name: '', email: '', phone: '', message: '' }); 
      setTimeout(() => setSubmitSuccess(false), 5000);
    } catch (error) {
      const message = isAxiosError<{ message?: string }>(error) ? error.response?.data?.message : undefined;
      notify.error(message || "Помилка при відправці.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!settings) return null; // Спіннер вже є у Layout

  return (
    <>
      {/* ФОРМА (5 колонок) */}
      <div className="lg:col-span-5 lg:h-[600px] bg-white rounded-2xl p-8 lg:p-10 shadow-lg border border-slate-100 flex flex-col">
        <div className="mb-8 flex-shrink-0">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 mb-2">Відправте повідомлення</h2>
          <div className="h-1 w-12 bg-[#B08A3C]"></div>
        </div>
        
        {submitSuccess ? (
          <div className="bg-green-50 text-green-800 p-8 rounded-xl text-center border border-green-200">
            <span className="text-4xl block mb-4">✨</span>
            <p className="font-serif text-xl font-bold">Дякуємо!</p>
            <p className="text-sm mt-2">Ми зв'яжемося з вами найближчим часом.</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            <form onSubmit={handleSubmit} className="space-y-6">
              <Input label="Ваше ім'я" name="name" required value={formData.name} onChange={handleChange} placeholder="Як ми можемо до вас звертатися?" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Input label="Email" name="email" type="email" required value={formData.email} onChange={handleChange} placeholder="example@mail.com" />
                <Input label="Телефон" name="phone" type="tel" required value={formData.phone} onChange={handleChange} placeholder="+38 (0__) ___ __ __" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Повідомлення</label>
                <textarea name="message" required value={formData.message} onChange={handleChange} placeholder="Опишіть ваше питання..." rows={4} className="w-full border-2 border-gray-200 rounded-lg px-4 py-2.5 focus:outline-none focus:border-teal-500 transition-colors resize-none text-gray-900"></textarea>
              </div>
              <Button type="submit" variant="premiumV2" className="w-full py-4 text-base" disabled={isSubmitting}>
                {isSubmitting ? 'Відправка...' : 'Надіслати повідомлення'}
              </Button>
            </form>
          </div>
        )}
      </div>

      {/* КОНТАКТИ (3 колонки) */}
      <div className="lg:col-span-3 space-y-10 py-4">
        <div className="flex gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center"><PhoneIcon /></div>
          <div>
            <h3 className="text-[11px] uppercase tracking-widest text-slate-400 font-bold mb-1">Телефон</h3>
            <a href={`tel:${settings.phone.replace(/[^0-9+]/g, '')}`} className="text-lg font-bold text-slate-800 hover:text-[#B08A3C] transition-colors">{settings.phone}</a>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center"><EmailIcon /></div>
          <div>
            <h3 className="text-[11px] uppercase tracking-widest text-slate-400 font-bold mb-1">Електронна пошта</h3>
            <a href={`mailto:${settings.email}`} className="text-lg font-bold text-slate-800 hover:text-[#B08A3C] transition-colors">{settings.email}</a>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center"><ClockIcon /></div>
          <div>
            <h3 className="text-[11px] uppercase tracking-widest text-slate-400 font-bold mb-1">Графік роботи</h3>
            <div className="text-slate-700 space-y-1">
              <p className="font-bold">{settings.workingHoursWeekdays}</p>
              <p className="text-sm text-slate-500">{settings.workingHoursWeekend}</p>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center"><MapPinIcon /></div>
          <div>
            <h3 className="text-[11px] uppercase tracking-widest text-slate-400 font-bold mb-1">Майстерня</h3>
            <p className="text-slate-800 font-medium leading-relaxed">{settings.address}</p>
          </div>
        </div>
      </div>
    </>
  );
};