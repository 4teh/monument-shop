import { useState } from 'react';
import toast from 'react-hot-toast';
import { Input } from '@/components/shared/Input';
import { uploadImages } from '@/services/api/images.api';
import { createProduct, updateProduct } from '@/services/api/products.api';
import type { Category, Material, Product, ProductInput } from '@/types/models';
import { getFieldErrors } from '@/utils/apiError';
import { splitLines } from '@/utils/format';
import { useAdminMutation } from '../hooks/useAdminMutation';
import { FormCard } from './FormCard';
import { ProductImagesField } from './ProductImagesField';

const EMPTY_PRODUCT: ProductInput = {
  name: '', categoryId: '', materialIds: [], price: 0, description: '', fullDescription: '', images: [],
};

interface ProductFormProps {
  /** Null creates a new product. */
  product: Product | null;
  categories: Category[];
  materials: Material[];
  onClose: () => void;
}

export const ProductForm = ({ product, categories, materials, onClose }: ProductFormProps) => {
  const [form, setForm] = useState<ProductInput>(product ?? EMPTY_PRODUCT);
  const [specifications, setSpecifications] = useState(product?.specifications?.join('\n') ?? '');
  const [files, setFiles] = useState<File[]>([]);

  const change = (patch: Partial<ProductInput>) => setForm(prev => ({ ...prev, ...patch }));

  const { mutate: save, error, isPending } = useAdminMutation(async () => {
    const input = { ...form, specifications: splitLines(specifications) };

    if (files.length > 0) {
      const { images, errors } = await uploadImages(files, 'products');
      errors.forEach(error => toast.error(error));
      input.images = [...form.images, ...images.map(image => image.url)];
    }

    return product ? updateProduct(product.id, input) : createProduct(input);
  }, { invalidates: ['products', 'categories'], errorMessage: 'Не вдалося зберегти товар', onSuccess: onClose });

  const fieldErrors = getFieldErrors(error);

  const toggleMaterial = (id: string) => change({
    materialIds: form.materialIds.includes(id) ? form.materialIds.filter(m => m !== id) : [...form.materialIds, id],
  });

  return (
    <FormCard title={product ? '✏️ Редагування товару' : '➕ Новий товар'} isSaving={isPending} onSubmit={save} onCancel={onClose}>
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="space-y-5">
          <Input label="Назва *" required maxLength={200} error={fieldErrors.name} value={form.name} onChange={e => change({ name: e.target.value })} />
          <div className="grid sm:grid-cols-2 gap-4">
            <Input as="select" label="Категорія *" required value={form.categoryId} onChange={e => change({ categoryId: e.target.value })}>
              <option value="" disabled>Оберіть...</option>
              {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </Input>
            <Input type="number" label="Ціна (₴)" min="0" step="any" error={fieldErrors.price} value={form.price || ''} onChange={e => change({ price: Number(e.target.value) })} />
          </div>
          <Input as="textarea" label="Короткий опис" maxLength={1000} className="h-24 resize-y" value={form.description} onChange={e => change({ description: e.target.value })} />
          <Input as="textarea" label="Повний опис" maxLength={10000} className="h-40 resize-y" value={form.fullDescription} onChange={e => change({ fullDescription: e.target.value })} />
          <Input as="textarea" label="Характеристики (кожна з нового рядка)" className="h-28 resize-y" placeholder="Розміри: 100×50×8 см" value={specifications} onChange={e => setSpecifications(e.target.value)} />

          <fieldset className="bg-gray-50 p-5 rounded-xl border border-gray-200">
            <legend className="text-sm font-bold text-gray-900 px-1">🪨 Матеріали</legend>
            <div className="grid sm:grid-cols-2 gap-3">
              {materials.map(({ id, name }) => (
                <label key={id} className="flex items-center gap-2 cursor-pointer text-sm text-gray-800 font-bold">
                  <input type="checkbox" className="w-4 h-4 accent-teal-600" checked={form.materialIds.includes(id)} onChange={() => toggleMaterial(id)} />
                  {name}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <ProductImagesField urls={form.images} onUrlsChange={images => change({ images })} files={files} onFilesChange={setFiles} />
      </div>
    </FormCard>
  );
};
