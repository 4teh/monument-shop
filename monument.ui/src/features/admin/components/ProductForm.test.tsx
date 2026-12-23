import { screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import * as imagesApi from '@/services/api/images.api';
import * as productsApi from '@/services/api/products.api';
import { apiError, product, renderPage } from '@/test/utils';
import type { Category, Material, Product } from '@/types/models';
import { ProductForm } from './ProductForm';

const createProduct = vi.spyOn(productsApi, 'createProduct');
const updateProduct = vi.spyOn(productsApi, 'updateProduct');
const uploadImages = vi.spyOn(imagesApi, 'uploadImages');

const categories: Category[] = [{ id: 'c1', name: 'Стели', icon: '', isVisible: true, isSystem: false, productCount: 0 }];
const materials: Material[] = [{ id: 'm1', name: 'Габро', description: '', imageUrl: '', iconUrl: '' }];

const renderForm = async (edited: Product | null) => {
  const onClose = vi.fn();
  const user = await renderPage(<ProductForm product={edited} categories={categories} materials={materials} onClose={onClose} />);
  return { user, onClose, save: () => user.click(screen.getByRole('button', { name: '✓ Зберегти' })) };
};

it('creates a product with specifications split into lines', async () => {
  createProduct.mockResolvedValue(product('new', 0));
  const { user, onClose, save } = await renderForm(null);
  await user.type(screen.getByLabelText('Назва *'), 'Стела');
  await user.selectOptions(screen.getByLabelText('Категорія *'), 'Стели');
  await user.type(screen.getByLabelText('Ціна (₴)'), '1500');
  await user.type(screen.getByLabelText(/Характеристики/), 'Висота: 1 м{enter}{enter} Вага: 90 кг ');
  await user.click(screen.getByLabelText('Габро'));
  await save();

  await waitFor(() => expect(onClose).toHaveBeenCalled());
  expect(createProduct.mock.calls[0][0]).toMatchObject({
    name: 'Стела', categoryId: 'c1', price: 1500, materialIds: ['m1'], specifications: ['Висота: 1 м', 'Вага: 90 кг'],
  });
  expect(uploadImages).not.toHaveBeenCalled();
});

it('uploads new photos on save and puts them after the existing ones', async () => {
  updateProduct.mockResolvedValue(product('a', 0));
  uploadImages.mockResolvedValue({ images: [{ url: '/new' }], errors: [] });
  const { user, onClose, save } = await renderForm({ ...product('a', 1000), images: ['/first', '/second'] });
  await user.upload(screen.getByLabelText(/Додати фото/), new File(['x'], 'photo.png', { type: 'image/png' }));
  await user.click(screen.getAllByRole('button', { name: 'Прибрати фото' })[0]);
  expect(uploadImages).not.toHaveBeenCalled();
  await save();

  await waitFor(() => expect(onClose).toHaveBeenCalled());
  expect(updateProduct.mock.calls[0][1].images).toEqual(['/second', '/new']);
});

it('stays open with the entered data when saving fails', async () => {
  updateProduct.mockRejectedValue(apiError({ errors: { name: ['Не більше 200 символів'] } }));
  const { user, onClose, save } = await renderForm(product('a', 1000));
  await user.type(screen.getByLabelText('Назва *'), ' нова');
  await save();

  expect(await screen.findByText('Не більше 200 символів')).toBeTruthy();
  expect(screen.getByLabelText<HTMLInputElement>('Назва *').value).toBe('Стела a нова');
  expect(onClose).not.toHaveBeenCalled();
});
