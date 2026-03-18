// src/pages/Contacts.tsx
import React from 'react';
import { PageHero } from '../components/shared/PageHero';
import { Spinner } from '@/components/shared/Spinner';
import { useSettings } from '@/context/SettingsContext';

export const Contacts: React.FC = () => {
  const settings = useSettings();

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <main className="flex-grow">
        
        {/* завантажується миттєво */}
        <PageHero 
          title="Контакти" 
          description="Зв'яжіться з нами - ми готові допомогти"
        />

        <section className="mx-auto max-w-container w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          
          {/* Тернарний оператор для показу Спіннера або Контактів */}
          {!settings ? (
            <div className="py-12 flex justify-center mb-12">
              <Spinner text="Завантаження контактних даних..." />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 animate-fade-in">
              {/* Телефон */}
              <div className="text-center">
                <div className="text-5xl mb-4">☎️</div>
                <h3 className="text-xl font-semibold mb-2 text-gray-900">Телефон</h3>
                <a href={`tel:${settings.phone.replace(/[^0-9+]/g, '')}`} className="text-teal-600 hover:text-teal-700 font-semibold text-lg">
                  {settings.phone}
                </a>
                <p className="text-gray-600 text-sm mt-2">{settings.workingHoursWeekdays}</p>
                <p className="text-gray-600 text-sm">{settings.workingHoursWeekend}</p>
              </div>

              {/* Email */}
              <div className="text-center">
                <div className="text-5xl mb-4">📧</div>
                <h3 className="text-xl font-semibold mb-2 text-gray-900">Email</h3>
                <a href={`mailto:${settings.email}`} className="text-teal-600 hover:text-teal-700 font-semibold text-lg">
                  {settings.email}
                </a>
                <p className="text-gray-600 text-sm mt-2">Відповідаємо протягом 2 годин</p>
                <p className="text-gray-600 text-sm">у робочі дні</p>
              </div>

              {/* Адреса */}
              <div className="text-center">
                <div className="text-5xl mb-4">📍</div>
                <h3 className="text-xl font-semibold mb-2 text-gray-900">Адреса</h3>
                <p className="text-gray-700 font-semibold max-w-[200px] mx-auto">{settings.address}</p>
              </div>
            </div>
          )}

          {/* Форма зв'язку */}
          <div className="max-w-2xl mx-auto bg-gray-50 rounded-lg p-8 sm:p-12 mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-gray-900">
              Відправте нам повідомлення
            </h2>
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Ваше ім'я
                </label>
                <input
                  type="text"
                  placeholder="Іван Петренко"
                  className="w-full border-2 border-gray-300 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="ivan@example.com"
                  className="w-full border-2 border-gray-300 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Телефон
                </label>
                <input
                  type="tel"
                  placeholder="+38 (099) 123-45-67"
                  className="w-full border-2 border-gray-300 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Повідомлення
                </label>
                <textarea
                  placeholder="Опишіть ваше питання або запит..."
                  rows={5}
                  className="w-full border-2 border-gray-300 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent resize-none"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full bg-teal-500 hover:bg-teal-600 active:bg-teal-700 text-white font-semibold py-3 rounded-lg transition"
              >
                Відправити повідомлення
              </button>
            </form>
          </div>

          {/* Карта */}
          <div className="bg-gray-200 rounded-lg h-96 flex items-center justify-center text-gray-500 text-lg">
            Карта поки що недоступна. Приходьте за адресою: {settings ? settings.address : '...'}
          </div>
        </section>
      </main>

    </div>
  );
};