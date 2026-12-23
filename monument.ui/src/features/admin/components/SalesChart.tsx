import { useState } from 'react';
import type { DailyOrders } from '@/types/models';
import { formatPrice } from '@/utils/format';
import { formatDay } from '../utils/day';

/** A date under the chart once a week, counted from today. */
const LABEL_STEP = 7;

const describe = ({ date, count, total }: DailyOrders) => `${formatDay(date)}: ${formatPrice(total)}, замовлень: ${count}`;

export const SalesChart = ({ days }: { days: DailyOrders[] }) => {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(...days.map(day => day.total));
  const total = days.reduce((sum, day) => sum + day.total, 0);
  const count = days.reduce((sum, day) => sum + day.count, 0);

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-semibold text-slate-900">Замовлення за {days.length} днів</h2>
        <p className="text-sm tabular-nums text-slate-600">
          {active === null ? `Разом ${formatPrice(total)}, замовлень: ${count}` : describe(days[active])}
        </p>
      </div>

      <div className="relative border-b border-slate-300" onMouseLeave={() => setActive(null)}>
        {max > 0 && <span className="absolute left-0 top-0 text-xs tabular-nums text-slate-500">{formatPrice(max)}</span>}
        <ul className="flex h-40 pt-5">
          {days.map((day, index) => (
            <li
              key={day.date}
              onMouseEnter={() => setActive(index)}
              onClick={() => setActive(index)}
              className={`flex flex-1 items-end justify-center px-px ${active === index ? 'bg-slate-100' : ''}`}
            >
              <span className="sr-only">{describe(day)}</span>
              {day.total > 0 && <span aria-hidden="true" className="w-full max-w-5 rounded-t bg-gold" style={{ height: `${Math.max(day.total / max * 100, 2)}%` }} />}
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden="true" className="flex pt-1.5 text-xs tabular-nums text-slate-500">
        {days.map((day, index) => (
          <span key={day.date} className="flex w-0 flex-1 justify-center whitespace-nowrap">
            {(days.length - 1 - index) % LABEL_STEP === 0 && formatDay(day.date).slice(0, 5)}
          </span>
        ))}
      </div>
    </section>
  );
};
