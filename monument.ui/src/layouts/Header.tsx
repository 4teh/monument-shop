import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Button } from '@/components/shared/Button';
import { CartIcon, ClockIcon, LockIcon, MapPinIcon, MenuIcon, MonumentIcon, PhoneIcon } from '@/components/shared/icons';
import { useCart } from '@/context/CartContext';
import { CallbackModal } from '@/features/callback/CallbackModal';
import { useSettings } from '@/services/queries';
import { phoneHref } from '@/utils/format';
import { GraniteTexture } from './GraniteTexture';
import { MobileMenu } from './MobileMenu';
import { NAV_LINKS, TRACK_LINK } from './navigation';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap py-2 text-[17px] border-b transition-colors duration-300 ${isActive ? 'text-ivory border-gold' : 'text-mist border-transparent hover:text-ivory'}`;

const CartLink = () => {
  const { count } = useCart();
  return (
    <Link to="/cart" aria-label={`Кошик, товарів: ${count}`} className="relative p-2 text-ivory hover:text-gold transition-colors">
      <CartIcon className="w-6 h-6" />
      {count > 0 && (
        <span className="absolute -top-0.5 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-gold text-ink text-[11px] font-bold flex items-center justify-center">{count}</span>
      )}
    </Link>
  );
};

export const Header = () => {
  const { data: settings } = useSettings();
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isCallbackOpen, setIsCallbackOpen] = useState(false);

  // The menu belongs to the page it was opened on, so navigation closes it.
  const [menuLocationKey, setMenuLocationKey] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <div className="hidden lg:flex items-center justify-between h-10 px-8 bg-ink border-b border-gold/20 text-mist text-xs tracking-wide">
        <div className="flex items-center gap-3">
          <MonumentIcon className="w-8 h-8 text-gold" strokeWidth={1} />
          <span className="hidden xl:inline uppercase tracking-widest text-mist/70">Кожна дрібниця важлива</span>
        </div>
        {settings && (
          <div className="flex items-center gap-6 whitespace-nowrap">
            <Link to={TRACK_LINK.to} className="hover:text-ivory transition-colors">{TRACK_LINK.label}</Link>
            <span className="flex items-center gap-2"><MapPinIcon className="w-4 h-4" /> {settings.address}</span>
            <span className="flex items-center gap-2"><ClockIcon className="w-4 h-4" /> {settings.workingHoursWeekdays}</span>
            <a href={phoneHref(settings.phone)} className="flex items-center gap-2 text-gold hover:text-gold-light transition-colors font-medium">
              <PhoneIcon className="w-4 h-4" /> {settings.phone}
            </a>
          </div>
        )}
      </div>

      <header className={`bg-ink-soft sticky top-0 z-50 border-b transition-all duration-500 ${isScrolled ? 'shadow-2xl shadow-black/50 border-transparent' : 'border-white/5'}`}>
        <GraniteTexture />
        <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 h-[70px] lg:h-[100px] flex items-center justify-between">
          <Link to="/" className="flex flex-col group">
            <span className="font-serif text-2xl lg:text-3xl text-ivory tracking-widest uppercase group-hover:text-gold transition-colors duration-500">
              Граніт<span className="text-gold">Сервіс</span>
            </span>
            <span className="text-[9px] lg:text-[11px] text-mist uppercase tracking-[0.25em] mt-0.5">Гранітна майстерня</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.map(({ to, label }) => <NavLink key={to} to={to} className={navLinkClass}>{label}</NavLink>)}
          </nav>

          <div className="hidden lg:flex items-center gap-5">
            {settings && (
              // On narrower screens the phone is only in the bar above.
              <div className="hidden min-[1440px]:flex flex-col items-end mr-2 whitespace-nowrap">
                <span className="text-[10px] text-mist uppercase tracking-wider mb-0.5">Безкоштовна консультація</span>
                <a href={phoneHref(settings.phone)} className="text-ivory font-medium hover:text-gold transition-colors">{settings.phone}</a>
              </div>
            )}
            <Button onClick={() => setIsCallbackOpen(true)} variant="gold" className="hidden xl:inline-flex whitespace-nowrap">Замовити дзвінок</Button>
            <CartLink />
            <Link to="/admin" aria-label="Панель управління" title="Панель управління" className="ml-2 text-mist hover:text-gold transition-colors opacity-50 hover:opacity-100">
              <LockIcon />
            </Link>
          </div>

          <div className="flex lg:hidden items-center gap-3">
            <CartLink />
            {settings && (
              <a href={phoneHref(settings.phone)} aria-label="Зателефонувати" className="text-gold p-2"><PhoneIcon /></a>
            )}
            <button onClick={() => setMenuLocationKey(location.key)} aria-label="Відкрити меню" className="text-ivory p-1">
              <MenuIcon className="w-8 h-8" />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu isOpen={menuLocationKey === location.key} onClose={() => setMenuLocationKey(null)} onCallback={() => setIsCallbackOpen(true)} settings={settings} />
      {isCallbackOpen && <CallbackModal onClose={() => setIsCallbackOpen(false)} />}
    </>
  );
};
