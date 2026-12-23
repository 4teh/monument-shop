import { screen } from '@testing-library/react';
import { AxiosError, type AxiosResponse } from 'axios';
import { beforeEach, expect, it, vi } from 'vitest';
import * as accountApi from '@/services/api/account.api';
import { getCustomerSession, saveCustomerSession } from '@/services/customerSession';
import { apiError, renderPage } from '@/test/utils';
import type { CustomerOrder } from '@/types/models';
import { Account } from './Account';

const order: CustomerOrder = {
  id: 'o1', number: 'GS-1234567', date: '2030-01-01T00:00:00Z', status: 'inProgress', totalPrice: 1000, messages: [],
  items: [{ productId: 'p1', productName: 'Стела', price: 1000, quantity: 1 }],
};
const getOrders = vi.spyOn(accountApi, 'getCustomerOrders');

beforeEach(() => { getOrders.mockResolvedValue([order]); });

it('signs in with the code and shows the orders', async () => {
  vi.spyOn(accountApi, 'sendPhoneCode').mockResolvedValue('123456');
  const login = vi.spyOn(accountApi, 'loginCustomer').mockRejectedValueOnce(apiError({ detail: 'Невірний код' })).mockResolvedValueOnce('token');
  const user = await renderPage(<Account />);
  await user.type(screen.getByLabelText('Номер телефону'), '0501112233');
  await user.click(screen.getByRole('button', { name: 'Отримати код' }));
  expect((await screen.findByRole('status')).textContent).toContain('123456');

  await user.type(screen.getByLabelText('Код із SMS'), '123450');
  await user.click(screen.getByRole('button', { name: 'Увійти' }));
  expect((await screen.findByRole('alert')).textContent).toBe('Невірний код');
  await user.click(screen.getByRole('button', { name: 'Увійти' }));

  expect(await screen.findByText('Виготовляється')).toBeTruthy();
  expect(login).toHaveBeenLastCalledWith('0501112233', '123450');
  expect(getCustomerSession()).toEqual({ token: 'token', phone: '0501112233' });
});

it('sends a wish and shows the answer of the workshop', async () => {
  saveCustomerSession({ token: 't', phone: '0501112233' });
  const send = vi.spyOn(accountApi, 'sendCustomerMessage').mockResolvedValue();
  const user = await renderPage(<Account />);
  await user.type(screen.getByLabelText('Повідомлення'), 'Висоту 110 см');
  getOrders.mockResolvedValue([{ ...order, messages: [{ id: 'm1', author: 'staff', text: 'Зробимо', createdAt: '2030-01-02T00:00:00Z' }] }]);
  await user.click(screen.getByRole('button', { name: 'Надіслати' }));

  expect(await screen.findByText('Зробимо')).toBeTruthy();
  expect(send).toHaveBeenCalledWith('o1', 'Висоту 110 см');
  expect(screen.getByLabelText<HTMLTextAreaElement>('Повідомлення').value).toBe('');
});

it('asks to sign in again when the session has expired', async () => {
  saveCustomerSession({ token: 'old', phone: '0501112233' });
  getOrders.mockRejectedValue(new AxiosError('', '', undefined, undefined, { status: 401 } as AxiosResponse));
  await renderPage(<Account />);

  expect(await screen.findByRole('button', { name: 'Отримати код' }, { timeout: 3000 })).toBeTruthy();
  expect(getCustomerSession()).toBeNull();
});
