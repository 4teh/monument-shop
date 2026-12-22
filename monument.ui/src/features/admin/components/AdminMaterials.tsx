import { useState } from 'react';
import { Button } from '@/components/shared/Button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/shared/Table';
import { deleteMaterial } from '@/services/api/materials.api';
import { useMaterials } from '@/services/queries';
import type { Material } from '@/types/models';
import { useAdminMutation } from '../hooks/useAdminMutation';
import { AdminHeader } from './AdminHeader';
import { EmptyState } from './EmptyState';
import { MaterialForm } from './MaterialForm';
import { QueryStatus } from './QueryStatus';
import { RowActions } from './RowActions';
import { Thumbnail } from './Thumbnail';

export const AdminMaterials = () => {
  const materials = useMaterials();
  const [edited, setEdited] = useState<Material | 'new' | null>(null);
  const { mutate: remove } = useAdminMutation(deleteMaterial, {
    invalidates: ['materials', 'products'],
    errorMessage: 'Не вдалося видалити матеріал',
  });

  if (!materials.data) return <QueryStatus queries={[materials]} />;
  if (edited) return <MaterialForm material={edited === 'new' ? null : edited} onClose={() => setEdited(null)} />;

  return (
    <div className="space-y-6">
      <AdminHeader title="База матеріалів" description="Керування видами каменю для створення товарів">
        <Button onClick={() => setEdited('new')}>+ Додати матеріал</Button>
      </AdminHeader>

      {materials.data.length === 0 ? (
        <EmptyState icon="🪨" title="База матеріалів порожня" />
      ) : (
        <Table>
          <TableHeader>
            <TableHead className="text-center">Фото</TableHead>
            <TableHead>Назва</TableHead>
            <TableHead className="hidden md:table-cell">Опис</TableHead>
            <TableHead className="text-center">Дії</TableHead>
          </TableHeader>
          <TableBody>
            {materials.data.map(material => (
              <TableRow key={material.id}>
                <TableCell><Thumbnail url={material.imageUrl} /></TableCell>
                <TableCell className="font-bold text-gray-900 text-base">{material.name}</TableCell>
                <TableCell className="hidden md:table-cell">
                  <p className="text-gray-600 text-xs line-clamp-2 max-w-md">{material.description}</p>
                </TableCell>
                <TableCell>
                  <RowActions onEdit={() => setEdited(material)} onDelete={() => remove(material.id)} confirmText={`Видалити матеріал «${material.name}»?`} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
};
