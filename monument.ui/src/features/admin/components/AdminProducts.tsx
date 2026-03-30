// src/features/admin/components/AdminProducts.tsx
import React, { useState, useEffect } from 'react';
import { useAdminProductsLogic } from '../hooks/useAdminData';
import { Spinner } from '@/components/shared/Spinner';
import { Button } from '@/components/shared/Button';
import { Badge } from '@/components/shared/Badge';
import { TableWrapper, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/shared/Table';
import type { Product } from '@/types/models';

import { ImageManager } from './ImageManager';
import { imagesAPI } from '@/services/api/images.api'; // 🔥 Обов'язково імпортуємо API для фото

// ============================================================================
// 🛠 МІНІ-КОМПОНЕНТИ ДЛЯ ЧИСТОТИ КОДУ
// ============================================================================

const FormGroup: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <label className="block text-sm font-bold text-gray-700 mb-1">{label}</label>
    {children}
  </div>
);

const inputStyle = "border border-gray-300 rounded-lg px-3 py-2 w-full focus:outline-none focus:border-teal-500 transition bg-white";

const EMPTY_PRODUCT: Omit<Product, 'id'> = {
  name: '', categoryId: '', materialIds: [], price: 0, description: '', fullDescription: '', images: [],
};

const BASE_URL = "https://localhost:5001";

