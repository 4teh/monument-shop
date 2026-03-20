// src/features/admin/components/AdminCategories.tsx
import React, { useState, useEffect } from 'react';
import { useAdminCategoriesLogic } from '../hooks/useAdminData';
import { Spinner } from '@/components/shared/Spinner';
import { Button } from '@/components/shared/Button';
import { Badge } from '@/components/shared/Badge';
import { TableWrapper, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/shared/Table';
import type { Category } from '@/types/models';

const styles = {
  formCard: "bg-gray-50 rounded-xl p-6 border-2 border-teal-300 mb-6 shadow-sm",
  input: "border border-gray-300 rounded-lg px-4 py-2.5 w-full focus:outline-none focus:border-teal-500 bg-white",
};

const EMPTY_CATEGORY = { name: '', icon: '' };

export const AdminCategories: React.FC = () => {
  const { 
    categories, 
    products, 
    isLoading, 
    removeCategory, 
    createCategory, 
    editCategory, 
    toggleVisibility 
  } = useAdminCategoriesLogic();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState(EMPTY_CATEGORY);

  const [isSaving, setIsSaving] = useState(false);
  const [showSyncStatus, setShowSyncStatus] = useState(false);

  const displayCategories = categories.filter(cat => !cat.isSystem);

  useEffect(() => {
    const handleSync = () => {
      if (!isSaving) {
        setShowSyncStatus(true);
        setTimeout(() => setShowSyncStatus(false), 2000);
      }
    };
    window.addEventListener('categoriesUpdated', handleSync);
    return () => window.removeEventListener('categoriesUpdated', handleSync);
  }, [isSaving]);

  // МИТТЄВЕ ПЕРЕМИКАННЯ ВИДИМОСТІ
  const handleToggleVisibility = async (id: string) => {
    setIsSaving(true);
    toggleVisibility(id).finally(() => {
      setTimeout(() => setIsSaving(false), 800);
    });
  };

  // МИТТЄВЕ ЗБЕРЕЖЕННЯ ФОРМИ
  const handleSave = () => {
  if (!formData.name.trim()) {
    alert("Введіть назву категорії!");
    return;
  }

  setIsSaving(true);

  let apiCall: Promise<void>;

  if (editingId) {
    // 1. Шукаємо існуючу категорію, щоб не загубити її поточні isVisible, icon тощо
    const existingCategory = categories.find(c => c.id === editingId);
    
    if (existingCategory) {
      // 2. Відправляємо ПОВНИЙ об'єкт із новим іменем
      apiCall = editCategory(editingId, { ...existingCategory, name: formData.name });
    } else {
      apiCall = Promise.reject("Категорію не знайдено");
    }
  } else {
    // Для нової категорії створюємо повний набір полів згідно з Omit<Category, 'id'>
    apiCall = createCategory({ name: formData.name, icon: '', isVisible: true });
  }

  apiCall.catch((err) => {
    console.error("Помилка фонового збереження:", err);
    alert("Не вдалося зберегти зміни.");
  }).finally(() => {
    setTimeout(() => setIsSaving(false), 1000);
  });

  setEditingId(null);
  setShowForm(false);
  setFormData(EMPTY_CATEGORY); // переконайтеся, що EMPTY_CATEGORY має правильну структуру
  };

  const handleEditClick = (cat: Category) => {
    setFormData({ name: cat.name, icon: '' });
    setEditingId(cat.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isLoading && categories.length === 0) {
    return <Spinner text="Обробка даних..." />;
  }

  return (
    <div className="space-y-6">
      
      {/* ШАПКА */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-gray-800">Категорії пам'ятників</h2>
            
            <span className={`text-sm font-bold transition-opacity duration-300 ${isSaving ? 'opacity-100 text-teal-600' : 'opacity-0 text-transparent'}`}>
              ⏳ Збереження...
            </span>
            {showSyncStatus && !isSaving && (
              <span className="text-sm font-bold text-amber-600 animate-pulse">
                ⚡ Синхронізація...
              </span>
            )}
          </div>
          <p className="text-gray-500 text-sm font-medium">Керування розділами каталогу для угруповання товарів.</p>
        </div>

        <Button 
          variant={showForm && !editingId ? 'cancel' : 'primary'}
          onClick={() => { 
            setShowForm(!showForm); 
            setEditingId(null); 
            setFormData(EMPTY_CATEGORY); 
            setIsSaving(false);
          }} 
        >
          {showForm && !editingId ? '✕ Скасувати' : '+ Додати категорію'}
        </Button>
      </div>

      {/* ФОРМА */}
      {(showForm || editingId) && (
        <div className={styles.formCard}>
          <h3 className="text-xl font-bold mb-4 text-gray-800 border-b pb-2 border-teal-100">
            {editingId ? '✏️ Редагування категорії' : '➕ Нова категорія'}
          </h3>
          <div className="mb-6">
            <label className="block text-sm font-bold text-gray-700 mb-2">Назва категорії *</label>
            <input 
              type="text" 
              value={formData.name} 
              onChange={e => setFormData({...formData, name: e.target.value})} 
              className={styles.input} 
              placeholder="Напр. Гранітні пам'ятники" 
            />
          </div>
          <div className="flex gap-3">
            <Button variant="primary" onClick={handleSave} disabled={isSaving}>
              ✓ Зберегти миттєво
            </Button>
            <Button variant="cancel" onClick={() => { setShowForm(false); setEditingId(null); }}>
              Скасувати
            </Button>
          </div>
        </div>
      )}

      {/* ТАБЛИЦЯ */}
      {!editingId && !showForm && (
        <TableWrapper>
          <TableHeader>
            <TableHead>Назва</TableHead>
            <TableHead className="text-center">Статус видимості</TableHead>
            <TableHead>Прив'язані товари</TableHead>
            <TableHead className="text-center w-32">Дії</TableHead>
          </TableHeader>
          
          <TableBody>
            {displayCategories.map((cat) => {
              const categoryProducts = products.filter(p => p.categoryId === cat.id);

              return (
                <TableRow key={cat.id} className={!cat.isVisible ? 'opacity-60' : ''}>
                  
                  <TableCell>
                    <span className={`font-bold text-base ${!cat.isVisible ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                      {cat.name}
                    </span>
                  </TableCell>
                  
                  <TableCell className="text-center">
                    <button 
                      onClick={() => handleToggleVisibility(cat.id)}
                      disabled={isSaving}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition shadow-sm ${
                        cat.isVisible ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                      }`}
                    >
                      {cat.isVisible ? '👀 Видима' : '🙈 Прихована'}
                    </button>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {categoryProducts.length > 0 ? (
                        categoryProducts.map(prod => (
                          <Badge key={prod.id} variant="blue" className="normal-case">
                            {prod.name}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-gray-400 text-xs italic">Немає товарів</span>
                      )}
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex justify-center gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleEditClick(cat)} 
                        title="Редагувати"
                      >
                        ✎
                      </Button>
                      <Button 
                        variant="danger" 
                        size="sm" 
                        onClick={() => {
                          if(window.confirm('Видалити категорію?')) {
                             setIsSaving(true);
                             removeCategory(cat.id).finally(() => setIsSaving(false));
                          }
                        }} 
                        title="Видалити"
                      >
                        🗑
                      </Button>
                    </div>
                  </TableCell>

                </TableRow>
              );
            })}
          </TableBody>
          
          {displayCategories.length === 0 && (
            <div className="text-center py-16 text-gray-500 bg-gray-50 w-full col-span-full">
              <span className="text-4xl block mb-3">📁</span>
              <p className="text-lg font-bold text-gray-700">Категорій поки немає.</p>
            </div>
          )}
        </TableWrapper>
      )}
    </div>
  );
};