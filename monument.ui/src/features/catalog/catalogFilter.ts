import { startTransition, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { ProductSort } from '@/types/models';

export const SORT_LABELS: Record<ProductSort, string> = {
  newest: 'Спочатку нові',
  priceAsc: 'Спочатку дешевші',
  priceDesc: 'Спочатку дорожчі',
  name: 'За назвою',
};

const SEARCH_DELAY = 300;

const isSort = (value: string | null): value is ProductSort => value !== null && value in SORT_LABELS;

/** Only digits: the link can be edited by hand. */
const parsePrice = (value: string | null) => (value && /^\d{1,8}$/.test(value) ? Number(value) : undefined);

export type FilterName = 'category' | 'material' | 'minPrice' | 'maxPrice' | 'search' | 'sort';

/** The filter lives in the URL, so it survives going back and can be shared. */
export const useCatalogFilter = () => {
  const [params, setParams] = useSearchParams();
  const sort = params.get('sort');
  const search = params.get('search') ?? '';

  // Text that is still being typed. It goes to the URL, and so to the request, after a pause.
  const [draft, setDraft] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  /** An empty value removes the parameter. */
  const setFilter = (name: FilterName, value: string) => {
    // Not params: they can be outdated by the time the pause is over.
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const resetFilters = () => {
    clearTimeout(timer.current);
    setDraft(null);
    setParams(sort ? { sort } : {}, { replace: true, preventScrollReset: true });
  };

  const setSearch = (text: string) => {
    setDraft(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setFilter('search', text.trim());
      // The router changes the URL in a transition too, so the old text does not flash.
      startTransition(() => setDraft(null));
    }, SEARCH_DELAY);
  };

  return {
    categoryId: params.get('category') ?? undefined,
    materialId: params.get('material') ?? undefined,
    minPrice: parsePrice(params.get('minPrice')),
    maxPrice: parsePrice(params.get('maxPrice')),
    search,
    searchText: draft ?? search,
    sort: isSort(sort) ? sort : 'newest',
    setFilter,
    resetFilters,
    setSearch,
  };
};
