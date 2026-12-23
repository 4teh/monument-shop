import { useState } from 'react';
import { Badge } from '@/components/shared/Badge';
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
      <AdminHeader title="Категорії">
        <Button onClick={() => setEdited('new')}>Додати категорію</Button>
      </AdminHeader>

      {editable.length === 0 ? (
        <EmptyState title="Категорій поки немає" />
      ) : (
        <Table>
          <TableHeader>
            <TableHead>Назва</TableHead>
            <TableHead>Видимість</TableHead>
            <TableHead>Товари</TableHead>
            <TableHead className="text-right">Дії</TableHead>
          </TableHeader>
          <TableBody>
            {editable.map(category => (
              <TableRow key={category.id}>
                <TableCell className="font-medium text-slate-900">{category.name}</TableCell>
                <TableCell><Badge variant={category.isVisible ? 'green' : 'gray'}>{category.isVisible ? 'Видима' : 'Прихована'}</Badge></TableCell>
                <TableCell className="text-slate-600">{category.productCount}</TableCell>
                <TableCell>
                  <RowActions onEdit={() => setEdited(category)} onDelete={() => remove(category.id)} confirmText={`Видалити категорію «${category.name}»? Її товари залишаться без категорії.`}>
                    <Button variant="secondary" size="sm" disabled={isToggling} onClick={() => toggleVisibility(category)}>
                      {category.isVisible ? 'Приховати' : 'Показати'}
                    </Button>
                  </RowActions>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
};
