// src/pages/Delivery.tsx
import React from 'react';
import { PageHero } from '../components/shared/PageHero';
import { Spinner } from '@/components/shared/Spinner';
import { useSettings } from '@/context/SettingsContext';

// Іконки
const MapPinIcon = () => (
  <svg className="w-5 h-5 text-[#B08A3C]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
  </svg>
);

const CheckIcon = () => (
  <svg className="w-3.5 h-3.5 text-[#B08A3C] flex-shrink-0 mt-1" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

// Іконка інформації зменшена до розмірів інших іконок (w-5 h-5), щоб ідеально стати в сірий кружечок
const InfoIcon = () => (
  <svg className="w-5 h-5 text-[#B08A3C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  </svg>
);

export const Delivery: React.FC = () => {
  const settings = useSettings();

  return (
    <div className="flex flex-col min-h-screen bg-[#FDFDFB]">
      <PageHero 
        description="Надійне транспортування та професійне встановлення пам'ятників з гарантією збереження каменю." 
      />

      <main className="flex-grow">
        <section className="mx-auto max-w-[1400px] w-full px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          
          {!settings ? (
            <div className="py-20 flex justify-center">
              <Spinner text="Завантаження інформації..." />
            </div>
          ) : (
            <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              
              {/* =======================================================
                  1. ЛІВА ЧАСТИНА: КАРТА (lg:col-span-4)
                  🔥 Чиста карта з працюючою міткою по адресі з налаштувань
                  ======================================================= */}
              <div className="lg:col-span-4 h-[400px] lg:h-[600px] lg:sticky lg:top-[100px] rounded-2xl overflow-hidden shadow-lg border border-slate-200 relative group bg-slate-100">
                
                {/* Тут ми динамічно підставляємо settings.address у запит до Google Maps.
                  encodeURIComponent потрібен, щоб пробіли та українські літери правильно передалися в URL.
                */}
                <iframe 
                  title="Карта майстерні"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(settings.address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                  className="absolute inset-0 w-full h-full filter contrast-100 opacity-95 transition-opacity duration-500 group-hover:opacity-100"
                  style={{ border: 0 }} 
                  allowFullScreen 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>

              </div>

              {/* =======================================================
                  2. СЕРЕДНЯ ЧАСТИНА: ТАБЛИЦЯ ВАРТОСТІ (lg:col-span-5)
                  🔥 Стилізовано 1 в 1 як форма на сторінці Контактів
                  ======================================================= */}
              <div className="lg:col-span-5 lg:h-[600px] bg-white rounded-2xl p-8 lg:p-10 shadow-lg border border-slate-100 flex flex-col">
                <div className="mb-8 flex-shrink-0">
                  <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 mb-2">
                    Вартість доставки
                  </h2>
                  <div className="h-1 w-12 bg-[#B08A3C]"></div>
                </div>

                {/* Контейнер таблиці, який займає залишок висоти */}
                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                  <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 bg-white z-10">
                      <tr>
                        <th className="py-3 font-sans font-bold text-slate-400 uppercase text-[11px] tracking-widest border-b-2 border-gray-100 w-2/3">
                          Регіон / Відстань
                        </th>
                        <th className="py-3 font-sans font-bold text-slate-400 uppercase text-[11px] tracking-widest border-b-2 border-gray-100 text-right w-1/3">
                          Вартість
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {settings.deliveryRates.map((rate, index) => (
                        <tr key={index} className="group hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 pr-4">
                            <div className="text-slate-900 font-bold text-[14px] leading-snug mb-1">
                              {rate.region}
                            </div>
                            <div className="text-slate-500 text-[12px] font-medium">
                              {rate.time}
                            </div>
                          </td>
                          <td className="py-4 text-right align-top pt-5">
                            <span className="text-[#B08A3C] font-serif font-bold text-lg group-hover:text-[#D4AF37] transition-colors whitespace-nowrap">
                              {rate.price}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* =======================================================
                  3. ПРАВА ЧАСТИНА: ВІДЖЕТИ У СТОВПЧИК (lg:col-span-3)
                  🔥 Строго в стилі сторінки "Контакти" (space-y-10 py-4)
                  ======================================================= */}
              <div className="lg:col-span-3 space-y-10 py-4">
                
                {/* Способи доставки (цикл) */}
                {settings.deliveryMethods.map((method, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-[#B08A3C] text-lg font-bold">
                      {/* Якщо в method.icon приходить emoji або іконка, вона буде ідеально по центру кружечка */}
                      {method.icon}
                    </div>
                    <div>
                      <h3 className="text-[11px] uppercase tracking-widest text-slate-400 font-bold mb-1">Послуга</h3>
                      <div className="text-lg font-bold text-slate-800 mb-1 leading-tight">
                        {method.title}
                      </div>
                      
                      {method.description && (
                        <p className="text-[13px] text-slate-500 mb-3 leading-relaxed">
                          {method.description}
                        </p>
                      )}
                      
                      <ul className="space-y-1.5">
                        {method.features.split('\n').map((feature, fIndex) => {
                          if (!feature.trim()) return null;
                          return (
                            <li key={fIndex} className="flex items-start gap-2 text-[13px] text-slate-700 font-medium">
                              <CheckIcon />
                              <span className="leading-tight pt-[1px]">{feature}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                ))}

                {/* Важлива інформація */}
                {settings.deliveryNote && (
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                      <InfoIcon />
                    </div>
                    <div>
                      <h3 className="text-[11px] uppercase tracking-widest text-slate-400 font-bold mb-1">Важливо знати</h3>
                      <p className="text-[14px] font-medium text-slate-800 leading-relaxed">
                        {settings.deliveryNote}
                      </p>
                    </div>
                  </div>
                )}

              </div>

            </div>
          )}
        </section>
      </main>
    </div>
  );
};