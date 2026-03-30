// src/pages/Contacts.tsx
import React, { useState } from 'react';
import { PageHero } from '../components/shared/PageHero';
import { Spinner } from '@/components/shared/Spinner';
import { useSettings } from '@/context/SettingsContext';
import { sendMessageAsync } from '@/services/api/messages.api';

export const Contacts: React.FC = () => {
  const settings = useSettings();

  // Стан для форми
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Обробник змін у полях
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Обробник відправки форми
  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault(); 
  setIsSubmitting(true);

  try {
    // 🔥 Викликаємо реальний API!
    await sendMessageAsync(formData);
    
    setSubmitSuccess(true);
    setFormData({ name: '', email: '', phone: '', message: '' }); 
    
    setTimeout(() => setSubmitSuccess(false), 5000);
  } catch (error: any) {
    // Обробка помилки з бекенда (наприклад, якщо не заповнено Email/Phone)
    const errorMsg = error.response?.data?.message || "Виникла помилка при відправці. Спробуйте пізніше.";
    alert(errorMsg);
  } finally {
    setIsSubmitting(false);
  }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <main className="flex-grow">
        <PageHero 
          title="Контакти" 
          description="Зв'яжіться з нами - ми готові допомогти"
        />

        <section className="mx-auto max-w-container w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          
          {!settings ? (
            <div className="py-20 flex justify-center">
              <Spinner text="Завантаження контактних даних..." />
            </div>
          ) : (
            <div className="animate-fade-in">
              {/* Контактна інформація */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                <div className="text-center">
                  <div className="text-5xl mb-4">☎️</div>
                  <h3 className="text-xl font-semibold mb-2 text-gray-900">Телефон</h3>
                  <a href={`tel:${settings.phone.replace(/[^0-9+]/g, '')}`} className="text-teal-600 hover:text-teal-700 font-semibold text-lg transition">
                    {settings.phone}
                  </a>
                  <p className="text-gray-600 text-sm mt-2">{settings.workingHoursWeekdays}</p>
                  <p className="text-gray-600 text-sm">{settings.workingHoursWeekend}</p>
                </div>

                <div className="text-center">
                  <div className="text-5xl mb-4">📧</div>
                  <h3 className="text-xl font-semibold mb-2 text-gray-900">Email</h3>
                  <a href={`mailto:${settings.email}`} className="text-teal-600 hover:text-teal-700 font-semibold text-lg transition">
                    {settings.email}
                  </a>
                  <p className="text-gray-600 text-sm mt-2">Відповідаємо протягом 2 годин</p>
                  <p className="text-gray-600 text-sm">у робочі дні</p>
                </div>

                <div className="text-center">
                  <div className="text-5xl mb-4">📍</div>
                  <h3 className="text-xl font-semibold mb-2 text-gray-900">Адреса</h3>
                  <p className="text-gray-700 font-semibold max-w-[200px] mx-auto">{settings.address}</p>
                </div>
              </div>

              {/* Форма зв'язку */}
              <div className="max-w-2xl mx-auto bg-gray-50 rounded-2xl p-8 sm:p-12 mb-16 shadow-sm border border-gray-100">
                <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-gray-900 text-center">
                  Відправте нам повідомлення
                </h2>
                
                {submitSuccess ? (
                  <div className="bg-green-50 text-green-800 p-6 rounded-xl text-center border border-green-200 animate-fade-in">
                    <span className="text-4xl block mb-2">✅</span>
                    <p className="font-bold text-lg">Дякуємо за звернення!</p>
                    <p className="text-sm mt-1">Ми зв'яжемося з вами найближчим часом.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <label htmlFor="name" className="block text-sm font-semibold text-gray-900 mb-2">Ваше ім'я</label>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Іван Петренко"
                        className="w-full border-2 border-gray-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="email" className="block text-sm font-semibold text-gray-900 mb-2">Email</label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          required
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="ivan@example.com"
                          className="w-full border-2 border-gray-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition"
                        />
                      </div>

                      <div>
                        <label htmlFor="phone" className="block text-sm font-semibold text-gray-900 mb-2">Телефон</label>
                        <input
                          id="phone"
                          name="phone"
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="+38 (099) 123-45-67"
                          className="w-full border-2 border-gray-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-sm font-semibold text-gray-900 mb-2">Повідомлення</label>
                      <textarea
                        id="message"
                        name="message"
                        required
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Опишіть ваше питання або запит..."
                        rows={5}
                        className="w-full border-2 border-gray-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none transition"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`w-full bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white font-bold py-4 rounded-xl transition-all shadow-md ${
                        isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
                      }`}
                    >
                      {isSubmitting ? 'Відправка...' : 'Відправити повідомлення'}
                    </button>
                  </form>
                )}
              </div>

              {/* Карта */}
              <div className="bg-gray-200 rounded-2xl h-96 flex flex-col items-center justify-center text-gray-500 text-lg shadow-inner overflow-hidden relative">
                <span className="text-4xl mb-2">🗺️</span>
                <p>Інтеграція з Google Maps</p>
                <p className="text-sm mt-1">{settings.address}</p>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};