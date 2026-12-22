import { describe, expect, it } from 'vitest';
import type { Category, Product } from '@/types/models';
import { ALL_CATEGORIES, filterProducts } from './filterProducts';

const category = (id: string): Category => ({ id, name: id, icon: '', isVisible: true });
const product = (name: string, categoryId: string, price: number): Product => ({
  id: name, name, categoryId, price, materialIds: [], description: '', fullDescription: '', images: [],
});

const products = [product('Ваза', 'decor', 300), product('Стела', 'steles', 100), product('Арка', 'hidden', 200)];
const filter = { visibleCategories: [category('decor'), category('steles')], categoryId: ALL_CATEGORIES, search: '', sortBy: 'default' as const };
const names = (overrides: Partial<Parameters<typeof filterProducts>[1]>) =>
  filterProducts(products, { ...filter, ...overrides }).map(p => p.name);

describe('filterProducts', () => {
  it('hides products of hidden categories', () => {
    expect(names({})).toEqual(['Ваза', 'Стела']);
    expect(names({ categoryId: 'hidden' })).toEqual([]);
  });

  it('filters by category and by name ignoring case', () => {
    expect(names({ categoryId: 'steles' })).toEqual(['Стела']);
    expect(names({ search: ' ВАЗ ' })).toEqual(['Ваза']);
  });

  it('sorts without changing the source list', () => {
    expect(names({ sortBy: 'priceAsc' })).toEqual(['Стела', 'Ваза']);
    expect(names({ sortBy: 'priceDesc' })).toEqual(['Ваза', 'Стела']);
    expect(products[0].name).toBe('Ваза');
  });
});
