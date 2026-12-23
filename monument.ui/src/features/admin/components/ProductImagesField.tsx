import { useState, type DragEvent, type ReactNode } from 'react';
import toast from 'react-hot-toast';
import { CloseIcon, ImageIcon } from '@/components/shared/icons';
import { getImageUrl } from '@/utils/imageUrl';
import { FilePreview } from './FilePreview';

const MAX_IMAGES = 10;
const MAX_SIZE = 10 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const imageClass = 'w-full h-32 object-cover';

const remove = <T,>(items: T[], index: number) => items.filter((_, i) => i !== index);
const moveToFront = <T,>(items: T[], index: number) => [items[index], ...remove(items, index)];

const isAllowed = (file: File) => {
  if (!IMAGE_TYPES.includes(file.type)) {
    toast.error(`${file.name}: підтримуються лише JPEG, PNG, GIF і WebP`);
    return false;
  }
  if (file.size > MAX_SIZE) {
    toast.error(`${file.name}: файл більший за 10 МБ`);
    return false;
  }
  return true;
};

interface TileProps {
  badge?: string;
  onMoveToFront?: () => void;
  onRemove: () => void;
  children: ReactNode;
}

const Tile = ({ badge, onMoveToFront, onRemove, children }: TileProps) => (
  <div className="relative group rounded-lg overflow-hidden border border-slate-200">
    {children}
    {badge && <span className="absolute top-2 left-2 z-10 rounded bg-ink px-2 py-0.5 text-xs text-white">{badge}</span>}
    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center justify-center">
      <button type="button" onClick={onRemove} aria-label="Прибрати фото" className="absolute top-1 right-1 rounded-full bg-white p-1 text-slate-700 hover:text-red-700"><CloseIcon className="h-4 w-4" /></button>
      {onMoveToFront && (
        <button type="button" onClick={onMoveToFront} className="rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-slate-800">Зробити головним</button>
      )}
    </div>
  </div>
);

interface ProductImagesFieldProps {
  /** Images that are already on the server. They come before the new files. */
  urls: string[];
  onUrlsChange: (urls: string[]) => void;
  files: File[];
  onFilesChange: (files: File[]) => void;
}

/** Nothing is uploaded or deleted here: the form does it on save, so it can be cancelled. */
export const ProductImagesField = ({ urls, onUrlsChange, files, onFilesChange }: ProductImagesFieldProps) => {
  const [isDragging, setIsDragging] = useState(false);

  const addFiles = (added: FileList) => {
    const allowed = Array.from(added).filter(isAllowed);
    if (urls.length + files.length + allowed.length > MAX_IMAGES) {
      toast.error(`Можна додати не більше ${MAX_IMAGES} фото`);
      return;
    }
    onFilesChange([...files, ...allowed]);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-sm font-medium text-slate-700">Фото</h2>

      <label
        onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`block border border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors focus-within:border-gold ${isDragging ? 'border-gold bg-gold/5' : 'border-slate-300 bg-slate-50 hover:border-slate-400'}`}
      >
        <ImageIcon className="mx-auto mb-2 h-8 w-8 text-slate-400" />
        <span className="block font-medium text-slate-800">Додати фото (до {MAX_IMAGES} шт.)</span>
        <span className="block text-sm text-slate-500 mt-1">Перетягніть або натисніть тут</span>
        <input
          type="file"
          multiple
          accept={IMAGE_TYPES.join()}
          className="sr-only"
          onChange={e => {
            if (e.target.files) addFiles(e.target.files);
            // Otherwise the same file could not be chosen again.
            e.target.value = '';
          }}
        />
      </label>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {urls.map((url, index) => (
          <Tile
            key={url}
            badge={index === 0 ? 'Головна' : undefined}
            onMoveToFront={index > 0 ? () => onUrlsChange(moveToFront(urls, index)) : undefined}
            onRemove={() => onUrlsChange(remove(urls, index))}
          >
            <img src={getImageUrl(url)} alt="" className={imageClass} />
          </Tile>
        ))}
        {files.map((file, index) => (
          <Tile
            key={`${file.name}-${file.lastModified}-${index}`}
            badge={index === 0 && urls.length === 0 ? 'Головна' : 'Нове'}
            onMoveToFront={index > 0 ? () => onFilesChange(moveToFront(files, index)) : undefined}
            onRemove={() => onFilesChange(remove(files, index))}
          >
            <FilePreview file={file} className={imageClass} />
          </Tile>
        ))}
      </div>
    </div>
  );
};
