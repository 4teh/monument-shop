import { useState } from 'react';
import { PageHero } from '@/components/shared/PageHero';
import { PageMessage } from '@/components/shared/PageMessage';
import { Spinner } from '@/components/shared/Spinner';
import { CatalogFilters } from '@/features/catalog/components/CatalogFilters';
import { ProductCard } from '@/features/catalog/components/ProductCard';
import { ALL_CATEGORIES, filterProducts, SORT_LABELS, type SortKey } from '@/features/catalog/filterProducts';
import { useCategories, useProducts } from '@/services/queries';
import { useSessionState } from '@/utils/useSessionState';

const Catalog = () => {
  const { data: products, isPending: areProductsPending } = useProducts();
  const { data: categories, isPending: areCategoriesPending } = useCategories();
  const [savedCategoryId, setCategoryId] = useSessionState('catalogCategory', ALL_CATEGORIES);
  const [search, setSearch] = useSessionState('catalogSearch', '');
  const [sortBy, setSortBy] = useState<SortKey>('default');

  if (areProductsPending || areCategoriesPending) return <Spinner text="Завантажуємо каталог пам'ятників..." />;
  if (!products || !categories) {
    return <PageMessage title="Каталог тимчасово недоступний" text="Перевірте з'єднання та оновіть сторінку." />;
  }

  const visibleCategories = categories.filter(c => c.isVisible && !c.isSystem);
  // The saved category could have been hidden or deleted since.
  const categoryId = visibleCategories.some(c => c.id === savedCategoryId) ? savedCategoryId : ALL_CATEGORIES;
  const found = filterProducts(products, { visibleCategories, categoryId, search, sortBy });

  return (
    <section className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 pt-6 pb-12 lg:pt-8 lg:pb-20 animate-fade-in">
      <CatalogFilters
        categories={visibleCategories}
        categoryId={categoryId}
        onCategoryChange={setCategoryId}
        search={search}
        onSearchChange={setSearch}
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
        <span>Знайдено: {found.length}</span>
        <label className="flex items-center gap-2">
          Сортування
          <select value={sortBy} onChange={e => setSortBy(e.target.value as SortKey)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-medium text-slate-800 focus:outline-none focus:border-gold">
            {Object.entries(SORT_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
      </div>

      {found.length === 0 ? (
        <div className="max-w-2xl mx-auto text-center p-16 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <h2 className="text-2xl font-serif font-bold text-slate-900 mb-2">Товарів не знайдено</h2>
          <p className="text-slate-500 text-sm">Спробуйте змінити категорію або параметри пошуку.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 lg:gap-10">
          {found.map(product => <ProductCard key={product.id} product={product} />)}
        </div>
      )}
    </section>
  );
};

export const Home = () => (
  <>
    <PageHero title="Каталог пам'ятників">Оберіть гідний монумент з натурального граніту та мармуру.</PageHero>
    <Catalog />
  </>
);
