import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { fillCart, product, renderPage } from '@/test/utils';
import { formatPrice } from '@/utils/format';
import { Cart } from './Cart';

// Intl separates thousands with a no-break space, which the queries replace with a plain one.
const price = (value: number) => formatPrice(value).replace(/\s/g, ' ');

it('counts the total by the current catalog prices', async () => {
  fillCart({ productId: 'a', quantity: 2 }, { productId: 'b', quantity: 1 });
  const user = await renderPage(<Cart />, [product('a', 1000), product('b', 500)]);
  expect(screen.getByText(price(2500))).toBeTruthy();

  await user.click(screen.getAllByRole('button', { name: 'Збільшити кількість' })[0]);
  expect(screen.getByText(price(3500))).toBeTruthy();

  await user.click(screen.getByRole('button', { name: 'Прибрати Стела a' }));
  expect(screen.getAllByText(price(500))).toHaveLength(2);
  expect(JSON.parse(localStorage.getItem('cart')!)).toEqual([{ productId: 'b', quantity: 1 }]);
});

it('does not allow checkout until products missing from the catalog are removed', async () => {
  fillCart({ productId: 'a', quantity: 1 }, { productId: 'deleted', quantity: 1 });
  const user = await renderPage(<Cart />, [product('a', 1000)]);
  expect(screen.queryByRole('link', { name: 'Оформити замовлення' })).toBeNull();

  await user.click(screen.getByRole('button', { name: 'Прибрати їх' }));

  expect(screen.getByRole('link', { name: 'Оформити замовлення' })).toBeTruthy();
});

it('ignores damaged data in the storage', async () => {
  localStorage.setItem('cart', '[{"productId":"a","quantity":-5},null,{"quantity":1}]');
  await renderPage(<Cart />, [product('a', 1000)]);

  expect(screen.getByText('Кошик порожній')).toBeTruthy();
});
