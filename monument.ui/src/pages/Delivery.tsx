import { useOutletContext } from 'react-router-dom';
import { InfoItem, InfoLabel } from '@/components/shared/InfoItem';
import { CheckIcon, WarningIcon } from '@/components/shared/icons';
import { SectionTitle } from '@/components/shared/SectionTitle';
import type { SiteSettings } from '@/types/models';
import { splitLines } from '@/utils/format';
import { usePageTitle } from '@/utils/usePageTitle';

const headClass = 'py-3 font-bold text-slate-500 uppercase text-[11px] tracking-widest border-b-2 border-gray-100';

export const Delivery = () => {
  usePageTitle('Доставка');
  const { deliveryRates, deliveryMethods, deliveryNote } = useOutletContext<SiteSettings>();

  return (
    <>
      <div className="lg:col-span-5 bg-white rounded-2xl p-8 lg:p-10 shadow-lg border border-slate-100">
        <SectionTitle>Вартість доставки</SectionTitle>
        <table className="w-full text-left">
          <thead>
            <tr>
              <th className={headClass}>Регіон / Відстань</th>
              <th className={`${headClass} text-right`}>Вартість</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {deliveryRates.map(({ region, time, price }, index) => (
              <tr key={index}>
                <td className="py-4 pr-4">
                  <div className="text-slate-900 font-bold text-sm mb-1">{region}</div>
                  <div className="text-slate-500 text-xs font-medium">{time}</div>
                </td>
                <td className="py-4 text-right text-gold-dark font-serif font-bold text-lg whitespace-nowrap">{price}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="lg:col-span-3 space-y-10 py-4">
        {deliveryMethods.map(({ icon, title, description, features }, index) => (
          <InfoItem key={index} icon={icon}>
            <h3 className="text-lg font-bold text-slate-800 mb-1 leading-tight">{title}</h3>
            <p className="text-[13px] text-slate-500 mb-3 leading-relaxed">{description}</p>
            <ul className="space-y-1.5">
              {splitLines(features).map(feature => (
                <li key={feature} className="flex items-start gap-2 text-[13px] text-slate-700 font-medium">
                  <CheckIcon className="w-3.5 h-3.5 text-gold flex-shrink-0 mt-0.5" strokeWidth={2.5} /> {feature}
                </li>
              ))}
            </ul>
          </InfoItem>
        ))}
        {deliveryNote && (
          <InfoItem icon={<WarningIcon />}>
            <InfoLabel>Важливо знати</InfoLabel>
            <p className="text-sm font-medium text-slate-800 leading-relaxed">{deliveryNote}</p>
          </InfoItem>
        )}
      </div>
    </>
  );
};
