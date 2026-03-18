// src/features/admin/components/AdminMaterials.tsx
import React, { useState, useEffect } from 'react';
import { useAdminMaterialsLogic } from '../hooks/useAdminData';
import { Spinner } from '@/components/shared/Spinner';
import { Button } from '@/components/shared/Button';
import { TableWrapper, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/shared/Table'; // 🔥 Імпорт спільних таблиць
import type { Material } from '@/types/models';
import { uploadImageAsync } from '@/services/api/files.api';

// ============================================================================
// 🛠 МІНІ-КОМПОНЕНТИ ДЛЯ ЧИСТОТИ КОДУ
// ============================================================================

const FormGroup: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <label className="block text-sm font-bold text-gray-700 mb-1">{label}</label>
    {children}
  </div>
);

const inputStyle = "border border-gray-300 rounded-lg px-3 py-2 w-full focus:outline-none focus:border-indigo-500 transition bg-white";

// ============================================================================
// 🚀 ГОЛОВНИЙ КОМПОНЕНТ
// ============================================================================

const EMPTY_MATERIAL: Omit<Material, 'id'> = {
  name: '',
  iconUrl: '',
  imageUrl: '',
  description: ''
};

export const AdminMaterials: React.FC = () => {
  const { materials, isLoading, removeMaterial, createMaterial, editMaterial } = useAdminMaterialsLogic();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Omit<Material, 'id'>>(EMPTY_MATERIAL);
  const [isUploading, setIsUploading] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [showSyncStatus, setShowSyncStatus] = useState(false);

  useEffect(() => {
    const handleSync = () => {
      if (!isSaving) {
        setShowSyncStatus(true);
        setTimeout(() => setShowSyncStatus(false), 2000);
      }
    };
    window.addEventListener('materialsUpdated', handleSync);
    return () => window.removeEventListener('materialsUpdated', handleSync);
  }, [isSaving]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Файл занадто великий! Тимчасовий ліміт для Mock API - 2 МБ.");
      return;
    }

    setIsUploading(true);
    try {
      const base64String = await uploadImageAsync(file);
      setFormData({ ...formData, imageUrl: base64String });
    } catch (error) {
      alert("Помилка обробки зображення");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      alert("Введіть назву матеріалу (наприклад, 'Граніт Габро')!");
      return;
    }

    setIsSaving(true);
    const apiCall = editingId ? editMaterial(editingId, formData) : createMaterial(formData);

    apiCall.catch((error) => {
      console.error("Помилка фонового збереження матеріалу:", error);
      alert("Не вдалося зберегти матеріал.");
    }).finally(() => {
      setTimeout(() => setIsSaving(false), 800);
    });

    setShowForm(false);
    setEditingId(null);
    setFormData(EMPTY_MATERIAL);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Видалити цей матеріал?')) {
      setIsSaving(true);
      removeMaterial(id).finally(() => {
        setTimeout(() => setIsSaving(false), 800);
      });
    }
  };

  const handleEditClick = (mat: Material) => {
    setFormData(mat);
    setEditingId(mat.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(EMPTY_MATERIAL);
    setIsSaving(false);
  };

  if (isLoading && materials.length === 0) return <Spinner text="Синхронізація бази матеріалів..." />;

  return (
    <div className="space-y-6">
      
      {/* ШАПКА */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-gray-800">База матеріалів</h2>
            <span className={`text-sm font-bold transition-opacity duration-300 ${isSaving ? 'opacity-100 text-indigo-600' : 'opacity-0 text-transparent'}`}>
              ⏳ Збереження...
            </span>
            {showSyncStatus && !isSaving && (
              <span className="text-sm font-bold text-amber-600 animate-pulse">⚡ Синхронізація...</span>
            )}
          </div>
          <p className="text-gray-500 text-sm font-medium">Керування видами каменю, які доступні для вибору при створенні товарів.</p>
        </div>
        
        <Button 
          variant={showForm && !editingId ? 'cancel' : 'primary'}
          onClick={() => { setShowForm(!showForm); setEditingId(null); setFormData(EMPTY_MATERIAL); setIsSaving(false); }} 
        >
          {showForm && !editingId ? '✕ Скасувати' : '+ Додати матеріал'}
        </Button>
      </div>

      {/* ФОРМА */}
      {(showForm || editingId) && (
        <div className={`bg-gray-50 rounded-xl p-6 border-2 shadow-sm animate-fade-in transition-colors duration-500 ${isSaving ? 'border-green-400 bg-green-50' : 'border-indigo-300'}`}>
          <h3 className="text-xl font-bold mb-6 text-gray-800 border-b pb-2 border-indigo-100">
            {editingId ? '✏️ Редагування матеріалу' : '➕ Новий матеріал'}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="space-y-4">
              <FormGroup label="Назва каменю *">
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className={inputStyle} placeholder="Напр. Граніт Габро" />
              </FormGroup>

              <div className="flex gap-4">
                <div className="w-full">
                  <FormGroup label="Фото матеріалу">
                    <div className="flex items-center gap-3 bg-white border border-gray-300 rounded px-2 py-1.5 focus-within:border-indigo-500 transition">
                        <input 
                          type="file" accept="image/jpeg, image/png, image/webp" 
                          onChange={handleImageUpload} disabled={isUploading}
                          className="block w-full text-sm text-gray-500 file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 transition cursor-pointer disabled:opacity-50"
                        />
                        {isUploading && <span className="text-xs text-indigo-500 font-bold animate-pulse whitespace-nowrap">⏳ Вантажимо...</span>}
                    </div>
                    {formData.imageUrl && !isUploading && (
                        <div className="mt-2 flex items-center gap-2">
                          <img src={formData.imageUrl} alt="Preview" className="w-8 h-8 object-cover rounded border border-gray-200" />
                          <span className="text-xs text-green-600 font-medium">✓ Фото прикріплено</span>
                          <button onClick={() => setFormData({...formData, imageUrl: ''})} className="text-xs text-red-500 hover:text-red-700 ml-auto font-bold">✕ Видалити</button>
                        </div>
                    )}
                  </FormGroup>
                </div>
              </div>
            </div>
            
            <FormGroup label="Опис матеріалу">
              <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className={`${inputStyle} h-[108px] resize-none`} placeholder="Розкажіть про властивості цього каменю: довговічність, текстура, походження..." />
            </FormGroup>
          </div>
          
          <div className="flex gap-3 pt-4 border-t border-indigo-100">
            <Button variant="secondary" onClick={handleSave} disabled={isSaving || isUploading}>
              ✓ Зберегти миттєво
            </Button>
            <Button variant="cancel" onClick={handleCancel}>
              Скасувати
            </Button>
          </div>
        </div>
      )}

      {/* 🔥 ОНОВЛЕНА ТАБЛИЦЯ МАТЕРІАЛІВ */}
      {!editingId && !showForm && (
        <TableWrapper>
          <TableHeader>
            <TableHead className="w-20 text-center">Фото</TableHead>
            <TableHead>Назва</TableHead>
            <TableHead>Опис</TableHead>
            <TableHead className="w-32 text-center">Дії</TableHead>
          </TableHeader>
          
          <TableBody>
            {materials.map((mat) => (
              <TableRow key={mat.id}>
                
                <TableCell className="text-center">
                  <div className="w-12 h-12 mx-auto rounded bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center">
                    {mat.imageUrl ? (
                      <img src={mat.imageUrl} alt={mat.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-gray-400 text-[10px]">ФОТО</span>
                    )}
                  </div>
                </TableCell>
                
                <TableCell>
                  <div className="font-bold text-gray-900 text-base">{mat.name}</div>
                </TableCell>
                
                <TableCell>
                  <div className="text-gray-600 text-xs line-clamp-2 max-w-md">
                    {mat.description || <span className="italic text-gray-400">Опис відсутній.</span>}
                  </div>
                </TableCell>
                
                <TableCell>
                  <div className="flex justify-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleEditClick(mat)} title="Редагувати">
                      ✎
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => handleDelete(mat.id)} title="Видалити">
                      🗑
                    </Button>
                  </div>
                </TableCell>
                
              </TableRow>
            ))}
          </TableBody>
        </TableWrapper>
      )}

      {/* Порожній стан */}
      {!editingId && !showForm && materials.length === 0 && (
        <div className="text-center py-16 text-gray-500 bg-gray-50 rounded-xl border border-gray-200">
          <span className="text-4xl block mb-3">🪨</span>
          <p className="text-lg font-bold text-gray-700">База матеріалів порожня.</p>
          <p className="text-sm mt-1">Додайте перший вид каменю, щоб він став доступним у товарах.</p>
        </div>
      )}

    </div>
  );
};