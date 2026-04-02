// src/layouts/Footer.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '@/context/SettingsContext';

export const Footer: React.FC = () => {
  // Отримуємо глобальні налаштування з контексту
  const settings = useSettings();

  // Допоміжна змінна для перевірки, чи завантажились дані
  const isLoading = !settings;

  return (
    <footer className="bg-gray-900 text-gray-100 py-8 sm:py-12 lg:py-16 mt-auto">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        
        {/* Основний контент футера */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-6 sm:mb-8">
          
          {/* Про компанію */}
          <div className="lg:col-span-1">
            <h3 className="text-base sm:text-lg font-bold text-white mb-3 sm:mb-4">
              Граніт-Сервіс
            </h3>
            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
              Створення пам'ятників з повагою та турботою. Висока якість матеріалів і гарантія на всі роботи.
            </p>
          </div>

          {/* Навігація */}
          <div>
            <h4 className="text-base sm:text-lg font-bold text-white mb-3 sm:mb-4">Навігація</h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li><Link to="/" className="text-gray-400 hover:text-teal-400 transition-colors">Каталог</Link></li>
              <li><Link to="/about" className="text-gray-400 hover:text-teal-400 transition-colors">Про нас</Link></li>
              <li><Link to="/delivery" className="text-gray-400 hover:text-teal-400 transition-colors">Доставка</Link></li>
              <li><Link to="/contacts" className="text-gray-400 hover:text-teal-400 transition-colors">Контакти</Link></li>
            </ul>
          </div>

          {/* Контакти */}
          <div>
            <h4 className="text-base sm:text-lg font-bold text-white mb-3 sm:mb-4">Контакти</h4>
            <ul className="space-y-3 text-xs sm:text-sm text-gray-400">
              <li>
                {isLoading ? (
                  <div className="h-4 bg-gray-800 rounded w-32 animate-pulse"></div>
                ) : (
                  <a 
                    href={`tel:${settings?.phone?.replace(/[^0-9+]/g, '') || ''}`} 
                    className="hover:text-teal-400 transition-colors flex items-center gap-2"
                  >
                    <span aria-hidden="true" className="text-base">☎</span> 
                    <span>{settings?.phone}</span>
                  </a>
                )}
              </li>
              <li>
                {isLoading ? (
                  <div className="h-4 bg-gray-800 rounded w-40 animate-pulse mt-3"></div>
                ) : (
                  <a 
                    href={`mailto:${settings?.email || ''}`} 
                    className="hover:text-teal-400 transition-colors flex items-center gap-2"
                  >
                    <span aria-hidden="true" className="text-base">📧</span> 
                    <span>{settings?.email}</span>
                  </a>
                )}
              </li>
              <li className="flex items-start gap-2">
                {isLoading ? (
                  <div className="h-8 bg-gray-800 rounded w-full animate-pulse mt-3"></div>
                ) : (
                  <>
                    <span aria-hidden="true" className="text-base mt-0.5">📍</span> 
                    <span className="leading-tight">{settings?.address}</span>
                  </>
                )}
              </li>
            </ul>
          </div>

          {/* Графік роботи (Нова колонка) */}
          <div>
            <h4 className="text-base sm:text-lg font-bold text-white mb-3 sm:mb-4">Графік роботи</h4>
            <ul className="space-y-2 text-xs sm:text-sm text-gray-400">
              {isLoading ? (
                <>
                  <div className="h-4 bg-gray-800 rounded w-24 animate-pulse"></div>
                  <div className="h-4 bg-gray-800 rounded w-20 animate-pulse mt-2"></div>
                </>
              ) : (
                <>
                  <li className="flex items-center gap-2">
                    <span aria-hidden="true">🕒</span> 
                    {settings?.workingHoursWeekdays || 'Пн-Пт: 09:00 - 18:00'}
                  </li>
                  <li className="flex items-center gap-2 text-gray-500">
                    <span aria-hidden="true">📅</span> 
                    {settings?.workingHoursWeekend || 'Сб-Нд: Вихідний'}
                  </li>
                </>
              )}
            </ul>
          </div>
          
        </div>

        {/* Розділювач */}
        <hr className="border-gray-800 mb-6 sm:mb-8" />

        {/* Копірайт */}
        <div className="text-center text-xs sm:text-sm text-gray-500 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p>&copy; {new Date().getFullYear()} Граніт-Сервіс. Всі права захищені.</p>
        </div>
      </div>
    </footer>
  );
};