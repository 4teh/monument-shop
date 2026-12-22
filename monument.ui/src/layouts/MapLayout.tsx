import { Outlet, useLocation } from 'react-router-dom';
import { PageHero } from '@/components/shared/PageHero';
import { SettingsBoundary } from '@/components/shared/SettingsBoundary';

const HERO = {
  delivery: {
    title: 'Доставка',
    text: "Надійне транспортування та професійне встановлення пам'ятників з гарантією збереження каменю.",
  },
  contacts: {
    title: 'Контакти',
    text: "Зв'яжіться з нами — ми готові відповісти на ваші запитання та надати професійну консультацію.",
  },
};

export const MapLayout = () => {
  const { pathname } = useLocation();
  const { title, text } = pathname === '/delivery' ? HERO.delivery : HERO.contacts;

  return (
    <>
      <PageHero title={title}>{text}</PageHero>
      <SettingsBoundary>
        {settings => (
          <section className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 pt-6 pb-12 lg:pt-10 lg:pb-20 grid lg:grid-cols-12 gap-12 items-start animate-fade-in">
            <iframe
              title="Карта майстерні"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(settings.address)}&z=15&output=embed`}
              className="lg:col-span-4 w-full h-[400px] lg:h-[600px] lg:sticky lg:top-[130px] rounded-2xl shadow-lg border border-slate-200 bg-slate-100"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <Outlet context={settings} />
          </section>
        )}
      </SettingsBoundary>
    </>
  );
};
