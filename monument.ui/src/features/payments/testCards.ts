import type { FakePaymentScenario } from '@/types/models';

/** The only numbers the demo page accepts, so that nobody enters a real card. */
export const TEST_CARDS: { number: string; scenario: FakePaymentScenario; result: string }[] = [
  { number: '4242 4242 4242 4242', scenario: 'approve', result: 'успішна оплата' },
  { number: '4000 0000 0000 0002', scenario: 'decline', result: 'відмова банку' },
  { number: '4000 0000 0000 0077', scenario: 'approveSlowly', result: 'успіх із затримкою' },
];

const digits = (value: string, max: number) => value.replace(/\D/g, '').slice(0, max);

export const formatCardNumber = (value: string) => digits(value, 16).replace(/(\d{4})(?=\d)/g, '$1 ');

export const formatExpiry = (value: string) => digits(value, 4).replace(/^(\d{2})(\d)/, '$1/$2');

export const formatCvv = (value: string) => digits(value, 3);

/** The card works until the end of the month. */
export const isExpiryValid = (expiry: string, now = new Date()) => {
  const [month, year] = expiry.split('/').map(Number);
  return expiry.length === 5 && month >= 1 && month <= 12 && new Date(2000 + year, month, 1) > now;
};
