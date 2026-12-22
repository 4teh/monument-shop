import { InfoItem } from '@/components/shared/InfoItem';
import { PageHero } from '@/components/shared/PageHero';
import { SectionTitle } from '@/components/shared/SectionTitle';
import { SettingsBoundary } from '@/components/shared/SettingsBoundary';
import { splitLines } from '@/utils/format';
import { usePageTitle } from '@/utils/usePageTitle';

export const About = () => {
  usePageTitle('Про нас');

  return (
    <>
      <PageHero title="Про нас">Історія створення, наші головні принципи та цінності, які ми вкладаємо в кожен монумент.</PageHero>
      <SettingsBoundary>
        {({ aboutHistory, aboutValues, aboutStats }) => (
          <section className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 pt-6 pb-12 lg:pt-10 lg:pb-20 animate-fade-in">
            <div className="grid lg:grid-cols-12 gap-12 items-start mb-12">
              <div className="lg:col-span-7 bg-white rounded-2xl p-8 lg:p-10 shadow-lg border border-slate-100">
                <SectionTitle>Наша історія</SectionTitle>
                <div className="space-y-4 text-slate-600 leading-relaxed text-[15px] [&>p:first-child]:font-bold [&>p:first-child]:text-slate-800">
                  {splitLines(aboutHistory).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                </div>
              </div>

              <div className="lg:col-span-5 py-4">
                <h2 className="text-2xl font-serif font-bold text-slate-900 mb-2">Наші цінності</h2>
                <p className="text-slate-500 text-[13px] mb-8">Принципи, якими ми керуємося щодня</p>
                <div className="space-y-8">
                  {aboutValues.map(({ icon, title, description }, index) => (
                    <InfoItem key={index} icon={icon}>
                      <h3 className="text-lg font-bold text-slate-800 mb-1.5 leading-tight">{title}</h3>
                      <p className="text-[13px] text-slate-500 leading-relaxed">{description}</p>
                    </InfoItem>
                  ))}
                </div>
              </div>
            </div>

            {aboutStats.length > 0 && (
              <div className="bg-white rounded-2xl p-8 sm:p-10 shadow-sm border border-slate-100 flex flex-col md:flex-row items-center gap-8 md:gap-12">
                <h2 className="md:w-1/3 text-2xl sm:text-3xl font-serif font-bold text-slate-900">Досягнення</h2>
                <dl className="flex-1 w-full flex flex-wrap justify-around gap-6">
                  {aboutStats.map(({ value, label }, index) => (
                    <div key={index} className="flex flex-col-reverse text-center">
                      <dt className="text-slate-500 text-[11px] uppercase tracking-widest font-bold">{label}</dt>
                      <dd className="text-4xl lg:text-5xl font-serif font-bold text-gold mb-2">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </section>
        )}
      </SettingsBoundary>
    </>
  );
};
