// src/layouts/Header.tsx
import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSettings } from '@/context/SettingsContext';
import { Button } from '@/components/shared/Button';
import { CartIcon } from '@/components/shared/CartIcon';
import { useCart } from '@/context/CartContext';

// ============================================================================
// ТОНКІ ЛІНІЙНІ ІКОНКИ (18-22px, strokeWidth=1.5)
// ============================================================================
const PhoneIcon = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-2.896-1.596-5.48-4.18-7.076-7.076l1.293-.97c.362-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" /></svg>;
const ClockIcon = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const MapPinIcon = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>;
const MonumentIcon = () => <svg className="w-8 h-8 text-[#B08A3C]" fill="none" stroke="currentColor" strokeWidth="1" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 21h8M10 21v-2a2 2 0 012-2h0a2 2 0 012 2v2M7 17V8a5 5 0 0110 0v9a1 1 0 01-1 1H8a1 1 0 01-1-1z" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m-2-2h4" /></svg>;

const CartLink = () => {
  const { count } = useCart();
  return (
    <Link to="/cart" aria-label={`Кошик, товарів: ${count}`} className="relative p-2 text-[#F2F0EA] hover:text-[#B08A3C] transition-colors">
      <CartIcon className="w-6 h-6" />
      {count > 0 && (
        <span className="absolute -top-0.5 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B08A3C] text-[#111418] text-[11px] font-bold flex items-center justify-center">{count}</span>
      )}
    </Link>
  );
};

