import type { Category, Product } from '@/types/models';

export const ALL_CATEGORIES = 'all';

export type SortKey = 'default' | 'priceAsc' | 'priceDesc' | 'name';

export const SORT_LABELS: Record<SortKey, string> = {
  default: 'За замовчуванням',
  priceAsc: 'Спочатку дешевші',
  priceDesc: 'Спочатку дорожчі',
  name: 'За назвою',
};

const COMPARERS: Record<Exclude<SortKey, 'default'>, (a: Product, b: Product) => number> = {
  priceAsc: (a, b) => a.price - b.price,
  priceDesc: (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name, 'uk'),
};

interface Filter {
  /** Products of other categories are never shown. */
  visibleCategories: Category[];
  categoryId: string;
  search: string;
  sortBy: SortKey;
}

export const filterProducts = (products: Product[], { visibleCategories, categoryId, search, sortBy }: Filter) => {
  const visibleIds = new Set(visibleCategories.map(c => c.id));
  const query = search.trim().toLowerCase();

  const result = products.filter(p =>
    visibleIds.has(p.categoryId)
    && (categoryId === ALL_CATEGORIES || p.categoryId === categoryId)
    && p.name.toLowerCase().includes(query));

  return sortBy === 'default' ? result : result.sort(COMPARERS[sortBy]);
};
