// src/components/admin/ImageManager.tsx
import React, { useState, useEffect } from 'react';
import { imagesAPI } from '@/services/api/images.api'; // 🔥 Додали імпорт API

// Константа для відображення існуючих зображень з сервера
const BASE_URL = "https://localhost:5001";

interface ImageManagerProps {
  images: string[]; // Існуючі URL з бази даних
  localFiles: File[]; // Нові файли, які додали, але ще не зберегли
  onImagesChange: (images: string[]) => void; // Колбек зміни існуючих URL (наприклад, видалення або зміна порядку)
  onLocalFilesChange: (files: File[]) => void; // Колбек зміни масиву нових файлів
}

export const ImageManager: React.FC<ImageManagerProps> = ({
  images,
  localFiles,
  onImagesChange,
  onLocalFilesChange,
}) => {
  const [dragOver, setDragOver] = useState(false);
  const [localPreviews, setLocalPreviews] = useState<string[]>([]);

  // Генеруємо тимчасові прев'ю для локальних файлів
  useEffect(() => {
    const urls = localFiles.map(file => URL.createObjectURL(file));
    setLocalPreviews(urls);
    
    // Очищаємо пам'ять браузера при анмаунті
    return () => urls.forEach(url => URL.revokeObjectURL(url));
  }, [localFiles]);

  const validateFiles = (files: File[]): File[] => {
    const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
    return files.filter(file => {
      if (!file.type.startsWith('image/')) {
        alert(`Файл ${file.name} не є зображенням.`);
        return false;
      }
      if (file.size > MAX_SIZE) {
        alert(`Файл ${file.name} завеликий (макс. 10MB).`);
        return false;
      }
      return true;
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files) {
      const validFiles = validateFiles(Array.from(files));
      
      // Перевірка на загальну кількість (10 штук макс)
      if (images.length + localFiles.length + validFiles.length > 10) {
        alert("Можна завантажити максимум 10 зображень.");
        e.target.value = '';
        return;
      }

      onLocalFilesChange([...localFiles, ...validFiles]);
      e.target.value = ''; // Скидаємо інпут
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    if (e.dataTransfer.files) {
      const validFiles = validateFiles(Array.from(e.dataTransfer.files));
      if (images.length + localFiles.length + validFiles.length > 10) {
        alert("Можна завантажити максимум 10 зображень.");
        return;
      }
      onLocalFilesChange([...localFiles, ...validFiles]);
    }
  };

  // 🔥 ОНОВЛЕНО: Видалення існуючого зображення на бекенді
  const handleDeleteExisting = async (index: number) => {
    if (!window.confirm("Видалити це зображення назавжди з сервера?")) return;

    const urlToDelete = images[index];

    // Оптимістично оновлюємо UI (одразу прибираємо картинку з екрану)
    const newImages = images.filter((_, i) => i !== index);
    onImagesChange(newImages);

    try {
      // Відправляємо запит на бекенд для фізичного видалення
      await imagesAPI.delete(urlToDelete);
    } catch (error) {
      console.error("Помилка при видаленні зображення з сервера:", error);
      // Примітка: навіть якщо запит впаде, ми вже видалили його з масиву `formData.images`
      // Тому після збереження товару це зображення більше не буде прив'язане до нього.
    }
  };

  // Видалення локального файлу (ще не завантаженого)
  const handleDeleteLocal = (index: number) => {
    const newFiles = localFiles.filter((_, i) => i !== index);
    onLocalFilesChange(newFiles);
  };

  // Зробити існуюче зображення головним
  const handleSetPrimaryExisting = (index: number) => {
    if (index === 0 && localFiles.length === 0) return;
    const newImages = [...images];
    const [selectedImage] = newImages.splice(index, 1);
    newImages.unshift(selectedImage);
    onImagesChange(newImages);
  };

  const handleSetPrimaryLocal = (index: number) => {
    const newFiles = [...localFiles];
    const [selectedFile] = newFiles.splice(index, 1);
    newFiles.unshift(selectedFile);
    onLocalFilesChange(newFiles);
  };

  const getImageUrl = (url: string) => url.startsWith('http') ? url : `${BASE_URL}${url}`;

  // Об'єднуємо для зручності рендеру
  const totalItemsCount = images.length + localFiles.length;

  return (
    <div className="space-y-4">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
          📸 Галерея товару
        </h3>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
            dragOver ? 'border-teal-500 bg-teal-50' : 'border-gray-300 bg-gray-50 hover:border-gray-400'
          }`}
          onClick={() => document.getElementById('gallery-upload')?.click()}
        >
          <div className="flex flex-col items-center justify-center">
            <div className="text-4xl mb-2">🖼️</div>
            <p className="font-bold text-gray-800">Додати фото (до 10 шт.)</p>
            <p className="text-sm text-gray-500 mt-1">Перетягніть або натисніть тут</p>
            <input id="gallery-upload" type="file" multiple accept="image/*" onChange={handleFileChange} className="hidden" />
          </div>
        </div>
      </div>

      {totalItemsCount > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          
          {/* 1. РЕНДЕР ІСНУЮЧИХ ЗОБРАЖЕНЬ З СЕРВЕРА */}
          {images.map((url, index) => (
            <div
              key={`existing-${index}`}
              className={`relative group rounded-xl overflow-hidden border-2 transition-all ${
                index === 0 && localFiles.length === 0 ? 'border-teal-500 shadow-md' : 'border-gray-200'
              }`}
            >
              <img src={getImageUrl(url)} alt="" className="w-full h-32 object-cover" />
              
              {index === 0 && localFiles.length === 0 && (
                <div className="absolute top-2 left-2 bg-teal-500 text-white text-[10px] font-black px-2 py-1 rounded shadow-sm uppercase z-10">
                  Головна
                </div>
              )}

              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                {/* 🔥 Оновлена кнопка видалення */}
                <button type="button" onClick={() => handleDeleteExisting(index)} className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs shadow-lg">✕</button>
                
                {(index !== 0 || localFiles.length > 0) && (
                  <button type="button" onClick={() => handleSetPrimaryExisting(index)} className="bg-white hover:bg-teal-50 text-teal-600 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1">
                    <span>📌</span> Головна
                  </button>
                )}
              </div>
            </div>
          ))}

          {/* 2. РЕНДЕР НОВИХ ЛОКАЛЬНИХ ФАЙЛІВ */}
          {localPreviews.map((previewUrl, index) => (
            <div
              key={`local-${index}`}
              className={`relative group rounded-xl overflow-hidden border-2 transition-all border-amber-300 shadow-sm`}
            >
              <img src={previewUrl} alt="" className="w-full h-32 object-cover opacity-90" />
              
              <div className="absolute top-2 left-2 bg-amber-400 text-amber-900 text-[9px] font-black px-2 py-1 rounded shadow-sm uppercase z-10">
                Нове
              </div>

              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button type="button" onClick={() => handleDeleteLocal(index)} className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs shadow-lg">✕</button>
                <button type="button" onClick={() => handleSetPrimaryLocal(index)} className="bg-white hover:bg-teal-50 text-teal-600 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1">
                  <span>📌</span> Вгору
                </button>
              </div>
            </div>
          ))}

        </div>
      )}
    </div>
  );
};