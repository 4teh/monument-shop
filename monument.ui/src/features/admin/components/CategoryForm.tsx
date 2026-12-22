import { useState } from 'react';
import { Input } from '@/components/shared/Input';
import { createCategory, updateCategory } from '@/services/api/categories.api';
import type { Category } from '@/types/models';
import { getFieldErrors } from '@/utils/apiError';
import { useAdminMutation } from '../hooks/useAdminMutation';
import { FormCard } from './FormCard';

interface CategoryFormProps {
  /** Null creates a new category. */
  category: Category | null;
  onClose: () => void;
}

export const CategoryForm = ({ category, onClose }: CategoryFormProps) => {
  const [name, setName] = useState(category?.name ?? '');
  const { mutate: save, error, isPending } = useAdminMutation(
    () => (category ? updateCategory(category.id, { ...category, name }) : createCategory({ name, icon: '', isVisible: true })),
    { invalidates: ['categories'], errorMessage: 'Не вдалося зберегти категорію', onSuccess: onClose },
  );

  return (
    <FormCard title={category ? '✏️ Редагування категорії' : '➕ Нова категорія'} isSaving={isPending} onSubmit={save} onCancel={onClose}>
      <Input label="Назва категорії *" required maxLength={100} error={getFieldErrors(error).name} value={name} onChange={e => setName(e.target.value)} placeholder="Напр. Гранітні пам'ятники" />
    </FormCard>
  );
};
