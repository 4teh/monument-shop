// src/pages/Delivery.tsx
import React from 'react';
import { PageHero } from '../components/shared/PageHero';
import { Spinner } from '@/components/shared/Spinner';
import { useSettings } from '@/context/SettingsContext';

export const Delivery: React.FC = () => {
  const settings = useSettings();

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Hero секція завантажується миттєво */}
      <PageHero 
        title="Доставка та Монтаж" 
        description="Надійне транспортування та професійне встановлення ваших пам'ятників" 
      />

      <main className="flex-grow">
        <section className="mx-auto max-w-container w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          
          {!settings ? (
            <div className="py-20 flex justify-center">
              <Spinner text="Завантаження тарифів..." />
            </div>
          ) : (
            <div className="animate-fade-in">
              {/* Способи доставки */}
              <div className="mb-12">
                <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-gray-900">
                  Наші послуги
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {settings.deliveryMethods.map((method, index) => (
                    <div key={index} className="border-2 border-teal-200 rounded-xl p-6 hover:shadow-lg transition bg-white">
                      <h3 className="text-xl font-bold mb-3 flex items-center gap-3 text-gray-900">
                        <span className="text-3xl">{method.icon}</span> {method.title}
                      </h3>
                      <p className="text-gray-600 mb-4">{method.description}</p>
                      <ul className="space-y-2 text-sm text-gray-700 font-medium">
                        {/* Розбиваємо текст на пункти списку */}
                        {method.features.split('\n').map((feature, fIndex) => (
                          feature.trim() ? <li key={fIndex} className="flex gap-2"><span className="text-teal-500">✓</span> {feature}</li> : null
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Таблиця вартості */}
              <div className="bg-gray-50 rounded-2xl p-6 sm:p-10 mb-12 shadow-sm border border-gray-100">
                <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-gray-900">
                  Орієнтовна вартість доставки
                </h2>
                <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
                  <table className="w-full text-left bg-white overflow-hidden">
                    <thead className="bg-teal-50">
                      <tr>
                        <th className="py-4 px-6 font-bold text-gray-900 border-b border-teal-100 uppercase text-xs tracking-wider">Район</th>
                        <th className="py-4 px-6 font-bold text-gray-900 border-b border-teal-100 uppercase text-xs tracking-wider">Вартість</th>
                        <th className="py-4 px-6 font-bold text-gray-900 border-b border-teal-100 uppercase text-xs tracking-wider">Термін</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {settings.deliveryRates.map((rate, index) => (
                        <tr key={index} className="hover:bg-teal-50/30 transition-colors">
                          <td className="py-4 px-6 text-gray-800 font-semibold">{rate.region}</td>
                          <td className="py-4 px-6 text-teal-700 font-black text-lg">{rate.price}</td>
                          <td className="py-4 px-6 text-gray-500 font-medium">{rate.time}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Блок з важливою інформацією */}
              {settings.deliveryNote && (
                <div className="bg-teal-50 rounded-xl p-8 border-l-4 border-teal-500 shadow-sm">
                  <h3 className="text-xl font-bold mb-3 text-gray-900 flex items-center gap-2">
                    💡 Важливо знати
                  </h3>
                  <p className="text-gray-700 leading-relaxed font-medium">
                    {settings.deliveryNote}
                  </p>
                </div>
              )}
            </div>
          )}

        </section>
      </main>
    </div>
  );
};