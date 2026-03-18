// src/components/admin/ImageManager.tsx
import React, { useState } from 'react';

interface ImageManagerProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  // Ми прибираємо залежність від зовнішнього індексу, 
  // оскільки тепер просто міняємо порядок у масиві
}

export const ImageManager: React.FC<ImageManagerProps> = ({
  images,
  onImagesChange,
}) => {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const readFileAsDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => resolve(event.target?.result as string);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const processFiles = async (files: File[]) => {
    setUploading(true);
    const validFiles = files.filter((file) => {
      if (!file.type.startsWith('image/')) {
        alert(`Файл ${file.name} не є зображенням`);
        return false;
      }
      if (file.size > 2 * 1024 * 1024) {
        alert(`Файл ${file.name} завеликий. Максимум 2МБ.`);
        return false;
      }
      return true;
    });

    try {
      const newImageDataUrls = await Promise.all(
        validFiles.map((file) => readFileAsDataURL(file))
      );
      onImagesChange([...images, ...newImageDataUrls]);
    } catch (error) {
      console.error(error);
      alert("Помилка при завантаженні.");
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files) {
      processFiles(Array.from(files));
      e.target.value = '';
    }
  };

  // 🔥 НОВА ЛОГІКА: Робимо фото головним, пересуваючи його на початок масиву
  const handleSetPrimary = (index: number) => {
    if (index === 0) return; // Вже головне
    const newImages = [...images];
    const [selectedImage] = newImages.splice(index, 1); // Вирізаємо
    newImages.unshift(selectedImage); // Ставимо на початок
    onImagesChange(newImages);
  };

  const handleDelete = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    onImagesChange(newImages);
  };

  return (
    <div className="space-y-4">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
          📸 Галерея товару
        </h3>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files) processFiles(Array.from(e.dataTransfer.files)); }}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
            dragOver ? 'border-teal-500 bg-teal-50' : 'border-gray-300 bg-gray-50 hover:border-gray-400'
          } ${uploading ? 'opacity-50 cursor-wait' : ''}`}
        >
          <label className="cursor-pointer block w-full h-full">
            <div className="text-4xl mb-2">{uploading ? '⏳' : '🖼️'}</div>
            <p className="font-bold text-gray-800">{uploading ? 'Обробка...' : 'Додати фото'}</p>
            <input type="file" multiple accept="image/*" onChange={handleFileChange} className="hidden" disabled={uploading} />
          </label>
        </div>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {images.map((image, index) => (
            <div
              key={index}
              className={`relative group rounded-xl overflow-hidden border-2 transition-all ${
                index === 0 ? 'border-teal-500 shadow-md' : 'border-gray-200'
              }`}
            >
              <img src={image} alt="" className="w-full h-32 object-cover" />

              {/* Мітка "Головна" */}
              {index === 0 && (
                <div className="absolute top-2 left-2 bg-teal-500 text-white text-[10px] font-black px-2 py-1 rounded shadow-sm uppercase z-10">
                  Головна
                </div>
              )}

              {/* 🔥 ПОКРАЩЕНИЙ OVERLAY */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                
                {/* Кнопка видалення: зверху справа, маленька */}
                <button
                  type="button"
                  onClick={() => handleDelete(index)}
                  className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs shadow-lg transition-transform hover:scale-110"
                  title="Видалити"
                >
                  ✕
                </button>

                {/* Кнопка "Зробити головним": по центру */}
                {index !== 0 && (
                  <button
                    type="button"
                    onClick={() => handleSetPrimary(index)}
                    className="bg-white hover:bg-teal-50 text-teal-600 px-3 py-1.5 rounded-lg text-xs font-bold shadow-xl transition-transform hover:scale-105 flex items-center gap-1"
                  >
                    <span>📌</span> Головна
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};