import { STAGE_LABELS, STAGES } from '@/features/orders/orderLabels';
import type { CustomerOrder } from '@/types/models';
import { formatDate } from '@/utils/format';

/** The stages the order has passed and those still ahead. Installation is shown only when it was ordered. */
export const OrderProgress = ({ order }: { order: CustomerOrder }) => {
  const steps = [
    { label: 'Замовлення прийнято', at: order.date },
    ...STAGES
      .filter(stage => stage !== 'installed' || order.deliveryType === 'deliveryWithInstallation' || order.stages.some(m => m.stage === stage))
      .map(stage => ({ label: STAGE_LABELS[stage], at: order.stages.find(m => m.stage === stage)?.at })),
  ];

  return (
    <ol aria-label="Хід виготовлення" className="space-y-2 text-sm">
      {steps.map(({ label, at }) => (
        <li key={label} className="flex items-center gap-3">
          <span aria-hidden="true" className={`flex h-5 w-5 flex-none items-center justify-center rounded-full text-xs ${at ? 'bg-gold text-ink' : 'border border-slate-300'}`}>{at && '✓'}</span>
          <span className={at ? 'text-slate-900' : 'text-slate-400'}>{label}</span>
          {at && <span className="ml-auto whitespace-nowrap text-slate-500">{formatDate(at)}</span>}
        </li>
      ))}
    </ol>
  );
};
