import { useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Button } from '@/components/shared/Button';
import { ClockIcon, CloseIcon, PhoneIcon } from '@/components/shared/icons';
import type { SiteSettings } from '@/types/models';
import { phoneHref } from '@/utils/format';
import { ACCOUNT_LINK, NAV_LINKS } from './navigation';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onCallback: () => void;
  settings?: SiteSettings;
}

export const MobileMenu = ({ isOpen, onClose, onCallback, settings }: MobileMenuProps) => {
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  return (
    <div className="lg:hidden" inert={!isOpen}>
      <div
        className={`fixed inset-0 bg-ink/80 backdrop-blur-sm z-[60] transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      <div className={`fixed top-0 right-0 h-full w-[85%] max-w-[320px] bg-ink-soft z-[70] transition-transform duration-300 ease-in-out flex flex-col border-l border-white/5 ${isOpen ? 'translate-x-0 shadow-2xl' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between p-6 border-b border-ink-line">
          <span className="font-serif text-xl text-ivory tracking-widest uppercase">Меню</span>
          <button onClick={onClose} aria-label="Закрити меню" className="text-mist hover:text-ivory p-2">
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-6 py-8 flex flex-col gap-6 text-lg">
          {[...NAV_LINKS, ACCOUNT_LINK].map(({ to, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'text-gold' : 'text-ivory')}>{label}</NavLink>
          ))}
        </nav>

        <div className="p-6 bg-ink border-t border-ink-line flex flex-col gap-5">
          {settings && (
            <div className="flex flex-col gap-3 text-mist text-sm">
              <a href={phoneHref(settings.phone)} className="flex items-center gap-3 text-ivory">
                <PhoneIcon className="w-4 h-4" /> {settings.phone}
              </a>
              <span className="flex items-center gap-3">
                <ClockIcon className="w-4 h-4" /> {settings.workingHoursWeekdays}
              </span>
            </div>
          )}
          <Button onClick={() => { onClose(); onCallback(); }} variant="gold" className="w-full">Замовити дзвінок</Button>
          <Link to="/admin" className="text-center text-[11px] text-mist/50 uppercase tracking-widest">Панель управління</Link>
        </div>
      </div>
    </div>
  );
};
