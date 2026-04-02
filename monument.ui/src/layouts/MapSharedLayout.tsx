// src/layouts/MapSharedLayout.tsx
import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { PageHero } from '@/components/shared/PageHero';
import { Spinner } from '@/components/shared/Spinner';
import { useSettings } from '@/context/SettingsContext';

export const MapSharedLayout: React.FC = () => {
  const location = useLocation();
  const settings = useSettings();

  // Динамічно міняємо текст Hero залежно від URL
  const heroDescription = location.pathname.includes('/delivery') 
    ? "Надійне транспортування та професійне встановлення пам'ятників з гарантією збереження каменю."
    : "Зв'яжіться з нами — ми готові відповісти на ваші запитання та надати професійну консультацію.";

  return (
    <div className="flex flex-col min-h-screen bg-[#FDFDFB]">
      <PageHero description={heroDescription} />

      <main className="flex-grow">
        <section className="mx-auto max-w-[1400px] w-full px-4 sm:px-6 lg:px-8 pt-6 pb-12 lg:pt-10 lg:pb-20">
          
          {!settings ? (
            <div className="py-20 flex justify-center">
              <Spinner text="Завантаження інформації..." />
            </div>
          ) : (
            <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              
              {/* =======================================================
                  ЛІВА ЧАСТИНА: КАРТА (4 колонки з 12)
                  🔥 Живе тут і ніколи не перезавантажується!
                  ======================================================= */}
              <div className="lg:col-span-4 h-[400px] lg:h-[600px] lg:sticky lg:top-[100px] rounded-2xl overflow-hidden shadow-lg border border-slate-200 relative group bg-slate-100">
                <iframe 
                  title="Карта майстерні"
                  src={`https://maps.google.com/maps?q=$${encodeURIComponent(settings.address || 'Коростишів')}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                  className="absolute inset-0 w-full h-full filter contrast-100 opacity-95 transition-opacity duration-500 group-hover:opacity-100"
                  style={{ border: 0 }} 
                  allowFullScreen 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
              </div>

              {/* =======================================================
                  ПРАВА ЧАСТИНА: КОНТЕНТ СТОРІНОК (8 колонок з 12)
                  Тут React рендеритиме Contacts.tsx або Delivery.tsx
                  ======================================================= */}
              <div className="lg:col-span-8 grid grid-cols-1 lg:grid-cols-8 gap-12 items-start">
                <Outlet />
              </div>

            </div>
          )}
        </section>
      </main>
    </div>
  );
};