import React, { useState, useRef, useEffect, useCallback } from 'react';
import ReactCrop, { type Crop, type PixelCrop, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { Button } from '@/components/shared/Button';
import { API_CONFIG } from '@/config';
import { getCroppedImg } from '@/features/admin/utils/cropImage';

interface SingleImageUploadProps {
  imageUrl: string;
  file: File | null;
  onChangeFile: (file: File | null) => void;
  onClearUrl: () => void;
  label?: string;
  height?: string;
}

// Допоміжна функція для центрування кадру обрізання з заданим співвідношенням сторін
function centerAspectCrop(mediaWidth: number, mediaHeight: number, aspect: number) {
  const maxWidth = Math.min(mediaWidth, mediaHeight * aspect);
  const widthPercent = (maxWidth / mediaWidth) * 100;

  return centerCrop(
    makeAspectCrop(
      {
        unit: '%',
        width: widthPercent,
      },
      aspect,
      mediaWidth,
      mediaHeight
    ),
    mediaWidth,
    mediaHeight
  );
}

export const SingleImageUpload: React.FC<SingleImageUploadProps> = ({
  imageUrl,
  file,
  onChangeFile,
  onClearUrl,
  label = 'Завантажити фото',
  height = 'h-32'
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  // Стан для модалки обрізання
  const [cropSrc, setCropSrc] = useState('');
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const imgRef = useRef<HTMLImageElement>(null);
  const aspect = 1; // Квадратне обрізання

  // Створюємо локальний URL для попереднього перегляду, коли зовнішній file змінюється
  useEffect(() => {
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- object URL треба звільняти в cleanup
      setLocalPreview(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    } else {
      setLocalPreview(null);
    }
  }, [file]);

  // Обробник вибору файлу – показує модалку обрізання
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      setOriginalFile(selectedFile);

      const reader = new FileReader();
      reader.addEventListener('load', () => {
        setCropSrc(reader.result?.toString() || '');
      });
      reader.readAsDataURL(selectedFile);

      // Очищаємо value інпута, щоб можна було завантажити той самий файл повторно
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Після завантаження зображення встановлюємо початковий кадр обрізання по центру
  const onImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    if (aspect) {
      const { width, height } = e.currentTarget;
      setCrop(centerAspectCrop(width, height, aspect));
    }
  }, [aspect]);

  // Збереження обрізаного зображення – викликає onChangeFile з новим File
  const handleCropSave = async () => {
    if (imgRef.current && completedCrop && originalFile) {
      const croppedBlob = await getCroppedImg(imgRef.current, completedCrop);
      if (croppedBlob) {
        const croppedFile = new File([croppedBlob], originalFile.name, { type: 'image/jpeg' });
        onChangeFile(croppedFile);
        handleCropCancel();
      }
    }
  };

  // Закриття модалки обрізання без збереження
  const handleCropCancel = () => {
    setCropSrc('');
    setOriginalFile(null);
    setCrop(undefined);
    setCompletedCrop(undefined);
  };

  // Видалення поточного зображення (або файлу, або URL)
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (file) {
      onChangeFile(null);
    } else if (imageUrl) {
      onClearUrl();
    }
  };

  const hasImage = !!localPreview || !!imageUrl;
  const displayUrl = localPreview || (imageUrl.startsWith('http') ? imageUrl : `${API_CONFIG.BASE_URL}${imageUrl}`);

  return (
    <div className="space-y-2">
      {label && <label className="block text-sm font-bold text-gray-700">{label}</label>}

      {hasImage ? (
        // Блок попереднього перегляду існуючого зображення
        <div className={`relative group rounded-xl overflow-hidden border-2 border-gray-200 shadow-sm ${height}`}>
          <img src={displayUrl} alt="Preview" className="w-full h-full object-cover" />
          {localPreview && (
            <div className="absolute top-2 left-2 bg-amber-400 text-amber-900 text-[9px] font-black px-2 py-1 rounded shadow-md uppercase z-10">
              Нове (не збережено)
            </div>
          )}
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 backdrop-blur-sm">
            <Button type="button" variant="danger" size="sm" onClick={handleDelete} className="shadow-lg">
              ✕ Видалити
            </Button>
          </div>
        </div>
      ) : (
        // Область для завантаження нового файлу
        <div
          className={`relative rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center transition-colors hover:border-teal-400 cursor-pointer ${height}`}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="flex flex-col items-center justify-center w-full h-full text-gray-500 hover:text-teal-600 transition">
            <span className="text-3xl mb-1">🖼️</span>
            <span className="text-sm font-semibold">Додати фото</span>
          </div>
        </div>
      )}

      {/* Прихований інпут для вибору файлу */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/jpeg, image/png, image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Модальне вікно обрізання */}
      {cropSrc && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl max-w-xl w-full p-6 space-y-4">
            <h3 className="text-xl font-bold text-gray-900 border-b pb-2">
              Обрізати зображення
            </h3>
            <div className="flex justify-center bg-gray-50 rounded-lg p-2 border border-gray-200">
              <ReactCrop
                crop={crop}
                onChange={(c) => setCrop(c)}
                onComplete={(c) => setCompletedCrop(c)}
                aspect={aspect}
                className="max-h-[50vh]"
              >
                <img
                  ref={imgRef}
                  alt="Crop"
                  src={cropSrc}
                  onLoad={onImageLoad}
                  className="max-w-full h-auto"
                />
              </ReactCrop>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="cancel" onClick={handleCropCancel}>
                Скасувати
              </Button>
              <Button
                variant="success"
                onClick={handleCropSave}
                disabled={!completedCrop || completedCrop.width === 0}
              >
                Зберегти
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};