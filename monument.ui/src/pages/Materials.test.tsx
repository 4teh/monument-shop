import { screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import * as materialsApi from '@/services/api/materials.api';
import { renderPage } from '@/test/utils';
import { Materials } from './Materials';

it('shows each stone with a link to its products', async () => {
  vi.spyOn(materialsApi, 'getMaterials').mockResolvedValue([
    { id: 'm1', name: 'Габро', description: 'Чорний камінь', imageUrl: '/api/images/1', iconUrl: '' },
    { id: 'm2', name: 'Лабрадорит', description: '', imageUrl: '', iconUrl: '' },
  ]);
  await renderPage(<Materials />);

  expect(screen.getAllByRole('heading', { level: 2 }).map(heading => heading.textContent)).toEqual(['Габро', 'Лабрадорит']);
  expect(screen.getByText('Чорний камінь')).toBeTruthy();
  expect(screen.getByRole('link', { name: /Габро/ }).getAttribute('href')).toBe('/?material=m1');
  expect(screen.getAllByText('Фото очікується')).toHaveLength(1);
});