export const AdminProducts: React.FC = () => {
  const { 
    products, categories, materials, isLoading, 
    removeProduct, createProduct, updateProduct 
  } = useAdminProductsLogic();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Omit<Product, 'id'>>(EMPTY_PRODUCT);
  
  // 🔥 НОВИЙ СТАН: зберігаємо файли локально до моменту збереження всього товару
  const [localFiles, setLocalFiles] = useState<File[]>([]);
  
  const [isSaving, setIsSaving] = useState(false);
  const [showSyncStatus, setShowSyncStatus] = useState(false);

  const displayCategories = categories.filter(c => !c.isSystem);

  useEffect(() => {
    const handleSync = () => {
      if (!isSaving) {
        setShowSyncStatus(true);
        setTimeout(() => setShowSyncStatus(false), 2000);
      }
    };
    window.addEventListener('productsUpdated', handleSync);
    return () => window.removeEventListener('productsUpdated', handleSync);
  }, [isSaving]);

  // 🔥 ОНОВЛЕНИЙ handleSave: Завантажує фото ТІЛЬКИ при натисканні "Зберегти"
  const handleSave = async () => {
    if (!formData.name.trim() || !formData.categoryId) {
      alert("Введіть назву та оберіть категорію!");
      return;
    }

    setIsSaving(true);
    let finalImages = [...formData.images]; // Починаємо зі старих URL (які не були видалені)

    try {
      // 1. Якщо є нові файли, відправляємо їх на сервер
      if (localFiles.length > 0) {
        const uploadResult = await imagesAPI.uploadMultiple(localFiles, 'products');
        
        if (uploadResult.images.length > 0) {
          // Додаємо нові URL-посилання до існуючого масиву картинок
          const newUrls = uploadResult.images.map(img => img.url);
          finalImages = [...finalImages, ...newUrls];
        }

        if (uploadResult.errors.length > 0) {
          alert(`Увага! Деякі файли не вдалося завантажити: ${uploadResult.errors.join(', ')}`);
        }
      }

      // 2. Формуємо фінальний об'єкт товару з оновленим масивом URL
      const payload = { ...formData, images: finalImages };
      
      // 3. Відправляємо на бекенд (MongoDB)
      if (editingId) {
        await updateProduct(editingId, payload);
      } else {
        await createProduct(payload);
      }
      
      // Очищаємо всі стани
      setEditingId(null);
      setShowForm(false); 
      setFormData(EMPTY_PRODUCT);
      setLocalFiles([]); // 🔥 Не забуваємо очистити локальні файли
    } catch (err) {
      console.error("Помилка збереження:", err);
      alert("Помилка при збереженні товару.");
    } finally {
      setTimeout(() => setIsSaving(false), 1000);
    }
  };

  const handleEditClick = (product: Product) => {
    setFormData({
      name: product.name,
      categoryId: product.categoryId,
      materialIds: product.materialIds || [],
      price: product.price,
      description: product.description || '',
      fullDescription: product.fullDescription || '',
      images: product.images || [],
    });
    setEditingId(product.id);
    setLocalFiles([]); // 🔥 Скидаємо локальні файли при відкритті існуючого товару
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleMaterial = (materialId: string) => {
    setFormData(prev => {
      const currentIds = prev.materialIds || [];
      const isSelected = currentIds.includes(materialId);
      return {
        ...prev,
        materialIds: isSelected ? currentIds.filter(id => id !== materialId) : [...currentIds, materialId]
      };
    });
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Видалити цей товар?')) {
      setIsSaving(true);
      removeProduct(id).finally(() => {
        setTimeout(() => setIsSaving(false), 800);
      });
    }
  };

  const getImageUrl = (url: string) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${BASE_URL}${url}`;
  };

  if (isLoading && products.length === 0) return <Spinner text="Оновлення каталогу товарів..." />;

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-gray-800">Товари</h2>
            <span className={`text-sm font-bold transition-opacity duration-300 ${isSaving ? 'opacity-100 text-teal-600' : 'opacity-0 text-transparent'}`}>
              ⏳ Збереження...
            </span>
            {showSyncStatus && !isSaving && (
              <span className="text-sm font-bold text-amber-600 animate-pulse">⚡ Синхронізація...</span>
            )}
          </div>
          <p className="text-gray-500 text-sm font-medium">Керування асортиментом пам'ятників</p>
        </div>
        
        <Button 
          variant={showForm && !editingId ? 'cancel' : 'primary'}
          onClick={() => { 
            setShowForm(!showForm); 
            setEditingId(null); 
            setFormData(EMPTY_PRODUCT); 
            setLocalFiles([]); // Очищення при закритті форми
            setIsSaving(false); 
          }}
        >
          {showForm && !editingId ? '✕ Скасувати' : '+ Додати товар'}
        </Button>
      </div>

      {(showForm || editingId) && (
        <div className="bg-white rounded-2xl p-8 border-2 border-teal-100 shadow-lg animate-fade-in">
          <h3 className="text-2xl font-bold mb-6 text-gray-900 border-b-2 border-gray-100 pb-3">
            {editingId ? '✏️ Редагування товару' : '➕ Новий товар'}
          </h3>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <div className="space-y-5">
              
              <FormGroup label="Назва *">
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className={inputStyle} placeholder="Назва пам'ятника..." />
              </FormGroup>
              
              <div className="flex gap-4">
                <div className="w-1/2">
                  <FormGroup label="Категорія *">
                    <select value={formData.categoryId} onChange={e => setFormData({...formData, categoryId: e.target.value})} className={inputStyle}>
                      <option value="" disabled>Оберіть...</option>
                      <option value="uncategorized">❓ Не обрано (Системна)</option>
                      {displayCategories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                    </select>
                  </FormGroup>
                </div>
                <div className="w-1/2">
                  <FormGroup label="Ціна (₴)">
                    <input type="number" min="0" value={formData.price || ''} onChange={e => setFormData({...formData, price: Number(e.target.value)})} className={`${inputStyle} font-bold text-teal-700`} />
                  </FormGroup>
                </div>
              </div>

              <FormGroup label="Короткий опис">
                <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className={`${inputStyle} h-24 resize-none`} placeholder="Короткий технічний опис..." />
              </FormGroup>

              <div className="bg-gray-50 p-5 rounded-xl border border-gray-200 shadow-sm">
                <label className="block text-sm font-bold text-gray-900 mb-3">🪨 Склад матеріалів</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {materials.map(mat => (
                    <label key={mat.id} className="flex items-center gap-2 cursor-pointer p-2 hover:bg-white rounded-lg border border-transparent hover:border-gray-200 transition">
                      <input type="checkbox" className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500" checked={formData.materialIds.includes(mat.id)} onChange={() => toggleMaterial(mat.id)} />
                      <span className="text-sm text-gray-800 font-bold">{mat.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
               {/* 🔥 Оновлений ImageManager: передаємо обидва масиви */}
               <ImageManager 
                 images={formData.images} 
                 localFiles={localFiles}
                 onImagesChange={(newImages: string[]) => setFormData(prev => ({ ...prev, images: newImages }))} 
                 onLocalFilesChange={(newFiles: File[]) => setLocalFiles(newFiles)}
               />
            </div>
          </div>
          
          <div className="flex gap-3 pt-6 border-t border-gray-100">
            <Button variant="primary" onClick={handleSave} disabled={isSaving}>
              {isSaving ? '⏳ Збереження...' : '✓ Зберегти'}
            </Button>
            <Button variant="cancel" onClick={() => { setShowForm(false); setEditingId(null); setFormData(EMPTY_PRODUCT); setLocalFiles([]); }}>
              Скасувати
            </Button>
          </div>
        </div>
      )}

      {/* ТАБЛИЦЯ ТОВАРІВ */}
      {!editingId && !showForm && (
        <TableWrapper>
          <TableHeader>
            <TableHead className="w-24 text-center">Фото</TableHead>
            <TableHead>Назва</TableHead>
            <TableHead>Категорія</TableHead>
            <TableHead>Матеріали</TableHead>
            <TableHead>Ціна</TableHead>
            <TableHead className="w-32 text-center">Дії</TableHead>
          </TableHeader>
          <TableBody>
            {products.map((prod) => {
              const categoryName = categories.find(c => c.id === prod.categoryId)?.name || 'Не вказано';
              const materialNames = materials.filter(m => prod.materialIds?.includes(m.id)).map(m => m.name);

              return (
                <TableRow key={prod.id}>
                  <TableCell>
                    <div className="w-16 h-12 rounded-lg bg-gray-50 border border-gray-200 overflow-hidden flex items-center justify-center mx-auto shadow-inner">
                      {prod.images && prod.images.length > 0 ? (
                        <img src={getImageUrl(prod.images[0])} alt="thumb" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-gray-400 text-[10px] font-bold">НЕМАЄ</span>
                      )}
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="font-bold text-gray-900 text-base">{prod.name}</div>
                  </TableCell>
                  
                  <TableCell>
                    <Badge variant="gray">{categoryName}</Badge>
                  </TableCell>
                  
                  <TableCell>
                    <div className="flex flex-wrap gap-1 max-w-[200px]">
                      {materialNames.length > 0 ? (
                        materialNames.map((m, idx) => <Badge key={idx} variant="teal">{m}</Badge>)
                      ) : (
                        <span className="text-gray-400 text-xs italic font-medium">Не вибрано</span>
                      )}
                    </div>
                  </TableCell>

                  <TableCell className="font-black text-teal-700 whitespace-nowrap text-base">
                    {prod.price.toLocaleString('uk-UA')} ₴
                  </TableCell>
                  
                  <TableCell>
                    <div className="flex justify-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleEditClick(prod)} title="Редагувати">✎</Button>
                      <Button variant="danger" size="sm" onClick={() => handleDelete(prod.id)} title="Видалити">🗑</Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </TableWrapper>
      )}
      
      {!editingId && !showForm && products.length === 0 && (
        <div className="text-center py-20 text-gray-500 bg-white border border-gray-100 shadow-sm rounded-2xl animate-fade-in">
          <span className="text-5xl block mb-4">📦</span>
          <p className="text-lg font-bold text-gray-800">Каталог товарів порожній.</p>
          <p className="text-sm mt-1 max-w-xs mx-auto text-gray-500">Додайте перший пам'ятник, щоб він з'явився на сайті.</p>
        </div>
      )}
    </div>
  );
};