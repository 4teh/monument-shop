import { useState } from 'react';
import { Button } from '@/components/shared/Button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/shared/Table';
import { deleteCategory, updateCategory } from '@/services/api/categories.api';
import { useCategories } from '@/services/queries';
import type { Category } from '@/types/models';
import { useAdminMutation } from '../hooks/useAdminMutation';
import { AdminHeader } from './AdminHeader';
import { CategoryForm } from './CategoryForm';
import { EmptyState } from './EmptyState';
import { QueryStatus } from './QueryStatus';
import { RowActions } from './RowActions';

export const AdminCategories = () => {
  const categories = useCategories();
  const [edited, setEdited] = useState<Category | 'new' | null>(null);

  const { mutate: toggleVisibility, isPending: isToggling } = useAdminMutation(
    (category: Category) => updateCategory(category.id, { ...category, isVisible: !category.isVisible }),
    { invalidates: ['categories', 'products'], errorMessage: 'Не вдалося змінити видимість' },
  );
  const { mutate: remove } = useAdminMutation(deleteCategory, {
    invalidates: ['categories', 'products'],
    errorMessage: 'Не вдалося видалити категорію',
  });

  if (!categories.data) return <QueryStatus queries={[categories]} />;
  if (edited) return <CategoryForm category={edited === 'new' ? null : edited} onClose={() => setEdited(null)} />;

  const editable = categories.data.filter(c => !c.isSystem);

  return (
    <div className="space-y-6">
      <AdminHeader title="Категорії пам'ятників" description="Керування розділами каталогу">
        <Button onClick={() => setEdited('new')}>+ Додати категорію</Button>
      </AdminHeader>

      {editable.length === 0 ? (
        <EmptyState icon="📁" title="Категорій поки немає" />
      ) : (
        <Table>
          <TableHeader>
            <TableHead>Назва</TableHead>
            <TableHead className="text-center">Видимість</TableHead>
            <TableHead>Товари</TableHead>
            <TableHead className="text-center">Дії</TableHead>
          </TableHeader>
          <TableBody>
            {editable.map(category => (
              <TableRow key={category.id} className={category.isVisible ? '' : 'opacity-60'}>
                <TableCell className={`font-bold text-base ${category.isVisible ? 'text-gray-900' : 'line-through text-gray-500'}`}>{category.name}</TableCell>
                <TableCell className="text-center">
                  <button
                    onClick={() => toggleVisibility(category)}
                    disabled={isToggling}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition shadow-sm ${category.isVisible ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'}`}
                  >
                    {category.isVisible ? '👀 Видима' : '🙈 Прихована'}
                  </button>
                </TableCell>
                <TableCell className="font-bold text-gray-700">{category.productCount}</TableCell>
                <TableCell>
                  <RowActions onEdit={() => setEdited(category)} onDelete={() => remove(category.id)} confirmText={`Видалити категорію «${category.name}»? Її товари залишаться без категорії.`} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
};
