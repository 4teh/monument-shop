import { useState } from 'react';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/shared/Table';
import { deleteProduct } from '@/services/api/products.api';
import { useCategories, useMaterials, useProducts } from '@/services/queries';
import type { Product } from '@/types/models';
import { formatPrice } from '@/utils/format';
import { useDebounced } from '@/utils/useDebounced';
import { useAdminMutation } from '../hooks/useAdminMutation';
import { AdminHeader } from './AdminHeader';
import { EmptyState } from './EmptyState';
import { Pagination } from './Pagination';
import { ProductForm } from './ProductForm';
import { QueryStatus } from './QueryStatus';
import { RowActions } from './RowActions';
import { SearchField } from './SearchField';
import { Thumbnail } from './Thumbnail';

export const AdminProducts = () => {
  const [filter, setFilter] = useState({ search: '', page: 1 });
  const search = useDebounced(filter.search.trim());
  const products = useProducts({ ...filter, search: search || undefined });
  const categories = useCategories();
  const materials = useMaterials();
  const [edited, setEdited] = useState<Product | 'new' | null>(null);
  const { mutate: remove } = useAdminMutation(deleteProduct, {
    invalidates: ['products', 'categories'],
    errorMessage: 'Не вдалося видалити товар',
  });

  if (!products.data || !categories.data || !materials.data) {
    return <QueryStatus queries={[products, categories, materials]} />;
  }

  if (edited) {
    return (
      <ProductForm
        product={edited === 'new' ? null : edited}
        categories={categories.data}
        materials={materials.data}
        onClose={() => setEdited(null)}
      />
    );
  }

  const categoryNames = new Map(categories.data.map(c => [c.id, c.name]));
  const materialNames = new Map(materials.data.map(m => [m.id, m.name]));

  return (
    <div className="space-y-6">
      <AdminHeader title="Товари" description="Керування асортиментом пам'ятників">
        <Button onClick={() => setEdited('new')}>+ Додати товар</Button>
      </AdminHeader>

      <SearchField label="Назва товару" value={filter.search} onChange={search => setFilter({ search, page: 1 })} />

      {products.data.totalItems === 0 ? (
        <EmptyState icon="📦" title="Товарів не знайдено" />
      ) : (
        <Table>
          <TableHeader>
            <TableHead className="text-center">Фото</TableHead>
            <TableHead>Назва</TableHead>
            <TableHead>Категорія</TableHead>
            <TableHead>Матеріали</TableHead>
            <TableHead>Ціна</TableHead>
            <TableHead className="text-center">Дії</TableHead>
          </TableHeader>
          <TableBody>
            {products.data.items.map(product => (
              <TableRow key={product.id}>
                <TableCell><Thumbnail url={product.images[0]} /></TableCell>
                <TableCell className="font-bold text-gray-900 text-base">{product.name}</TableCell>
                <TableCell><Badge>{categoryNames.get(product.categoryId)}</Badge></TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1 max-w-[200px]">
                    {product.materialIds.map(id => <Badge key={id} variant="teal">{materialNames.get(id)}</Badge>)}
                  </div>
                </TableCell>
                <TableCell className="font-black text-teal-700 whitespace-nowrap text-base">{formatPrice(product.price)}</TableCell>
                <TableCell>
                  <RowActions onEdit={() => setEdited(product)} onDelete={() => remove(product.id)} confirmText={`Видалити товар «${product.name}»?`} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <Pagination page={filter.page} totalPages={products.data.totalPages} onChange={page => setFilter({ ...filter, page })} />
    </div>
  );
};
