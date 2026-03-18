import React from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '@/context/SettingsContext';

export const Footer: React.FC = () => {
  // Отримуємо глобальні налаштування з контексту
  const settings = useSettings();

  return (
    <footer className="bg-gray-900 text-gray-100 py-8 sm:py-12 lg:py-16">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        {/* Основний контент футера */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-6 sm:mb-8">
          
          {/* Про компанію */}
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white mb-3 sm:mb-4">Граніт-Майстер</h3>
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
                <a 
                  href={`tel:${settings?.phone?.replace(/[^0-9+]/g, '') || ''}`} 
                  className="hover:text-teal-400 transition-colors flex items-center gap-2"
                >
                  <span>☎</span> {settings?.phone || 'Завантаження...'}
                </a>
              </li>
              <li>
                <a 
                  href={`mailto:${settings?.email || ''}`} 
                  className="hover:text-teal-400 transition-colors flex items-center gap-2"
                >
                  <span>📧</span> {settings?.email || 'Завантаження...'}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <span>📍</span> {settings?.address || 'Завантаження...'}
              </li>
            </ul>
          </div>
          
        </div>

        {/* Розділювач */}
        <hr className="border-gray-800 mb-6 sm:mb-8" />

        {/* Копірайт */}
        <div className="text-center text-xs sm:text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} Граніт-Майстер. Всі права захищені.</p>
        </div>
      </div>
    </footer>
  );
};