export const Header: React.FC = () => {
  const settings = useSettings();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Дані з налаштувань
  const phone = settings?.phone || '+38 (000) 000-00-00';
  const weekdays = settings?.workingHoursWeekdays;
  const adress = settings?.address;

  // Ефект для легкого тіні при скролі (додає преміальності)
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Блокування скролу при відкритому мобільному меню
  useEffect(() => {
    if (isMobileMenuOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isMobileMenuOpen]);

  // Закриття меню при зміні маршруту
  const [lastLocationKey, setLastLocationKey] = useState(location.key);
  if (location.key !== lastLocationKey) {
    setLastLocationKey(location.key);
    setIsMobileMenuOpen(false);
  }

  // 🔥 Стиль навігації: м'який glow під активним пунктом, тонке підкреслення
  const getNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    // Змінили text-[15px] на text-[17px] або text-lg
    `relative py-2 text-[17px] font-sans transition-all duration-300 ${
      isActive 
        ? 'text-[#F2F0EA] after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[1px] after:bg-[#B08A3C] after:shadow-[0_0_8px_rgba(176,138,60,0.6)]' 
        : 'text-[#A8B0B8] hover:text-[#F2F0EA]'
    }`;

  return (
    <>
      {/* =======================================================================
          1. ВЕРХНЯ ІНФОРМАЦІЙНА СМУГА (Тільки десктоп)
          ======================================================================= */}
      <div className="hidden lg:flex items-center justify-between h-10 px-8 bg-[#111418] border-b border-[#B08A3C]/20 text-[#A8B0B8] text-xs font-sans tracking-wide">
        <div className="flex items-center gap-3">
          <MonumentIcon />
          <span className="uppercase tracking-widest text-[#A8B0B8]/70">КОЖНА ДРІБНИЦЯ ВАЖЛИВА</span>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <MapPinIcon />
            <span>{adress}</span>
          </div>
          <div className="flex items-center gap-2">
            <ClockIcon />
            <span>{weekdays}</span>
          </div>
          <a href={`tel:${phone.replace(/[^0-9+]/g, '')}`} className="flex items-center gap-2 text-[#B08A3C] hover:text-[#C29A4B] transition-colors font-medium">
            <PhoneIcon />
            <span>{phone}</span>
          </a>
        </div>
      </div>

      {/* =======================================================================
          2. ОСНОВНИЙ БЛОК ШАПКИ
          ======================================================================= */}
      <header className={`bg-[#171C22] sticky top-0 z-50 transition-all duration-500 ${scrolled ? 'shadow-[0_10px_30px_rgba(0,0,0,0.5)] border-b border-transparent' : 'border-b border-white/5'}`}>
        {/* Легка текстура граніту через pseudo-element (реалізовано через CSS-pattern) */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.8%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>
        
        <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 h-[70px] lg:h-[100px] flex items-center justify-between">
          
          {/* ЛІВА ЧАСТИНА: БРЕНД */}
          <Link 
            to="/" 
            state={{ showHero: true }} 
            className="flex items-center gap-3 group"
          >
            <div className="flex flex-col justify-center">
              <span className="font-serif text-2xl lg:text-3xl text-[#F2F0EA] tracking-widest uppercase group-hover:text-[#B08A3C] transition-colors duration-500">
                Граніт<span className="text-[#B08A3C]">Сервіс</span>
              </span>
              <span className="font-sans text-[9px] lg:text-[11px] text-[#A8B0B8] uppercase tracking-[0.25em] mt-0.5">
                Гранітна майстерня
              </span>
            </div>
          </Link>

          {/* ЦЕНТР: НАВІГАЦІЯ (Десктоп) */}
          <nav className="hidden lg:flex items-center gap-10">
            {/* 🔥 ПОВЕРНУТО ПРАВИЛЬНУ ЛОГІКУ КНОПКИ КАТАЛОГ */}
            <NavLink to="/" state={{ showHero: false }} className={getNavLinkClass}>Каталог</NavLink>
            <NavLink to="/about" className={getNavLinkClass}>Про нас</NavLink>
            <NavLink to="/delivery" className={getNavLinkClass}>Доставка</NavLink>
            <NavLink to="/contacts" className={getNavLinkClass}>Контакти</NavLink>
          </nav>

          {/* ПРАВА ЧАСТИНА: КОНТАКТИ ТА CTA (Десктоп) */}
          <div className="hidden lg:flex items-center gap-5">
            <div className="flex flex-col items-end mr-2">
              <span className="text-[10px] text-[#A8B0B8] uppercase tracking-wider mb-0.5">Безкоштовна консультація</span>
              <a href={`tel:${phone.replace(/[^0-9+]/g, '')}`} className="text-[#F2F0EA] font-sans font-medium hover:text-[#B08A3C] transition-colors">
                {phone}
              </a>
            </div>
            
            <Button as={Link} to="/contacts" variant="premium">
              Замовити дзвінок
            </Button>

            <CartLink />
            
            <Link to="/admin" className="ml-2 text-[#A8B0B8] hover:text-[#B08A3C] transition-colors opacity-50 hover:opacity-100" title="Панель управління">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" /></svg>
            </Link>
          </div>

          {/* МОБІЛЬНА КНОПКА (Бургер) */}
          <div className="flex lg:hidden items-center gap-3">
            <CartLink />
            <a href={`tel:${phone.replace(/[^0-9+]/g, '')}`} className="text-[#B08A3C] p-2">
              <PhoneIcon />
            </a>
            <button 
              className="text-[#F2F0EA] focus:outline-none p-1"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Відкрити меню"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* =======================================================================
          3. МОБІЛЬНЕ МЕНЮ (Drawer / Bottom Sheet)
          ======================================================================= */}
      {/* Фон-затемнення */}
      <div 
        className={`fixed inset-0 bg-[#111418]/80 backdrop-blur-sm z-[60] transition-opacity duration-300 lg:hidden ${isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsMobileMenuOpen(false)}
      />

      {/* Сама панель (виїжджає справа) */}
      <div className={`fixed top-0 right-0 h-full w-[85%] max-w-[320px] bg-[#171C22] shadow-2xl z-[70] transform transition-transform duration-400 ease-in-out lg:hidden flex flex-col border-l border-white/5 ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Шапка drawer'а */}
        <div className="flex items-center justify-between px-6 py-6 border-b border-[#2A323D]">
          <span className="font-serif text-xl text-[#F2F0EA] tracking-widest uppercase">
            Меню
          </span>
          <button onClick={() => setIsMobileMenuOpen(false)} className="text-[#A8B0B8] hover:text-[#F2F0EA] p-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Навігація */}
        <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col gap-6 font-sans text-lg text-[#F2F0EA]">
          <NavLink to="/" state={{ showHero: true }} className={({isActive}) => isActive ? 'text-[#B08A3C]' : ''}>Головна</NavLink>
          <NavLink to="/" state={{ showHero: false }} className={({isActive}) => isActive ? 'text-[#B08A3C]' : ''}>Каталог</NavLink>
          <NavLink to="/about" className={({isActive}) => isActive ? 'text-[#B08A3C]' : ''}>Про нас</NavLink>
          <NavLink to="/delivery" className={({isActive}) => isActive ? 'text-[#B08A3C]' : ''}>Доставка</NavLink>
          <NavLink to="/contacts" className={({isActive}) => isActive ? 'text-[#B08A3C]' : ''}>Контакти</NavLink>
          <NavLink to="/track" className={({isActive}) => isActive ? 'text-[#B08A3C]' : ''}>Статус замовлення</NavLink>
        </div>

        {/* Контакти та CTA внизу drawer'а */}
        <div className="p-6 bg-[#111418] border-t border-[#2A323D] flex flex-col gap-5">
          <div className="flex flex-col gap-3 text-[#A8B0B8] text-sm font-sans">
            <div className="flex items-center gap-3">
              <PhoneIcon />
              <a href={`tel:${phone.replace(/[^0-9+]/g, '')}`} className="text-[#F2F0EA]">{phone}</a>
            </div>
            <div className="flex items-center gap-3">
              <ClockIcon />
              <span>{weekdays}</span>
            </div>
          </div>
          
          <Link to="/contacts" className="w-full text-center bg-gradient-to-b from-[#C29A4B] to-[#B08A3C] text-[#111418] px-6 py-3.5 rounded-[14px] font-sans font-bold text-[14px] tracking-wide shadow-lg active:scale-[0.98] transition-transform">
            Отримати прорахунок
          </Link>

          <Link to="/admin" className="text-center text-[11px] text-[#A8B0B8]/50 uppercase tracking-widest mt-2">
            Панель управління
          </Link>
        </div>
      </div>
    </>
  );
};