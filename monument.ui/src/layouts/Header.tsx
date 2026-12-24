import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Button } from '@/components/shared/Button';
import { CartIcon, ClockIcon, LockIcon, MapPinIcon, MenuIcon, MonumentIcon, PhoneIcon, UserIcon } from '@/components/shared/icons';
import { useCart } from '@/context/CartContext';
import { CallbackModal } from '@/features/callback/CallbackModal';
import { useCustomerSession } from '@/services/customerSession';
import { useSettings, useUnreadReplies } from '@/services/queries';
import { phoneHref } from '@/utils/format';
import { GraniteTexture } from './GraniteTexture';
import { MobileMenu } from './MobileMenu';
import { ACCOUNT_LINK, NAV_LINKS } from './navigation';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap py-2 text-base xl:text-[17px] border-b transition-colors duration-300 ${isActive ? 'text-ivory border-gold' : 'text-mist border-transparent hover:text-ivory'}`;

const iconLinkClass = 'relative flex flex-col items-center p-2 transition-colors hover:text-gold';
const captionClass = 'hidden lg:block mt-0.5 text-[11px] leading-none';
const counterClass = 'absolute -top-0.5 right-0 min-w-[18px] h-[18px] px-1 rounded-full bg-gold text-ink text-[11px] font-bold flex items-center justify-center';

const CartLink = () => {
  const { count } = useCart();
  return (
    <Link to="/cart" aria-label={`Кошик, товарів: ${count}`} className={`${iconLinkClass} text-ivory`}>
      <CartIcon className="w-6 h-6" />
      <span aria-hidden="true" className={captionClass}>Кошик</span>
      {count > 0 && (
        <span className={counterClass}>{count}</span>
      )}
    </Link>
  );
};

export const AccountLink = () => {
  const session = useCustomerSession();
  const count = useUnreadReplies(session?.phone).data ?? 0;
  const label = count > 0 ? `${ACCOUNT_LINK.label}, нових відповідей майстра: ${count}` : ACCOUNT_LINK.label;

  return (
    <NavLink to={ACCOUNT_LINK.to} aria-label={label} title={label} className={({ isActive }) => `${iconLinkClass} ${isActive ? 'text-gold' : 'text-ivory'}`}>
      <UserIcon className="w-6 h-6" />
      <span aria-hidden="true" className={captionClass}>Кабінет</span>
      {count > 0 && <span aria-hidden="true" className={counterClass}>{count}</span>}
    </NavLink>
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
        <div className="flex items-center gap-6 whitespace-nowrap">
          {settings && (
            <>
              <span className="flex items-center gap-2"><MapPinIcon className="w-4 h-4" /> {settings.address}</span>
              <span className="flex items-center gap-2"><ClockIcon className="w-4 h-4" /> {settings.workingHoursWeekdays}</span>
              <a href={phoneHref(settings.phone)} className="flex items-center gap-2 text-gold hover:text-gold-light transition-colors font-medium">
                <PhoneIcon className="w-4 h-4" /> {settings.phone}
              </a>
            </>
          )}
          <Link to="/admin" aria-label="Панель управління" title="Панель управління" className="transition-colors hover:text-gold"><LockIcon className="w-4 h-4" /></Link>
        </div>
      </div>

      <header className={`bg-ink-soft sticky top-0 z-50 border-b transition-all duration-500 ${isScrolled ? 'shadow-2xl shadow-black/50 border-transparent' : 'border-white/5'}`}>
        <GraniteTexture />
        <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 h-[70px] lg:h-[100px] flex items-center justify-between">
          <Link to="/" className="flex flex-col group">
            <span className="font-serif text-xl sm:text-2xl lg:text-3xl text-ivory tracking-wider sm:tracking-widest uppercase group-hover:text-gold transition-colors duration-500">
              Граніт<span className="text-gold">Сервіс</span>
            </span>
            <span className="text-[9px] lg:text-[11px] text-mist uppercase tracking-[0.25em] mt-0.5">Гранітна майстерня</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-5 xl:gap-6">
            {NAV_LINKS.map(({ to, label }) => <NavLink key={to} to={to} className={navLinkClass}>{label}</NavLink>)}
          </nav>

          <div className="hidden lg:flex items-center gap-1 xl:gap-3">
            <Button onClick={() => setIsCallbackOpen(true)} variant="gold" className="hidden xl:inline-flex whitespace-nowrap mr-2">Замовити дзвінок</Button>
            <AccountLink />
            <CartLink />
          </div>

          <div className="flex lg:hidden items-center sm:gap-3">
            <AccountLink />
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
