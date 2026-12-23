import { Button } from '@/components/shared/Button';
import { PageHero } from '@/components/shared/PageHero';
import { PageMessage } from '@/components/shared/PageMessage';
import { Spinner } from '@/components/shared/Spinner';
import { SORT_LABELS, useCatalogFilter } from '@/features/catalog/catalogFilter';
import { CatalogFilters } from '@/features/catalog/components/CatalogFilters';
import { ProductCard } from '@/features/catalog/components/ProductCard';
import { useCatalog, useCategories } from '@/services/queries';

const PAGE_SIZE = 24;

const Catalog = () => {
  const { categoryId, search, searchText, sort, setFilter, setSearch } = useCatalogFilter();
  const { data: categories, isPending: areCategoriesPending } = useCategories();
  const visibleCategories = categories?.filter(c => c.isVisible && !c.isSystem) ?? [];
  // The category in the link could have been hidden or deleted since.
  const category = visibleCategories.find(c => c.id === categoryId);
  const catalog = useCatalog({ categoryId: category?.id, search: search || undefined, sort, pageSize: PAGE_SIZE });

  if (catalog.isPending || areCategoriesPending) return <Spinner text="Завантажуємо каталог пам'ятників..." />;
  if (!catalog.data || !categories) {
    return <PageMessage title="Каталог тимчасово недоступний" text="Перевірте з'єднання та оновіть сторінку." />;
  }

  const products = catalog.data.pages.flatMap(page => page.items);

  return (
    <section className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 pt-6 pb-12 lg:pt-8 lg:pb-20 animate-fade-in">
      <CatalogFilters
        categories={visibleCategories}
        categoryId={category?.id ?? ''}
        onCategoryChange={id => setFilter('category', id)}
        search={searchText}
        onSearchChange={setSearch}
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
        <span>Знайдено: {catalog.data.pages[0].totalItems}</span>
        <label className="flex items-center gap-2">
          Сортування
          <select value={sort} onChange={e => setFilter('sort', e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-medium text-slate-800 focus:outline-none focus:border-gold">
            {Object.entries(SORT_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
      </div>

      {products.length === 0 ? (
        <div className="max-w-2xl mx-auto text-center p-16 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <h2 className="text-2xl font-serif font-bold text-slate-900 mb-2">Товарів не знайдено</h2>
          <p className="text-slate-500 text-sm">Спробуйте змінити категорію або параметри пошуку.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 lg:gap-10">
          {products.map(product => <ProductCard key={product.id} product={product} />)}
        </div>
      )}

      {catalog.hasNextPage && (
        <div className="mt-12 text-center">
          <Button variant="gold" onClick={() => catalog.fetchNextPage()} disabled={catalog.isFetchingNextPage}>
            {catalog.isFetchingNextPage ? 'Завантажуємо...' : 'Показати ще'}
          </Button>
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
