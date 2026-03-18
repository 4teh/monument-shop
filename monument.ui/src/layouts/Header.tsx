// src/components/common/Header.tsx
import { Link } from 'react-router-dom';
import { useSettings } from '@/context/SettingsContext';

export const Header: React.FC = () => {
  const settings = useSettings();
  const phone = settings?.phone || '+38 (000) 000-00-00';
  
  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20">
          
          {/* 🔥 ЗМІНЕНО: Додали state={{ showHero: true }} */}
          <Link to="/" state={{ showHero: true }} className="flex-shrink-0 flex items-center gap-1 sm:gap-2 cursor-pointer min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-slate-800 rounded-lg flex items-center justify-center text-white font-bold text-sm sm:text-xl flex-shrink-0">
              ГМ
            </div>
            <span className="font-bold text-lg sm:text-2xl text-slate-800 tracking-tight truncate">
              Граніт<span className="hidden sm:inline text-slate-500">-Майстер</span>
              <span className="inline sm:hidden text-slate-500">-М</span>
            </span>
          </Link>

          <nav className="hidden md:flex space-x-6 lg:space-x-8">
            {/* 🔥 ЗМІНЕНО: Додали state={{ showHero: false }} */}
            <Link to="/" state={{ showHero: false }} className="text-sm lg:text-base text-gray-600 hover:text-slate-900 font-medium transition-colors">Каталог</Link>
            <Link to="/about" className="text-sm lg:text-base text-gray-600 hover:text-slate-900 font-medium transition-colors">Про нас</Link>
            <Link to="/delivery" className="text-sm lg:text-base text-gray-600 hover:text-slate-900 font-medium transition-colors">Доставка</Link>
            <Link to="/contacts" className="text-sm lg:text-base text-gray-600 hover:text-slate-900 font-medium transition-colors">Контакти</Link>
          </nav>

          <div className="flex items-center gap-2 ml-2">
            <Link 
              to="/admin" 
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-2 py-1.5 rounded text-xs font-bold transition-colors"
              title="Адмін панель"
            >
              🔐
            </Link>
            <a href={`tel:${phone.replace(/[^0-9+]/g, '')}`} className="bg-slate-100 hover:bg-slate-200 text-slate-900 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full font-bold text-xs sm:text-sm transition-colors whitespace-nowrap">
              ☎ {phone}
            </a>
          </div>

        </div>
      </div>
    </header>
  );
};