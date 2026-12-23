import type { Order } from '@/types/models';
import { getNextStep } from '../utils/nextStep';

export const NextStep = ({ order }: { order: Order }) => {
  const step = getNextStep(order);
  return step ? <div className="mt-1 whitespace-nowrap text-xs text-slate-500">{step}</div> : null;
};
