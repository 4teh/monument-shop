import { cleanup, screen, waitFor } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import * as ordersApi from '@/services/api/orders.api';
import * as productsApi from '@/services/api/products.api';
import { apiError, fillCart, product, renderPage } from '@/test/utils';
import type { OrderTracking } from '@/types/models';
import { formatPrice } from '@/utils/format';
import { Checkout } from './Checkout';

const createOrder = vi.spyOn(ordersApi, 'createOrder');

const fillContacts = async (user: UserEvent) => {
  await user.type(screen.getByLabelText("Ім'я та прізвище"), 'Олена');
  await user.type(screen.getByLabelText('Телефон'), '0501112233');
};
const submit = (user: UserEvent) => user.click(screen.getByRole('button', { name: 'Підтвердити замовлення' }));
const renderCheckout = () => renderPage(<Checkout />, [product('a', 1000)]);

beforeEach(() => fillCart({ productId: 'a', quantity: 2 }));

it('sends the order, clears the cart and opens the confirmation', async () => {
  createOrder.mockResolvedValue({ number: 'GS-1234567' } as OrderTracking);
  const user = await renderCheckout();
  await fillContacts(user);
  await user.type(screen.getByLabelText('Адреса'), 'Рівне');
  await submit(user);

  expect(await screen.findByText('Замовлення прийнято')).toBeTruthy();
  expect(createOrder.mock.calls[0][0]).toMatchObject({
    items: [{ productId: 'a', quantity: 2 }], customerName: 'Олена', deliveryType: 'delivery', deliveryAddress: 'Рівне',
  });
  expect(localStorage.getItem('cart')).toBe('[]');
});

it('does not ask for an address when the customer picks the order up', async () => {
  createOrder.mockResolvedValue({ number: 'GS-1234567' } as OrderTracking);
  const user = await renderCheckout();
  await user.click(screen.getByLabelText('Самовивіз із майстерні'));
  expect(screen.queryByLabelText('Адреса')).toBeNull();
  await fillContacts(user);
  await submit(user);

  await screen.findByText('Замовлення прийнято');
  expect(createOrder.mock.calls[0][0].deliveryAddress).toBeUndefined();
});

it('repeats the same order with the same key and a changed one with a new key', async () => {
  createOrder.mockRejectedValue(new Error());
  const user = await renderCheckout();
  await fillContacts(user);
  await user.type(screen.getByLabelText('Адреса'), 'Рівне');
  await submit(user);
  await submit(user);
  await user.type(screen.getByLabelText('Адреса'), ', вул. Нова');
  await submit(user);

  const [first, repeated, changed] = createOrder.mock.calls.map(([, key]) => key);
  expect(repeated).toBe(first);
  expect(changed).not.toBe(first);
});

it('shows an API validation error next to its field and keeps the cart', async () => {
  createOrder.mockRejectedValue(apiError({ errors: { customerPhone: ['Наприклад, +380 50 111 22 33'] } }));
  const user = await renderCheckout();
  await fillContacts(user);
  await user.type(screen.getByLabelText('Адреса'), 'Рівне');
  await submit(user);

  const message = await screen.findByText('Наприклад, +380 50 111 22 33');
  expect(screen.getByLabelText('Телефон').getAttribute('aria-describedby')).toBe(message.id);
  expect(localStorage.getItem('cart')).toContain('"quantity":2');
});

it('shows the new total when prices changed and orders with it', async () => {
  createOrder.mockRejectedValueOnce(apiError({ detail: 'Ціни в каталозі змінилися' })).mockResolvedValue({ number: 'GS-1234567' } as OrderTracking);
  const user = await renderCheckout();
  await fillContacts(user);
  await user.type(screen.getByLabelText('Адреса'), 'Рівне');
  vi.spyOn(productsApi, 'getProductsByIds').mockResolvedValue([product('a', 1700)]);
  await submit(user);

  await waitFor(() => expect(document.body.textContent).toContain(`Разом${formatPrice(3400)}`));
  await submit(user);

  await screen.findByText('Замовлення прийнято');
  const [first, second] = createOrder.mock.calls;
  expect([first[0].expectedTotal, second[0].expectedTotal]).toEqual([2000, 3400]);
  expect(second[1]).toBe(first[1]);
});

it('keeps the entered data after a reload until the order is sent', async () => {
  createOrder.mockResolvedValue({ number: 'GS-1234567' } as OrderTracking);
  const user = await renderCheckout();
  await fillContacts(user);
  await user.click(screen.getByLabelText('Самовивіз із майстерні'));
  cleanup();

  const returned = await renderCheckout();
  expect(screen.getByLabelText<HTMLInputElement>('Телефон').value).toBe('0501112233');
  expect(screen.getByLabelText<HTMLInputElement>('Самовивіз із майстерні').checked).toBe(true);
  await submit(returned);

  await screen.findByText('Замовлення прийнято');
  expect(sessionStorage.getItem('checkout')).toBeNull();
});

it('returns to the cart when there is nothing to order', async () => {
  fillCart();
  await renderCheckout();

  expect(screen.getByText('Сторінка кошика')).toBeTruthy();
});
