// src/layouts/Footer.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '@/context/SettingsContext';

// Фірмові SVG-іконки замість емодзі
const PhoneIcon = () => <svg className="w-4 h-4 text-[#B08A3C] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-2.896-1.596-5.48-4.18-7.076-7.076l1.293-.97c.362-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" /></svg>;
const EmailIcon = () => <svg className="w-4 h-4 text-[#B08A3C] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>;
const MapPinIcon = () => <svg className="w-4 h-4 text-[#B08A3C] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>;
const ClockIcon = () => <svg className="w-4 h-4 text-[#B08A3C] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;

export const Footer: React.FC = () => {
  const settings = useSettings();
  const isLoading = !settings;

  return (
    <footer className="relative bg-[#111418] border-t border-[#2A323D] pt-16 pb-8 mt-auto overflow-hidden">
      {/* Текстура граніту на фоні футера */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.8%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>

      <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        
        {/* Основний контент футера */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 mb-16">
          
          {/* Про компанію (Ширша колонка) */}
          <div className="lg:col-span-4 lg:pr-10">
            <h3 className="font-serif text-2xl font-bold text-[#F2F0EA] mb-4">
              Граніт-Сервіс
            </h3>
            <p className="text-[13px] text-[#A8B0B8] leading-relaxed">
              Створення пам'ятників з повагою та турботою. Ми використовуємо лише високоякісний натуральний камінь та надаємо гарантію на всі види робіт.
            </p>
          </div>

          {/* Навігація */}
          <div className="lg:col-span-2">
            <h4 className="text-[11px] uppercase tracking-[0.15em] font-bold text-[#F2F0EA] mb-5">Навігація</h4>
            <ul className="space-y-3 text-[13px]">
              <li><Link to="/" className="text-[#A8B0B8] hover:text-[#B08A3C] transition-colors duration-300 inline-block hover:translate-x-1 transform">Каталог</Link></li>
              <li><Link to="/about" className="text-[#A8B0B8] hover:text-[#B08A3C] transition-colors duration-300 inline-block hover:translate-x-1 transform">Про нас</Link></li>
              <li><Link to="/delivery" className="text-[#A8B0B8] hover:text-[#B08A3C] transition-colors duration-300 inline-block hover:translate-x-1 transform">Доставка</Link></li>
              <li><Link to="/contacts" className="text-[#A8B0B8] hover:text-[#B08A3C] transition-colors duration-300 inline-block hover:translate-x-1 transform">Контакти</Link></li>
              <li><Link to="/track" className="text-[#A8B0B8] hover:text-[#B08A3C] transition-colors duration-300 inline-block hover:translate-x-1 transform">Статус замовлення</Link></li>
            </ul>
          </div>

          {/* Контакти */}
          <div className="lg:col-span-3">
            <h4 className="text-[11px] uppercase tracking-[0.15em] font-bold text-[#F2F0EA] mb-5">Контакти</h4>
            <ul className="space-y-4 text-[13px] text-[#A8B0B8]">
              <li>
                {isLoading ? (
                  <div className="h-4 bg-[#2A323D] rounded w-32 animate-pulse"></div>
                ) : (
                  <a 
                    href={`tel:${settings?.phone?.replace(/[^0-9+]/g, '') || ''}`} 
                    className="hover:text-[#B08A3C] transition-colors flex items-center gap-3 group"
                  >
                    <PhoneIcon />
                    <span className="group-hover:translate-x-1 transition-transform">{settings?.phone}</span>
                  </a>
                )}
              </li>
              <li>
                {isLoading ? (
                  <div className="h-4 bg-[#2A323D] rounded w-40 animate-pulse"></div>
                ) : (
                  <a 
                    href={`mailto:${settings?.email || ''}`} 
                    className="hover:text-[#B08A3C] transition-colors flex items-center gap-3 group"
                  >
                    <EmailIcon />
                    <span className="group-hover:translate-x-1 transition-transform">{settings?.email}</span>
                  </a>
                )}
              </li>
              <li className="flex items-start gap-3">
                {isLoading ? (
                  <div className="h-8 bg-[#2A323D] rounded w-full animate-pulse"></div>
                ) : (
                  <>
                    <MapPinIcon />
                    <span className="leading-relaxed">{settings?.address}</span>
                  </>
                )}
              </li>
            </ul>
          </div>

          {/* Графік роботи */}
          <div className="lg:col-span-3">
            <h4 className="text-[11px] uppercase tracking-[0.15em] font-bold text-[#F2F0EA] mb-5">Графік роботи</h4>
            <ul className="space-y-4 text-[13px] text-[#A8B0B8]">
              {isLoading ? (
                <>
                  <div className="h-4 bg-[#2A323D] rounded w-3/4 animate-pulse"></div>
                  <div className="h-4 bg-[#2A323D] rounded w-1/2 animate-pulse"></div>
                </>
              ) : (
                <>
                  <li className="flex items-center gap-3">
                    <ClockIcon />
                    <span className="text-[#F2F0EA]">{settings?.workingHoursWeekdays || 'Пн-Пт: 09:00 - 18:00'}</span>
                  </li>
                  <li className="flex items-center gap-3 opacity-70">
                    <div className="w-4 flex justify-center"><div className="w-1.5 h-1.5 rounded-full bg-[#B08A3C]"></div></div>
                    <span>{settings?.workingHoursWeekend || 'Сб-Нд: Вихідний'}</span>
                  </li>
                </>
              )}
            </ul>
          </div>
          
        </div>

        {/* Розділювач */}
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#2A323D] to-transparent mb-6"></div>

        {/* Копірайт */}
        <div className="text-center text-[11px] uppercase tracking-widest text-[#A8B0B8]/60 flex flex-col sm:flex-row justify-center items-center gap-2">
          <p>&copy; {new Date().getFullYear()} Граніт-Сервіс. Всі права захищені.</p>
        </div>
        
      </div>
    </footer>
  );
};