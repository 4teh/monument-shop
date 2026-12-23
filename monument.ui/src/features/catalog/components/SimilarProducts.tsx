import { useCatalog } from '@/services/queries';
import type { Product } from '@/types/models';
import { ProductCard } from './ProductCard';

const COUNT = 4;

/** Other products of the same category. */
export const SimilarProducts = ({ product }: { product: Product }) => {
  // One more, because the product itself can be among them.
  const { data } = useCatalog({ categoryId: product.categoryId, pageSize: COUNT + 1 });
  const similar = data?.pages[0].items.filter(({ id, categoryId }) => id !== product.id && categoryId === product.categoryId).slice(0, COUNT) ?? [];
  if (similar.length === 0) return null;

  return (
    <section className="mt-16 border-t border-slate-200 pt-10">
      <h2 className="mb-8 font-serif text-2xl font-bold text-slate-900 sm:text-3xl">Схожі вироби</h2>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {similar.map(item => <ProductCard key={item.id} product={item} />)}
      </div>
    </section>
  );
};
