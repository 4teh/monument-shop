import { useState, type ChangeEvent } from 'react';
import { Button } from '@/components/shared/Button';
import { ImageIcon } from '@/components/shared/icons';
import { getImageUrl } from '@/utils/imageUrl';
import { CropDialog } from './CropDialog';
import { FilePreview } from './FilePreview';

interface MaterialImageFieldProps {
  url: string;
  file: File | null;
  onFileChange: (file: File) => void;
  onRemove: () => void;
}

const boxClass = 'relative group block w-full aspect-square rounded-lg border overflow-hidden';
const imageClass = 'w-full h-full object-cover';

export const MaterialImageField = ({ url, file, onFileChange, onRemove }: MaterialImageFieldProps) => {
  const [source, setSource] = useState<{ src: string; name: string } | null>(null);

  const handleSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) setSource({ src: URL.createObjectURL(selected), name: selected.name });
    e.target.value = '';
  };

  const closeDialog = () => {
    if (source) URL.revokeObjectURL(source.src);
    setSource(null);
  };

  return (
    <div>
      <p className="text-sm font-medium text-slate-700 mb-1">Фото каменю</p>
      {file || url ? (
        <div className={`${boxClass} border-slate-200`}>
          {file ? <FilePreview file={file} className={imageClass} /> : <img src={getImageUrl(url)} alt="" className={imageClass} />}
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center justify-center">
            <Button variant="danger" size="sm" onClick={onRemove}>Видалити</Button>
          </div>
        </div>
      ) : (
        <label className={`${boxClass} border-dashed border-slate-300 bg-slate-50 hover:border-gold focus-within:border-gold text-slate-500 hover:text-slate-800 cursor-pointer transition-colors`}>
          <span className="absolute inset-0 flex flex-col items-center justify-center text-sm font-semibold">
            <ImageIcon className="mb-1 h-8 w-8" /> Додати фото
          </span>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleSelect} className="sr-only" />
        </label>
      )}

      {source && (
        <CropDialog
          src={source.src}
          fileName={source.name}
          onCancel={closeDialog}
          onSave={cropped => { onFileChange(cropped); closeDialog(); }}
        />
      )}
    </div>
  );
};
