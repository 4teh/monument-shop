import { Button } from '@/components/shared/Button';
import { useStartPayment, type OrderKey } from './useStartPayment';

interface PayButtonProps {
  order: OrderKey;
  label?: string;
  className?: string;
}

export const PayButton = ({ order, label = 'Оплатити', className }: PayButtonProps) => {
  const { mutate, isPending } = useStartPayment();
  return <Button variant="gold" className={className} disabled={isPending} onClick={() => mutate(order)}>{isPending ? 'Відкриваємо оплату...' : label}</Button>;
};
