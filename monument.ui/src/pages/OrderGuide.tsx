import { ButtonLink } from '@/components/shared/Button';
import { ChevronLeftIcon } from '@/components/shared/icons';
import { PageHero } from '@/components/shared/PageHero';
import { SectionTitle } from '@/components/shared/SectionTitle';
import { SettingsBoundary } from '@/components/shared/SettingsBoundary';
import { PageLinks } from '@/layouts/PageLinks';
import { usePageTitle } from '@/utils/usePageTitle';

export const OrderGuide = () => {
  usePageTitle('Як замовити');

  return (
    <>
      <PageHero title="Як замовити">Кроки від вибору виробу до встановлення та відповіді на часті питання.</PageHero>
      <SettingsBoundary>
        {({ orderSteps, questions }) => (
          <div className="mx-auto max-w-[1400px] space-y-14 px-4 pb-12 pt-6 animate-fade-in sm:px-6 lg:px-8 lg:pb-20 lg:pt-10">
            {orderSteps.length > 0 && (
              <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {orderSteps.map(({ title, description }, index) => (
                  <li key={index} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                    <p aria-hidden="true" className="mb-3 font-serif text-3xl font-bold text-gold">{index + 1}</p>
                    <h2 className="mb-2 text-lg font-bold text-slate-900">{title}</h2>
                    <p className="text-sm leading-relaxed text-slate-600"><PageLinks text={description} /></p>
                  </li>
                ))}
              </ol>
            )}

            {questions.length > 0 && (
              <section className="max-w-3xl">
                <SectionTitle>Часті питання</SectionTitle>
                <div className="divide-y divide-slate-200 border-y border-slate-200">
                  {questions.map(({ question, answer }, index) => (
                    <details key={index} className="group">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-bold text-slate-900 transition-colors hover:text-gold-dark [&::-webkit-details-marker]:hidden">
                        {question}
                        <ChevronLeftIcon className="h-5 w-5 flex-shrink-0 -rotate-90 text-gold transition-transform group-open:rotate-90" />
                      </summary>
                      <p className="whitespace-pre-line pb-5 pr-9 leading-relaxed text-slate-600"><PageLinks text={answer} /></p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            <div className="flex flex-wrap gap-4">
              <ButtonLink to="/" variant="gold">До каталогу</ButtonLink>
              <ButtonLink to="/contacts" variant="secondary">Поставити своє питання</ButtonLink>
            </div>
          </div>
        )}
      </SettingsBoundary>
    </>
  );
};
