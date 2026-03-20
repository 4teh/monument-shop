// src/components/common/Header.tsx
import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useSettings } from '@/context/SettingsContext';

export const Header: React.FC = () => {
  const settings = useSettings();
  const phone = settings?.phone || '+38 (000) 000-00-00';
  
  // 🔥 Стан для мобільного меню
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Допоміжна функція для стилізації активних посилань (NavLink)
  const getNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm lg:text-base font-medium transition-colors ${
      isActive ? 'text-teal-600' : 'text-gray-600 hover:text-slate-900'
    }`;

  // Закриття меню при кліку на посилання
  const closeMenu = () => setIsMobileMenuOpen(false);

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20">
          
          {/* ЛОГОТИП */}
          <Link 
            to="/" 
            state={{ showHero: true }} 
            onClick={closeMenu}
            className="flex-shrink-0 flex items-center gap-2 cursor-pointer min-w-0 group"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-slate-800 rounded-lg flex items-center justify-center text-white font-bold text-sm sm:text-xl flex-shrink-0 transition-transform group-hover:scale-105">
              ГС
            </div>
            <span className="font-bold text-lg sm:text-2xl text-slate-800 tracking-tight truncate">
              Граніт<span className="hidden sm:inline text-slate-500">-Сервіс</span>
              <span className="inline sm:hidden text-slate-500">-М</span>
            </span>
          </Link>

          {/* ДЕСКТОПНА НАВІГАЦІЯ (NavLink додає клас активній сторінці) */}
          <nav className="hidden md:flex space-x-6 lg:space-x-8">
            <NavLink to="/" state={{ showHero: false }} className={getNavLinkClass}>Каталог</NavLink>
            <NavLink to="/about" className={getNavLinkClass}>Про нас</NavLink>
            <NavLink to="/delivery" className={getNavLinkClass}>Доставка</NavLink>
            <NavLink to="/contacts" className={getNavLinkClass}>Контакти</NavLink>
          </nav>

          {/* ПРАВА ЧАСТИНА (Телефон + Адмінка + Бургер) */}
          <div className="flex items-center gap-2 sm:gap-4 ml-auto md:ml-0">
            
            {/* Кнопка адмінки */}
            <Link 
              to="/admin" 
              className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-2 py-1.5 rounded-md text-xs font-bold transition-colors hidden sm:block"
              title="Панель управління"
              aria-label="Перейти до панелі управління"
            >
              🔐
            </Link>

            {/* Кнопка телефону */}
            <a 
              href={`tel:${phone.replace(/[^0-9+]/g, '')}`} 
              className="bg-teal-50 hover:bg-teal-100 text-teal-800 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full font-bold text-xs sm:text-sm transition-colors whitespace-nowrap border border-teal-100"
            >
              ☎ {phone}
            </a>

            {/* 🔥 Кнопка мобільного меню (Гамбургер) */}
            <button 
              className="md:hidden flex items-center justify-center w-10 h-10 rounded-md text-slate-600 hover:bg-slate-100 focus:outline-none"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Відкрити меню"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>

        </div>
      </div>

      {/* 🔥 МОБІЛЬНЕ МЕНЮ (Випадашка) */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white absolute w-full shadow-lg pb-4 animate-fade-in">
          <div className="flex flex-col px-4 pt-2 pb-3 space-y-1 sm:px-3">
            <Link to="/" state={{ showHero: false }} onClick={closeMenu} className="block px-3 py-3 rounded-md text-base font-medium text-gray-700 hover:text-teal-600 hover:bg-teal-50">Каталог</Link>
            <Link to="/about" onClick={closeMenu} className="block px-3 py-3 rounded-md text-base font-medium text-gray-700 hover:text-teal-600 hover:bg-teal-50">Про нас</Link>
            <Link to="/delivery" onClick={closeMenu} className="block px-3 py-3 rounded-md text-base font-medium text-gray-700 hover:text-teal-600 hover:bg-teal-50">Доставка</Link>
            <Link to="/contacts" onClick={closeMenu} className="block px-3 py-3 rounded-md text-base font-medium text-gray-700 hover:text-teal-600 hover:bg-teal-50">Контакти</Link>
            
            {/* Кнопка адмінки в мобільному меню */}
            <Link to="/admin" onClick={closeMenu} className="block px-3 py-3 mt-4 rounded-md text-base font-medium bg-gray-100 text-gray-800 text-center">
              🔐 Панель управління
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};