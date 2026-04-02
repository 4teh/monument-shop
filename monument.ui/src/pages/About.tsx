// src/pages/About.tsx
import React from 'react';
import { PageHero } from '../components/shared/PageHero';
import { useSettings } from '@/context/SettingsContext';
import { Spinner } from '@/components/shared/Spinner';

export const About: React.FC = () => {
  const settings = useSettings();

  return (
    <div className="flex flex-col min-h-screen bg-[#FDFDFB]">
      <main className="flex-grow">
        
        <PageHero 
          description="Історія створення, наші головні принципи та цінності, які ми вкладаємо в кожен монумент." 
        />
        
        <section className="mx-auto max-w-[1400px] w-full px-4 sm:px-6 lg:px-8 pt-6 pb-12 lg:pt-10 lg:pb-20">
          
          {!settings ? (
            <div className="py-20 flex justify-center">
              <Spinner text="Завантаження інформації..." />
            </div>
          ) : (
            <div className="animate-fade-in">
              
              {/* =======================================================
                  ВЕРХНЯ ЧАСТИНА: Історія (7 колонок) + Цінності (5 колонок)
                  ======================================================= */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-12">
                
                {/* ЛІВА ЧАСТИНА: Наша історія (Білий блок) */}
                <div className="lg:col-span-7 bg-white rounded-2xl p-8 lg:p-10 shadow-lg border border-slate-100">
                  <div className="mb-8">
                    <span className="text-[10px] text-[#B08A3C] font-sans font-bold tracking-[0.2em] uppercase mb-2 block">Про компанію</span>
                    <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 mb-2">
                      Наша історія
                    </h2>
                    <div className="h-1 w-12 bg-[#B08A3C]"></div>
                  </div>
                  
                  <div className="space-y-4 text-slate-600 leading-relaxed font-sans text-[14px] sm:text-[15px]">
                    {settings.aboutHistory.split('\n').map((paragraph, index) => {
                      if (!paragraph.trim()) return null;
                      return (
                        <p key={index} className={index === 0 ? "text-slate-800 font-bold text-[15px] sm:text-[16px] mb-6" : ""}>
                          {paragraph}
                        </p>
                      );
                    })}
                  </div>
                </div>

                {/* ПРАВА ЧАСТИНА: Цінності (Легкий списковий стиль, як у Контактах) */}
                <div className="lg:col-span-5 space-y-8 py-4">
                  <div className="mb-6">
                    <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 mb-2">
                      Наші цінності
                    </h2>
                    <p className="text-slate-500 text-[13px]">Принципи, якими ми керуємося щодня</p>
                  </div>

                  <div className="space-y-8">
                    {settings.aboutValues.map((item, index) => (
                      <div key={index} className="flex gap-4">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-[#B08A3C] text-lg font-bold">
                          {item.icon}
                        </div>
                        <div>
                          <div className="text-lg font-bold text-slate-800 mb-1.5 leading-tight">
                            {item.title}
                          </div>
                          <p className="text-[13px] text-slate-500 leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* =======================================================
                  НИЖНЯ ЧАСТИНА: Статистика / Досягнення (Світла і компактна)
                  ======================================================= */}
              {settings.aboutStats.length > 0 && (
                <div className="bg-white rounded-2xl p-8 sm:p-10 shadow-sm border border-slate-100">
                  {/* Горизонтальна компоновка: Заголовок зліва, Цифри справа (на великих екранах) */}
                  <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12">
                    
                    <div className="md:w-1/3 text-center md:text-left flex-shrink-0 border-b md:border-b-0 md:border-r border-slate-100 pb-6 md:pb-0 md:pr-8">
                      <span className="text-[10px] text-[#B08A3C] font-sans font-bold tracking-[0.2em] uppercase mb-2 block">
                        Результати праці
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                        Досягнення
                      </h2>
                    </div>
                    
                    <div className="md:w-2/3 grid grid-cols-2 sm:grid-cols-4 gap-6 w-full">
                      {settings.aboutStats.map((stat, index) => (
                        <div key={index} className="text-center group">
                          <div className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#B08A3C] mb-2 group-hover:scale-110 transition-transform duration-300">
                            {stat.value}
                          </div>
                          <p className="text-slate-500 font-sans text-[10px] sm:text-[11px] uppercase tracking-widest font-bold">
                            {stat.label}
                          </p>
                        </div>
                      ))}
                    </div>

                  </div>
                </div>
              )}

            </div>
          )}
        </section>
      </main>
    </div>
  );
};