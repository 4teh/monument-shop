// src/pages/About.tsx
import { PageHero } from '../components/shared/PageHero';
import { useSettings } from '@/context/SettingsContext'; // 🔥 Додано імпорт нашого глобального хука
import { Spinner } from '@/components/shared/Spinner';

export const About: React.FC = () => {
  // 🔥 Беремо налаштування миттєво з глобального стану замість локального завантаження
  const settings = useSettings();

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <main className="flex-grow">
        
        {/* Hero секція завантажується миттєво */}
        <PageHero 
          title="Про нас" 
          description='Історія та цінності компанії "Граніт-Майстер"' 
        />
        
        {/* Основна інформація */}
        <section className="mx-auto max-w-container w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          
          {/* Показуємо спіннер, поки дані не завантажились */}
          {!settings ? (
            <div className="py-20 flex justify-center">
              <Spinner text="Завантаження інформації..." />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 mb-16">
                
                {/* Текстовий блок */}
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-gray-900">
                    Наша історія
                  </h2>
                  <div className="space-y-4 text-gray-700 leading-relaxed text-lg animate-fade-in">
                    {/* Розбиваємо історію на абзаци по переносу рядка */}
                    {settings.aboutHistory.split('\n').map((paragraph, index) => (
                      paragraph.trim() ? <p key={index}>{paragraph}</p> : null
                    ))}
                  </div>
                </div>

                {/* Блок цінностей */}
                <div className="bg-gray-50 rounded-2xl p-6 sm:p-8 animate-fade-in">
                  <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-gray-900">
                    Наші цінності
                  </h2>
                  <ul className="space-y-6">
                    {settings.aboutValues.map((item, index) => (
                      <li key={index} className="flex gap-4">
                        <span className="text-3xl bg-white w-12 h-12 flex items-center justify-center rounded-xl shadow-sm flex-shrink-0">
                          {item.icon}
                        </span>
                        <div>
                          <h3 className="font-bold text-gray-900 text-lg">{item.title}</h3>
                          <p className="text-gray-600 mt-1">{item.description}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Статистика */}
              {settings.aboutStats.length > 0 && (
                <div className="bg-gradient-to-br from-slate-800 to-slate-900 text-white rounded-2xl p-8 sm:p-12 shadow-xl animate-fade-in">
                  <h2 className="text-2xl sm:text-3xl font-bold mb-10 text-center">
                    Наші досягнення
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 gap-y-12 justify-center">
                    {settings.aboutStats.map((stat, index) => (
                      <div key={index} className="text-center transform transition duration-500 hover:scale-105">
                        <div className="text-5xl sm:text-6xl font-black mb-3 text-teal-400">
                          {stat.value}
                        </div>
                        <p className="text-slate-300 font-medium text-lg uppercase tracking-wider">
                          {stat.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
};