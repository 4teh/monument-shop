// src/components/shared/SingleImageUpload.tsx
import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/shared/Button';

const BASE_URL = "https://localhost:5001";

interface SingleImageUploadProps {
  imageUrl: string; // Існуючий URL з бази даних
  file: File | null; // Новий локальний файл, який вибрав користувач
  onChangeFile: (file: File | null) => void; // Колбек при виборі нового файлу
  onClearUrl: () => void; // Колбек при видаленні існуючого URL
  label?: string;
  height?: string;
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

  // Генеруємо тимчасове прев'ю для локального файлу без відправки на сервер
  useEffect(() => {
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setLocalPreview(objectUrl);
      return () => URL.revokeObjectURL(objectUrl); // Очищаємо пам'ять браузера
    } else {
      setLocalPreview(null);
    }
  }, [file]);

  const validateFile = (file: File): boolean => {
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
    const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

    if (!ALLOWED_TYPES.includes(file.type)) {
      alert(`Файл ${file.name} має заборонений формат.`);
      return false;
    }
    if (file.size > MAX_FILE_SIZE) {
      alert(`Файл ${file.name} занадто великий.`);
      return false;
    }
    return true;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (validateFile(selectedFile)) {
      onChangeFile(selectedFile); // Передаємо файл нагору
    }
    
    e.target.value = ''; // Скидаємо input, щоб можна було вибрати той самий файл ще раз
  };

  const handleDelete = () => {
    // Якщо є локальний файл - видаляємо його
    if (file) {
      onChangeFile(null);
    } 
    // Якщо є збережений URL - очищаємо його
    else if (imageUrl) {
      onClearUrl();
    }
  };

  // Визначаємо, що показувати: локальне прев'ю чи існуючий URL з сервера
  const displayImage = localPreview || (imageUrl ? (imageUrl.startsWith('http') ? imageUrl : `${BASE_URL}${imageUrl}`) : null);

  if (displayImage) {
    return (
      <div className={`relative group rounded-xl overflow-hidden border border-gray-200 bg-gray-50 ${height}`}>
        <img src={displayImage} alt="Preview" className="w-full h-full object-cover" />
        
        {/* Показуємо бейдж, якщо це нове фото, яке ще не збережене */}
        {localPreview && (
           <div className="absolute top-2 left-2 bg-yellow-400 text-yellow-900 text-[9px] font-black px-2 py-1 rounded shadow-md uppercase z-10">
             Нове (не збережено)
           </div>
        )}

        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 backdrop-blur-sm">
          <Button type="button" variant="danger" size="sm" onClick={handleDelete} className="shadow-lg">
            ✕ Видалити
          </Button>
          <button 
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-white text-xs font-medium hover:underline"
          >
            Замінити
          </button>
        </div>
        <input type="file" ref={fileInputRef} accept="image/*" onChange={handleFileChange} className="hidden" />
      </div>
    );
  }

  return (
    <div className={`relative rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center transition-colors hover:border-teal-400 cursor-pointer ${height}`} onClick={() => fileInputRef.current?.click()}>
      <div className="flex flex-col items-center justify-center w-full h-full text-gray-500 hover:text-teal-600 transition">
        <span className="text-3xl mb-1">🖼️</span>
        <span className="text-xs font-bold px-2 text-center">{label}</span>
      </div>
      <input type="file" ref={fileInputRef} accept="image/*" onChange={handleFileChange} className="hidden" />
    </div>
  );
};