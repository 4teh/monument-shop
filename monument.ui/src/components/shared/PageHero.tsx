// src/components/shared/PageHero.tsx
import React from 'react';
import { useSettings } from '@/context/SettingsContext';

// Імпорти ваших іконок
import phoneIcon from '@/assets/phone.avif';
import emailIcon from '@/assets/email.svg';
import clockIcon from '@/assets/clock.svg';

interface PageHeroProps {
  title: React.ReactNode; 
  description?: string;
  subtitle?: string; 
  className?: string; 
  showDecorations?: boolean; 
  children?: React.ReactNode; 
}

export const PageHero: React.FC<PageHeroProps> = ({ 
  title, 
  description, 
  subtitle,
  className = "min-h-[40vh]", 
  showDecorations = false,
  children 
}) => {
  const settings = useSettings();
  
  // 🔥 Безпечно дістаємо дані за вашими типами (SiteSettings)
  const phone = settings?.phone || '+38 (000) 000-00-00';
  const email = settings?.email || 'info@granit-service.com'; 
  const weekdays = settings?.workingHoursWeekdays || 'Вт - Сб: 08:00 - 17:00';
  const weekend = settings?.workingHoursWeekend || 'Нд - Пн: вихідний';

  return (
    <section className={`relative bg-gradient-to-br from-slate-900 via-[#1a1a1a] to-black flex flex-col text-center text-white overflow-hidden border-b border-slate-800 ${className}`}>
      
      {/* Декоративні відблиски */}
      {showDecorations && (
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-0 left-10 w-32 h-32 bg-amber-600 rounded-full blur-[100px]"></div>
          <div className="absolute bottom-0 right-10 w-40 h-40 bg-slate-500 rounded-full blur-[100px]"></div>
        </div>
      )}

      {/* 🔥 БЛОК КОНТАКТІВ (Компактний, під хедером) */}
      <div className="relative z-10 w-full bg-black/40 border-b border-slate-800/80 backdrop-blur-sm">
        <div className="max-w-[1400px] mx-auto px-4 py-3 sm:py-4 flex flex-col md:flex-row justify-center md:justify-end items-center md:items-start gap-4 md:gap-8 text-xs sm:text-sm font-medium text-slate-300">
          
          <a href={`tel:${phone.replace(/[^0-9+]/g, '')}`} className="flex items-center gap-2 hover:text-amber-500 transition-colors">
            <img src={phoneIcon} alt="Телефон" className="w-5 h-5 object-contain opacity-80" />
            <span className="font-bold tracking-wide">{phone}</span>
          </a>

          <a href={`mailto:${email}`} className="flex items-center gap-2 hover:text-amber-500 transition-colors">
            <img src={emailIcon} alt="Email" className="w-5 h-5 object-contain opacity-80" />
            <span className="tracking-wide">{email}</span>
          </a>

          <div className="flex items-start gap-2 text-left">
            <img src={clockIcon} alt="Години роботи" className="w-5 h-5 object-contain opacity-80 mt-0.5" />
            <div className="flex flex-col leading-snug text-slate-400">
              <span>{weekdays}</span>
              <span>{weekend}</span>
            </div>
          </div>

        </div>
      </div>

      {/* ГОЛОВНИЙ КОНТЕНТ (Заголовки сторінки) */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 flex-1 flex flex-col justify-center items-center w-full">
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black mb-4 leading-tight tracking-tight uppercase text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
          {title}
        </h1>
        
        {subtitle && (
          <p className="text-sm sm:text-base lg:text-lg mb-6 text-amber-500 font-bold tracking-widest uppercase">
            {subtitle}
          </p>
        )}

        {description && (
          <p className="text-base sm:text-lg lg:text-xl mb-6 text-slate-300 font-light max-w-3xl mx-auto">
            {description}
          </p>
        )}

        {/* Місце для додаткових елементів (наприклад, кнопок) */}
        {children && (
          <div className="mt-4 w-full flex justify-center">
            {children}
          </div>
        )}
      </div>
    </section>
  );
};