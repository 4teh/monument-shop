import { screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import * as categoriesApi from '@/services/api/categories.api';
import * as materialsApi from '@/services/api/materials.api';
import * as productsApi from '@/services/api/products.api';
import { product, renderPage } from '@/test/utils';
import { Home } from './Home';

const getProducts = vi.spyOn(productsApi, 'getProducts');

const renderHome = (search?: string) => {
  vi.spyOn(materialsApi, 'getMaterials').mockResolvedValue([{ id: 'm1', name: 'Габро', description: '', imageUrl: '', iconUrl: '' }]);
  vi.spyOn(categoriesApi, 'getCategories').mockResolvedValue([
    { id: 'c1', name: 'Стели', icon: '', isVisible: true, isSystem: false, productCount: 2 },
    { id: 'c2', name: 'Прихована', icon: '', isVisible: false, isSystem: false, productCount: 0 },
  ]);
  getProducts.mockImplementation(async ({ page = 1 }) => ({ items: [product(`№${page}`, 100)], page, totalItems: 2, totalPages: 2 }));
  return renderPage(<Home />, [], search);
};

it('keeps everything typed quickly and searches once the typing stops', async () => {
  const user = await renderHome();
  getProducts.mockClear();
  await user.type(screen.getByLabelText('Пошук'), 'ваза з граніту');

  expect(screen.getByLabelText<HTMLInputElement>('Пошук').value).toBe('ваза з граніту');
  await waitFor(() => expect(getProducts).toHaveBeenCalledOnce());
  expect(getProducts.mock.calls[0][0]).toMatchObject({ search: 'ваза з граніту', page: 1, visibleOnly: true });
});

it('adds the next page to the shown products', async () => {
  const user = await renderHome();
  await user.click(screen.getByRole('button', { name: 'Показати ще' }));

  await screen.findByText('Стела №2');
  expect(screen.getByText('Стела №1')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Показати ще' })).toBeNull();
});

it('offers only visible categories', async () => {
  const user = await renderHome();
  await user.click(screen.getByRole('button', { name: 'Стели' }));

  await waitFor(() => expect(getProducts.mock.lastCall![0]).toMatchObject({ categoryId: 'c1' }));
  expect(screen.queryByRole('button', { name: 'Прихована' })).toBeNull();
});

it('filters by stone and price, and one button resets it all', async () => {
  const user = await renderHome();
  await user.selectOptions(screen.getByLabelText('Камінь'), 'Габро');
  await user.type(screen.getByLabelText('Ціна від'), '10 000{Enter}');
  await user.type(screen.getByLabelText('Ціна до'), '20000');
  await user.tab();

  await waitFor(() => expect(getProducts.mock.lastCall![0]).toMatchObject({ materialId: 'm1', minPrice: 10000, maxPrice: 20000 }));
  expect(window.location.search).toBe('?material=m1&minPrice=10000&maxPrice=20000');

  await user.click(screen.getByRole('button', { name: 'Скинути фільтри' }));
  await waitFor(() => expect(window.location.search).toBe(''));
  expect(screen.getByLabelText<HTMLInputElement>('Ціна від').value).toBe('');
});

it('ignores a price in the link that is not a number', async () => {
  await renderHome('?minPrice=abc&material=gone');

  expect(getProducts.mock.lastCall![0]).toMatchObject({ minPrice: undefined, materialId: undefined });
});
