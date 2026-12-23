import { screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import * as paymentsApi from '@/services/api/payments.api';
import { renderPage } from '@/test/utils';
import type { PaymentStatus } from '@/types/models';
import { Pay } from './Pay';

const getPayment = vi.spyOn(paymentsApi, 'getPayment');
const charge = vi.spyOn(paymentsApi, 'chargeFakePayment');

const respondWith = (status: PaymentStatus) => getPayment.mockResolvedValue({ id: 'p1', orderNumber: 'GS-1234567', amount: 1500, status });
const payButton = () => screen.getByRole('button', { name: /^Оплатити/ });

beforeEach(() => {
  respondWith('pending');
  charge.mockResolvedValue();
});

it('sends only the scenario of the test card and shows the result', async () => {
  const user = await renderPage(<Pay />);
  await user.type(screen.getByLabelText('Номер картки'), '4242424242424242');
  await user.type(screen.getByLabelText('Термін дії'), '1240');
  await user.type(screen.getByLabelText('CVV'), '123');
  expect(screen.getByLabelText<HTMLInputElement>('Номер картки').value).toBe('4242 4242 4242 4242');
  await user.click(payButton());

  expect(await screen.findByText(/Банк обробляє платіж/)).toBeTruthy();
  expect(charge.mock.calls[0].slice(1)).toEqual(['approve']);

  respondWith('paid');
  expect(await screen.findByRole('heading', { name: 'Оплачено' }, { timeout: 3000 })).toBeTruthy();
});

it('does not accept other cards and wrong dates', async () => {
  const user = await renderPage(<Pay />);
  await user.type(screen.getByLabelText('Номер картки'), '5555555555554444');
  await user.type(screen.getByLabelText('Термін дії'), '0120');
  await user.click(payButton());

  expect(screen.getByText(/лише тестові номери/)).toBeTruthy();
  expect(screen.getByText(/Вкажіть чинний термін/)).toBeTruthy();
  expect(screen.getByText('Вкажіть 3 цифри')).toBeTruthy();
  expect(charge).not.toHaveBeenCalled();
});

it('fills in a test card and explains a refusal', async () => {
  const user = await renderPage(<Pay />);
  await user.click(screen.getByRole('button', { name: /відмова банку/ }));
  respondWith('failed');
  await user.click(payButton());

  await waitFor(() => expect(charge.mock.calls[0]?.[1]).toBe('decline'));
  expect(await screen.findByRole('heading', { name: 'Оплата не пройшла' }, { timeout: 3000 })).toBeTruthy();
});
