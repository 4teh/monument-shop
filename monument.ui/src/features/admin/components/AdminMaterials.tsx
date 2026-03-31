// src/features/admin/components/AdminMaterials.tsx
import React, { useState, useEffect } from 'react';
import { useAdminMaterialsLogic } from '../hooks/useAdminData';
import { Spinner } from '@/components/shared/Spinner';
import { Button } from '@/components/shared/Button';
import { TableWrapper, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/shared/Table';
import { SingleImageUpload } from '@/components/shared/SingleImageUpload';
import { imagesAPI } from '@/services/api/images.api'; // 🔥 Додали імпорт API
import type { Material } from '@/types/models';

const FormGroup: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <label className="block text-sm font-bold text-gray-700 mb-1">{label}</label>
    {children}
  </div>
);

const inputStyle = "border border-gray-300 rounded-lg px-3 py-2 w-full focus:outline-none focus:border-teal-500 transition bg-white";

const EMPTY_MATERIAL: Omit<Material, 'id'> = {
  name: '',
  iconUrl: '',
  imageUrl: '',
  description: ''
};

const BASE_URL = "https://localhost:5001";

export const AdminMaterials: React.FC = () => {
  const { materials, isLoading, removeMaterial, createMaterial, editMaterial } = useAdminMaterialsLogic();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Omit<Material, 'id'>>(EMPTY_MATERIAL);
  
  // 🔥 Новий стан для локального файлу (до збереження)
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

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

  // 🔥 ОНОВЛЕНИЙ handleSave
  const handleSave = async () => {
    if (!formData.name.trim()) {
      alert("Введіть назву матеріалу!");
      return;
    }

    setIsSaving(true);
    let finalImageUrl = formData.imageUrl;

    try {
      // 1. Якщо користувач вибрав новий файл, вантажимо його на сервер
      if (selectedFile) {
        const uploadResult = await imagesAPI.uploadMultiple([selectedFile], 'materials');
        if (uploadResult.images.length > 0) {
          finalImageUrl = uploadResult.images[0].url; // Беремо новий URL
        } else {
          throw new Error("Не вдалося завантажити зображення");
        }
      }

      // 2. Зберігаємо сам матеріал (з новим або старим URL)
      const payload = { ...formData, imageUrl: finalImageUrl };
      
      if (editingId) {
        await editMaterial(editingId, payload);
      } else {
        await createMaterial(payload);
      }

      // Успіх: очищаємо форму
      setShowForm(false);
      setEditingId(null);
      setFormData(EMPTY_MATERIAL);
      setSelectedFile(null); // Очищаємо вибраний файл
    } catch (error) {
      console.error("Помилка збереження:", error);
      alert("Не вдалося зберегти матеріал.");
    } finally {
      setTimeout(() => setIsSaving(false), 800);
    }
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
    setSelectedFile(null); // Скидаємо локальний файл при відкритті існуючого
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(EMPTY_MATERIAL);
    setSelectedFile(null); // Скидаємо локальний файл
    setIsSaving(false);
  };

  if (isLoading && materials.length === 0) return <Spinner text="Синхронізація бази матеріалів..." />;

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-gray-800">База матеріалів</h2>
            <span className={`text-sm font-bold transition-opacity duration-300 ${isSaving ? 'opacity-100 text-teal-600' : 'opacity-0 text-transparent'}`}>
              ⏳ Збереження...
            </span>
            {showSyncStatus && !isSaving && (
              <span className="text-sm font-bold text-amber-600 animate-pulse">⚡ Синхронізація...</span>
            )}
          </div>
          <p className="text-gray-500 text-sm font-medium">Керування видами каменю для створення товарів.</p>
        </div>
        
        <Button 
          variant={showForm && !editingId ? 'cancel' : 'primary'}
          onClick={() => { setShowForm(!showForm); setEditingId(null); setFormData(EMPTY_MATERIAL); setSelectedFile(null); setIsSaving(false); }} 
        >
          {showForm && !editingId ? '✕ Скасувати' : '+ Додати матеріал'}
        </Button>
      </div>

      {(showForm || editingId) && (
        <div className={`bg-white rounded-xl p-6 border-2 shadow-lg animate-fade-in transition-colors duration-500 ${isSaving ? 'border-green-300 bg-green-50' : 'border-teal-200'}`}>
          <h3 className="text-xl font-bold mb-6 text-gray-800 border-b pb-2 border-gray-100">
            {editingId ? '✏️ Редагування матеріалу' : '➕ Новий матеріал'}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            
            <div className="md:col-span-1">
              <FormGroup label="Фото каменю">
                {/* 🔥 Оновлений інтерфейс */}
                <SingleImageUpload 
                  imageUrl={formData.imageUrl}
                  file={selectedFile}
                  onChangeFile={(file) => setSelectedFile(file)}
                  onClearUrl={() => setFormData({ ...formData, imageUrl: '' })}
                  label="Вибрати текстуру"
                  height="w-full aspect-square"
                />
              </FormGroup>
            </div>

            <div className="md:col-span-2 space-y-4">
              <FormGroup label="Назва каменю *">
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className={inputStyle} placeholder="Напр. Граніт Габро" />
              </FormGroup>
              
              <FormGroup label="Опис матеріалу">
                <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className={`${inputStyle} h-20 resize-none`} placeholder="Розкажіть про властивості цього каменю..." />
              </FormGroup>
            </div>
          </div>
          
          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <Button variant="secondary" onClick={handleSave} disabled={isSaving}>
              {isSaving ? 'Вантажимо...' : '✓ Зберегти миттєво'}
            </Button>
            <Button variant="cancel" onClick={handleCancel} disabled={isSaving}>
              Скасувати
            </Button>
          </div>
        </div>
      )}

      {/* ТАБЛИЦЯ ЗАЛИШАЄТЬСЯ БЕЗ ЗМІН */}
      {!editingId && !showForm && (
        <TableWrapper>
          <TableHeader>
            <TableHead className="w-24 text-center">Фото</TableHead>
            <TableHead>Назва</TableHead>
            <TableHead className="hidden md:table-cell">Опис</TableHead>
            <TableHead className="w-32 text-center">Дії</TableHead>
          </TableHeader>
          
          <TableBody>
            {materials.map((mat) => (
              <TableRow key={mat.id}>
                <TableCell className="text-center">
                  <div className="w-16 h-12 mx-auto rounded-lg bg-gray-50 border border-gray-200 overflow-hidden flex items-center justify-center">
                    {mat.imageUrl ? (
                      <img src={mat.imageUrl.startsWith('http') ? mat.imageUrl : `${BASE_URL}${mat.imageUrl}`} alt={mat.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-gray-400 text-[10px] font-bold">ФОТО</span>
                    )}
                  </div>
                </TableCell>
                <TableCell><div className="font-bold text-gray-900 text-base">{mat.name}</div></TableCell>
                <TableCell className="hidden md:table-cell"><div className="text-gray-600 text-xs line-clamp-2 max-w-md">{mat.description || <span className="italic text-gray-400">Опис відсутній.</span>}</div></TableCell>
                <TableCell>
                  <div className="flex justify-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleEditClick(mat)} title="Редагувати">✎</Button>
                    <Button variant="danger" size="sm" onClick={() => handleDelete(mat.id)} title="Видалити">🗑</Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </TableWrapper>
      )}

      {!editingId && !showForm && materials.length === 0 && (
        <div className="text-center py-16 text-gray-500 bg-gray-50 rounded-xl border border-gray-200">
          <span className="text-4xl block mb-3">🪨</span>
          <p className="text-lg font-bold text-gray-700">База матеріалів порожня.</p>
        </div>
      )}

    </div>
  );
};