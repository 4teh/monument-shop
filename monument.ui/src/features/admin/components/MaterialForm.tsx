import { useState } from 'react';
import { Input } from '@/components/shared/Input';
import { uploadImages } from '@/services/api/images.api';
import { createMaterial, updateMaterial } from '@/services/api/materials.api';
import type { Material, MaterialInput } from '@/types/models';
import { getFieldErrors } from '@/utils/apiError';
import { useAdminMutation } from '../hooks/useAdminMutation';
import { FormCard } from './FormCard';
import { MaterialImageField } from './MaterialImageField';

const EMPTY_MATERIAL: MaterialInput = { name: '', description: '', imageUrl: '', iconUrl: '' };

interface MaterialFormProps {
  /** Null creates a new material. */
  material: Material | null;
  onClose: () => void;
}

export const MaterialForm = ({ material, onClose }: MaterialFormProps) => {
  const [form, setForm] = useState<MaterialInput>(material ?? EMPTY_MATERIAL);
  const [file, setFile] = useState<File | null>(null);

  const { mutate: save, error, isPending } = useAdminMutation(async () => {
    const input = { ...form };

    if (file) {
      const { images, errors } = await uploadImages([file], 'materials');
      if (images.length === 0) throw new Error(errors.join());
      input.imageUrl = images[0].url;
    }

    return material ? updateMaterial(material.id, input) : createMaterial(input);
  }, { invalidates: ['materials'], errorMessage: 'Не вдалося зберегти матеріал', onSuccess: onClose });

  const fieldErrors = getFieldErrors(error);

  return (
    <FormCard title={material ? '✏️ Редагування матеріалу' : '➕ Новий матеріал'} isSaving={isPending} onSubmit={save} onCancel={onClose}>
      <div className="grid md:grid-cols-3 gap-6">
        <MaterialImageField
          url={form.imageUrl}
          file={file}
          onFileChange={setFile}
          onRemove={() => { setFile(null); setForm({ ...form, imageUrl: '' }); }}
        />
        <div className="md:col-span-2 space-y-4">
          <Input label="Назва каменю *" required maxLength={100} error={fieldErrors.name} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Напр. Габро" />
          <Input as="textarea" label="Опис матеріалу" maxLength={2000} className="h-32 resize-y" error={fieldErrors.description} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        </div>
      </div>
    </FormCard>
  );
};
