// src/components/common/Header.tsx
import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

export const Header: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // 🔥 Стиль як на скріншоті: активний пункт має суцільний золотий фон, інші - світло-сірі
  const getNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm lg:text-base font-bold px-4 py-4 sm:py-5 transition-colors h-full flex items-center ${
      isActive ? 'bg-amber-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'
    }`;

  const closeMenu = () => setIsMobileMenuOpen(false);

  return (
    <header className="bg-[#111] shadow-lg sticky top-0 z-50">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-16">
          
          {/* ЛОГОТИП */}
          <Link 
            to="/" 
            state={{ showHero: true }} 
            onClick={closeMenu}
            className="flex-shrink-0 flex items-center gap-3 cursor-pointer min-w-0 group mr-4"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 border-2 border-slate-700 rounded flex items-center justify-center text-slate-400 font-black text-xs sm:text-sm flex-shrink-0 transition-transform group-hover:scale-105 group-hover:border-amber-600 group-hover:text-amber-500">
              ГС
            </div>
            <span className="font-bold text-lg sm:text-xl text-white tracking-widest uppercase hidden md:block">
              Граніт<span className="text-slate-500">Сервіс</span>
            </span>
          </Link>

          {/* ДЕСКТОПНА НАВІГАЦІЯ (На всю висоту хедера) */}
          <nav className="hidden md:flex h-full items-center">
            <NavLink to="/" state={{ showHero: true }} className={getNavLinkClass}>Головна</NavLink>
            <NavLink to="/catalog" className={getNavLinkClass}>Каталог</NavLink>
            <NavLink to="/about" className={getNavLinkClass}>Про нас</NavLink>
            <NavLink to="/delivery" className={getNavLinkClass}>Доставка</NavLink>
            <NavLink to="/contacts" className={getNavLinkClass}>Контакти</NavLink>
          </nav>

          {/* ПРАВА ЧАСТИНА (Адмінка + Бургер) */}
          <div className="flex items-center gap-4 ml-auto md:ml-0">
            <Link 
              to="/admin" 
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-1.5 rounded-sm text-xs font-bold transition-colors hidden sm:block border border-slate-700"
              title="Панель управління"
            >
              🔐 Адмін
            </Link>

            {/* Мобільна кнопка */}
            <button 
              className="md:hidden flex items-center justify-center w-10 h-10 rounded-md text-slate-300 hover:bg-slate-800 focus:outline-none"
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

      {/* МОБІЛЬНЕ МЕНЮ */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-[#111] absolute w-full shadow-2xl pb-4 animate-fade-in">
          <div className="flex flex-col px-4 pt-2 pb-3 space-y-1 sm:px-3">
            <Link to="/" state={{ showHero: true }} onClick={closeMenu} className="block px-3 py-3 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-amber-600">Головна</Link>
            <Link to="/catalog" onClick={closeMenu} className="block px-3 py-3 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-amber-600">Каталог</Link>
            <Link to="/about" onClick={closeMenu} className="block px-3 py-3 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-amber-600">Про нас</Link>
            <Link to="/delivery" onClick={closeMenu} className="block px-3 py-3 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-amber-600">Доставка</Link>
            <Link to="/contacts" onClick={closeMenu} className="block px-3 py-3 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-amber-600">Контакти</Link>
            
            <Link to="/admin" onClick={closeMenu} className="block px-3 py-3 mt-4 rounded-md text-base font-medium bg-slate-800 text-slate-300 text-center border border-slate-700">
              🔐 Панель управління
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};