import { screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import * as categoriesApi from '@/services/api/categories.api';
import * as materialsApi from '@/services/api/materials.api';
import * as productsApi from '@/services/api/products.api';
import { product, renderPage } from '@/test/utils';
import { ProductDetail } from './ProductDetail';

it('shows the stone and other products of the category', async () => {
  const shown = { ...product('1', 100), materialIds: ['m1'] };
  vi.spyOn(productsApi, 'getProduct').mockResolvedValue(shown);
  const getProducts = vi.spyOn(productsApi, 'getProducts').mockResolvedValue({ items: [product('2', 200), shown], page: 1, totalItems: 2, totalPages: 1 });
  vi.spyOn(categoriesApi, 'getCategories').mockResolvedValue([{ id: 'c1', name: 'Стели', icon: '', isVisible: true, isSystem: false, productCount: 2 }]);
  vi.spyOn(materialsApi, 'getMaterials').mockResolvedValue([
    { id: 'm1', name: 'Габро', description: 'Чорний камінь', imageUrl: '', iconUrl: '' },
    { id: 'm2', name: 'Лабрадорит', description: '', imageUrl: '', iconUrl: '' },
  ]);
  await renderPage(<ProductDetail />);

  expect(screen.getByRole('link', { name: 'Габро' }).getAttribute('href')).toBe('/?material=m1');
  expect(screen.getByRole('link', { name: 'Стели' }).getAttribute('href')).toBe('/?category=c1');
  expect(screen.queryByText('Лабрадорит')).toBeNull();
  expect(getProducts.mock.calls[0][0]).toMatchObject({ categoryId: 'c1', visibleOnly: true });
  expect(screen.getAllByRole('article').map(card => card.textContent)).toEqual([expect.stringContaining('Стела 2')]);
});
