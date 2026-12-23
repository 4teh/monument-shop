import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ClockIcon, EmailIcon, MapPinIcon, PhoneIcon } from '@/components/shared/icons';
import { useSettings } from '@/services/queries';
import { phoneHref } from '@/utils/format';
import { GraniteTexture } from './GraniteTexture';
import { ACCOUNT_LINK, NAV_LINKS } from './navigation';

const iconClass = 'w-4 h-4 text-gold flex-shrink-0 mt-0.5';
const linkClass = 'hover:text-gold transition-colors';

const FooterColumn = ({ title, children }: { title: string; children: ReactNode }) => (
  <div>
    <h2 className="text-[11px] uppercase tracking-[0.15em] font-bold text-ivory mb-5">{title}</h2>
    <ul className="space-y-3 text-[13px] text-mist">{children}</ul>
  </div>
);

export const Footer = () => {
  const { data: settings } = useSettings();

  return (
    <footer className="relative bg-ink border-t border-ink-line pt-16 pb-8">
      <GraniteTexture />
      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-16">
          <div>
            <p className="font-serif text-2xl font-bold text-ivory mb-4">Граніт-Сервіс</p>
            <p className="text-[13px] text-mist leading-relaxed">
              Створення пам'ятників з повагою та турботою. Ми використовуємо лише високоякісний натуральний камінь та надаємо гарантію на всі види робіт.
            </p>
          </div>

          <FooterColumn title="Навігація">
            {[...NAV_LINKS, ACCOUNT_LINK].map(({ to, label }) => (
              <li key={to}><Link to={to} className={linkClass}>{label}</Link></li>
            ))}
          </FooterColumn>

          {settings && (
            <>
              <FooterColumn title="Контакти">
                <li className="flex gap-3"><PhoneIcon className={iconClass} /><a href={phoneHref(settings.phone)} className={linkClass}>{settings.phone}</a></li>
                <li className="flex gap-3"><EmailIcon className={iconClass} /><a href={`mailto:${settings.email}`} className={linkClass}>{settings.email}</a></li>
                <li className="flex gap-3"><MapPinIcon className={iconClass} />{settings.address}</li>
              </FooterColumn>
              <FooterColumn title="Графік роботи">
                <li className="flex gap-3 text-ivory"><ClockIcon className={iconClass} />{settings.workingHoursWeekdays}</li>
                <li className="pl-7 opacity-70">{settings.workingHoursWeekend}</li>
              </FooterColumn>
            </>
          )}
        </div>

        <p className="border-t border-ink-line pt-6 text-center text-[11px] uppercase tracking-widest text-mist/60">
          &copy; {new Date().getFullYear()} Граніт-Сервіс. Всі права захищені.
        </p>
      </div>
    </footer>
  );
};
