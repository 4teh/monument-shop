import { useState, type FormEvent } from 'react';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import type { FakePaymentScenario } from '@/types/models';
import { formatPrice } from '@/utils/format';
import { formatCardNumber, formatCvv, formatExpiry, isExpiryValid, TEST_CARDS } from './testCards';

interface CardFormProps {
  amount: number;
  isSending: boolean;
  onPay: (scenario: FakePaymentScenario) => void;
}

const EMPTY_CARD = { number: '', expiry: '', cvv: '' };

/** The card stays in this form: only the scenario of the chosen test card is sent. */
export const CardForm = ({ amount, isSending, onPay }: CardFormProps) => {
  const [card, setCard] = useState(EMPTY_CARD);
  const [errors, setErrors] = useState<Partial<typeof EMPTY_CARD>>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const testCard = TEST_CARDS.find(({ number }) => number === card.number);
    const found = {
      number: testCard ? undefined : 'Це демонстрація: підходять лише тестові номери з підказки',
      expiry: isExpiryValid(card.expiry) ? undefined : 'Вкажіть чинний термін, наприклад 12/30',
      cvv: card.cvv.length === 3 ? undefined : 'Вкажіть 3 цифри',
    };
    setErrors(found);
    if (testCard && !found.expiry && !found.cvv) onPay(testCard.scenario);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <Input label="Номер картки" inputMode="numeric" autoComplete="off" placeholder="0000 0000 0000 0000" className="font-mono" error={errors.number} value={card.number} onChange={e => setCard({ ...card, number: formatCardNumber(e.target.value) })} />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Термін дії" inputMode="numeric" autoComplete="off" placeholder="ММ/РР" className="font-mono" error={errors.expiry} value={card.expiry} onChange={e => setCard({ ...card, expiry: formatExpiry(e.target.value) })} />
        <Input label="CVV" inputMode="numeric" autoComplete="off" placeholder="000" className="font-mono" error={errors.cvv} value={card.cvv} onChange={e => setCard({ ...card, cvv: formatCvv(e.target.value) })} />
      </div>
      <Button type="submit" variant="goldBright" size="lg" className="w-full" disabled={isSending}>
        {isSending ? 'Надсилаємо...' : `Оплатити ${formatPrice(amount)}`}
      </Button>

      <div className="border-t border-slate-100 pt-5 text-sm">
        <p className="mb-2 font-medium text-slate-700">Тестові картки, термін і CVV підставляться самі</p>
        <ul className="space-y-1">
          {TEST_CARDS.map(({ number, result }) => (
            <li key={number}>
              <button type="button" onClick={() => { setCard({ number, expiry: '12/40', cvv: '123' }); setErrors({}); }} className="flex w-full flex-wrap justify-between gap-x-4 rounded-lg px-3 py-2 text-left hover:bg-slate-50">
                <span className="font-mono text-slate-900">{number}</span>
                <span className="text-slate-500">{result}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </form>
  );
};
