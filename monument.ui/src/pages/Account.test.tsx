import { screen, waitFor, within } from '@testing-library/react';
import { AxiosError, type AxiosResponse } from 'axios';
import { beforeEach, expect, it, vi } from 'vitest';
import * as accountApi from '@/services/api/account.api';
import { getCustomerSession, saveCustomerSession } from '@/services/customerSession';
import { AccountLink } from '@/layouts/Header';
import { apiError, renderPage } from '@/test/utils';
import type { CustomerOrder } from '@/types/models';
import { Account } from './Account';

const order: CustomerOrder = {
  id: 'o1', number: 'GS-1234567', date: '2030-01-01T00:00:00Z', status: 'inProgress', totalPrice: 1000, messages: [], stages: [], hasUnreadReply: false,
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
  getOrders.mockResolvedValue([{ ...order, messages: [{ id: 'm1', author: 'staff', text: 'Зробимо', files: [], asksApproval: false, createdAt: '2030-01-02T00:00:00Z' }] }]);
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

it('marks a new answer of the workshop and shows the expected date', async () => {
  saveCustomerSession({ token: 't', phone: '0501112233' });
  const answered = { ...order, completionDate: '2031-03-15T00:00:00Z', messages: [{ id: 'm1', author: 'staff' as const, text: 'Зробимо', files: [], asksApproval: false, createdAt: '2030-01-02T00:00:00Z' }] };
  getOrders.mockResolvedValueOnce([{ ...answered, hasUnreadReply: true }]).mockResolvedValue([answered]);
  const markAsRead = vi.spyOn(accountApi, 'markRepliesAsRead').mockResolvedValue();
  await renderPage(<Account />);

  expect(await screen.findByText('Нова відповідь майстра')).toBeTruthy();
  expect(screen.getByText('Орієнтовна готовність: 15.03.2031')).toBeTruthy();
  await waitFor(() => expect(markAsRead).toHaveBeenCalledWith('o1', 1));
  // The answer was read, but the mark stays while the customer is on the page.
  await waitFor(() => expect(getOrders).toHaveBeenCalledTimes(2));
  expect(screen.getByText('Нова відповідь майстра')).toBeTruthy();
});

it('counts new answers in the header until the customer signs out', async () => {
  saveCustomerSession({ token: 't', phone: '0501112233' });
  const getUnread = vi.spyOn(accountApi, 'getUnreadReplies').mockResolvedValue(2);
  const logout = vi.spyOn(accountApi, 'logoutCustomer').mockRejectedValue(new Error('offline'));
  const user = await renderPage(<><AccountLink /><Account /></>);

  expect(await screen.findByRole('link', { name: 'Мій кабінет, нових відповідей майстра: 2' })).toBeTruthy();
  getUnread.mockClear();
  await user.click(screen.getByRole('button', { name: 'Вийти' }));

  expect(await screen.findByRole('link', { name: 'Мій кабінет' })).toBeTruthy();
  expect(logout).toHaveBeenCalled();
  expect(getCustomerSession()).toBeNull();
  expect(getUnread).not.toHaveBeenCalled();
});

it('shows the stages passed with their days and installation only when it was ordered', async () => {
  saveCustomerSession({ token: 't', phone: '0501112233' });
  getOrders.mockResolvedValue([{ ...order, deliveryType: 'pickup', stages: [{ stage: 'sketchApproved', at: '2030-01-05T10:00:00Z' }] }]);
  await renderPage(<Account />);

  const progress = within(await screen.findByRole('list', { name: 'Хід виготовлення' }));
  expect(progress.getByText('Ескіз погоджено').parentElement!.textContent).toContain('05.01.2030');
  expect(progress.getByText('Камінь підготовлено').parentElement!.textContent).not.toMatch(/\d{2}\.\d{2}/);
  expect(progress.queryByText('Встановлено')).toBeNull();
});

it('shows the sketch of the workshop, approves it and sends a photo', async () => {
  saveCustomerSession({ token: 't', phone: '0501112233' });
  const sketch = { id: 'm1', author: 'staff' as const, text: 'Ескіз', files: [{ id: 'f1', fileName: 'sketch.png' }], asksApproval: true, createdAt: '2030-01-02T00:00:00Z' };
  getOrders.mockResolvedValue([{ ...order, messages: [sketch] }]);
  const getFile = vi.spyOn(accountApi, 'getCustomerFile').mockResolvedValue(new Blob(['png']));
  const approve = vi.spyOn(accountApi, 'approveSketch').mockResolvedValue();
  const sendFiles = vi.spyOn(accountApi, 'sendCustomerFiles').mockResolvedValue();
  const user = await renderPage(<Account />);

  expect(await screen.findByRole('img', { name: 'sketch.png' })).toBeTruthy();
  expect(getFile).toHaveBeenCalledWith('o1', 'f1');
  await user.click(screen.getByRole('button', { name: 'Погоджую ескіз' }));
  await waitFor(() => expect(approve).toHaveBeenCalledWith('o1', 'm1'));

  const photo = new File(['jpg'], 'portrait.jpg', { type: 'image/jpeg' });
  await user.upload(screen.getByLabelText('Додати фото'), photo);
  await user.click(screen.getByRole('button', { name: 'Надіслати' }));
  await waitFor(() => expect(sendFiles).toHaveBeenCalledWith('o1', { text: '', files: [photo], asksApproval: false }));
});

it('shows open orders first, folds a finished one and writes the phone in one way', async () => {
  saveCustomerSession({ token: 't', phone: '0501112233' });
  getOrders.mockResolvedValue([{ ...order, id: 'o2', number: 'GS-OLD', status: 'completed' }, order]);
  const user = await renderPage(<Account />);

  const cards = await screen.findAllByRole('article');
  expect(cards.map(card => card.getAttribute('aria-label'))).toEqual(['Замовлення GS-1234567', 'Замовлення GS-OLD']);
  expect(within(cards[1]).queryByText('Побажання й правки')).toBeNull();
  await user.click(within(cards[1]).getByRole('button', { name: 'Деталі' }));
  expect(within(cards[1]).getByText('Побажання й правки')).toBeTruthy();
  expect(screen.getByText('Замовлення на номер +380 50 111 22 33')).toBeTruthy();
});

it('puts a ready beginning into the message', async () => {
  saveCustomerSession({ token: 't', phone: '0501112233' });
  const user = await renderPage(<Account />);

  await user.click(await screen.findByRole('button', { name: 'Прошу скасувати замовлення' }));

  expect(screen.getByLabelText<HTMLTextAreaElement>('Повідомлення').value).toBe('Прошу скасувати замовлення');
});

it('lets a new code be asked for only after a minute', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  try {
    const send = vi.spyOn(accountApi, 'sendPhoneCode').mockResolvedValue('123456');
    const user = await renderPage(<Account />);
    await user.type(screen.getByLabelText('Номер телефону'), '0501112233');
    await user.click(screen.getByRole('button', { name: 'Отримати код' }));

    expect((await screen.findByRole('button', { name: /Новий код через 0:/ })).hasAttribute('disabled')).toBe(true);
    await vi.advanceTimersByTimeAsync(61_000);
    await user.click(await screen.findByRole('button', { name: 'Надіслати код ще раз' }));

    await waitFor(() => expect(send).toHaveBeenCalledTimes(2));
    expect(screen.getByLabelText('Код із SMS')).toBeTruthy();
  } finally {
    vi.useRealTimers();
  }
});
