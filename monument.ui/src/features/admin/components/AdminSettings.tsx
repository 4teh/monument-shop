// src/features/admin/components/AdminSettings.tsx
import React, { useState, useEffect, useRef } from 'react';
import { 
  getSettingsAsync, 
  updateContactSettingsAsync, 
  updateAboutSettingsAsync, 
  updateDeliverySettingsAsync 
} from '@/services/api/settings.api';
import { Spinner } from '@/components/shared/Spinner';
import { notify } from '@/services/toast';
import type { SiteSettings } from '@/types/models';

type ArrayFields = 'aboutValues' | 'aboutStats' | 'deliveryMethods' | 'deliveryRates';

export const AdminSettings: React.FC = () => {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<'contacts' | 'about' | 'delivery'>('contacts');

  const lastSavedSettings = useRef<string | null>(null);

  useEffect(() => {
    getSettingsAsync().then(data => {
      setSettings(data);
      lastSavedSettings.current = JSON.stringify(data);
    });
  }, []);

  // Update settings for each section
  const saveChanges = async (currentSettings: SiteSettings) => {
    setIsSaving(true);
    
    try {
      if (activeSection === 'contacts') {
        await updateContactSettingsAsync({
          phone: currentSettings.phone,
          email: currentSettings.email,
          address: currentSettings.address,
          workingHoursWeekdays: currentSettings.workingHoursWeekdays,
          workingHoursWeekend: currentSettings.workingHoursWeekend,
        });
      } else if (activeSection === 'about') {
        await updateAboutSettingsAsync({
          aboutHistory: currentSettings.aboutHistory,
          aboutValues: currentSettings.aboutValues,
          aboutStats: currentSettings.aboutStats,
        });
      } else if (activeSection === 'delivery') {
        await updateDeliverySettingsAsync({
          deliveryMethods: currentSettings.deliveryMethods,
          deliveryRates: currentSettings.deliveryRates,
          deliveryNote: currentSettings.deliveryNote,
        });
      }
      
      lastSavedSettings.current = JSON.stringify(currentSettings);
    } catch (error) {
      console.error("Помилка під час збереження налаштувань:", error);
      notify.error("Не вдалося зберегти налаштування.");
    } finally {
      setTimeout(() => setIsSaving(false), 800); 
    }
  };

  const handleBlur = () => {
    if (settings) {
      const currentString = JSON.stringify(settings);
      if (currentString !== lastSavedSettings.current) {
        saveChanges(settings);
      }
    }
  };

  const handleArrayChange = (field: ArrayFields, index: number, key: string, value: string) => {
    if (!settings) return;
    const newArray = [...settings[field]] as Record<string, string>[];
    newArray[index] = { ...newArray[index], [key]: value };
    setSettings({ ...settings, [field]: newArray });
  };

  const removeArrayItem = (field: ArrayFields, index: number) => {
    if (!settings) return;
    const newArray = settings[field].filter((_, i) => i !== index);
    const updatedSettings = { ...settings, [field]: newArray };
    setSettings(updatedSettings);
    saveChanges(updatedSettings);
  };

  const addValueItem = () => {
    if (!settings) return;
    const updatedSettings = { ...settings, aboutValues: [...settings.aboutValues, { icon: '✨', title: 'Нова цінність', description: 'Опис...' }] };
    setSettings(updatedSettings);
    saveChanges(updatedSettings);
  };

  const addStatItem = () => {
    if (!settings) return;
    const updatedSettings = { ...settings, aboutStats: [...settings.aboutStats, { value: '100', label: 'Новий показник' }] };
    setSettings(updatedSettings);
    saveChanges(updatedSettings);
  };

  const addDeliveryMethod = () => {
    if (!settings) return;
    const updatedSettings = { ...settings, deliveryMethods: [...settings.deliveryMethods, { icon: '🚚', title: 'Новий спосіб', description: 'Опис...', features: 'Перевага 1\nПеревага 2' }] };
    setSettings(updatedSettings);
    saveChanges(updatedSettings);
  };

  const addDeliveryRate = () => {
    if (!settings) return;
    const updatedSettings = { ...settings, deliveryRates: [...settings.deliveryRates, { region: 'Новий регіон', price: '0 ₴', time: '1 день' }] };
    setSettings(updatedSettings);
    saveChanges(updatedSettings);
  };

  if (!settings) return <Spinner text="Завантаження налаштувань..." />;

  return (
    <div className="space-y-6 max-w-4xl relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">⚙️ Налаштування сайту</h2>
            <span className={`text-sm font-bold transition-opacity duration-300 ${isSaving ? 'opacity-100 text-teal-600' : 'opacity-0 text-transparent'}`}>
              ⏳ Збереження...
            </span>
          </div>
          <p className="text-gray-500 text-sm">Усі зміни зберігаються автоматично після завершення вводу (втрати фокусу).</p>
        </div>
      </div>

      <div className="flex gap-2 border-b-2 border-gray-200 overflow-x-auto">
        <button
          onClick={() => setActiveSection('contacts')}
          className={`px-6 py-3 font-bold text-sm transition-colors border-b-4 -mb-[2px] whitespace-nowrap ${activeSection === 'contacts' ? 'border-teal-500 text-teal-700' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
        >
          📞 Контактні дані
        </button>
        <button
          onClick={() => setActiveSection('about')}
          className={`px-6 py-3 font-bold text-sm transition-colors border-b-4 -mb-[2px] whitespace-nowrap ${activeSection === 'about' ? 'border-teal-500 text-teal-700' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
        >
          📖 Про компанію
        </button>
        <button
          onClick={() => setActiveSection('delivery')}
          className={`px-6 py-3 font-bold text-sm transition-colors border-b-4 -mb-[2px] whitespace-nowrap ${activeSection === 'delivery' ? 'border-teal-500 text-teal-700' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
        >
          🚚 Доставка та Монтаж
        </button>
      </div>

      <div className="bg-white rounded-xl p-6 border-2 border-gray-100 shadow-sm">
        
        {activeSection === 'contacts' && (
           <div className="space-y-6 animate-fade-in">
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
               <div>
                 <label className="block text-sm font-bold text-gray-700 mb-1">Головний телефон</label>
                 <input type="text" value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} onBlur={handleBlur} className="w-full border-2 border-gray-300 rounded-lg px-4 py-2.5 focus:border-teal-500 outline-none font-bold" />
               </div>
               <div>
                 <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
                 <input type="email" value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} onBlur={handleBlur} className="w-full border-2 border-gray-300 rounded-lg px-4 py-2.5 focus:border-teal-500 outline-none" />
               </div>
             </div>
             <div>
               <label className="block text-sm font-bold text-gray-700 mb-1">Фізична адреса</label>
               <input type="text" value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} onBlur={handleBlur} className="w-full border-2 border-gray-300 rounded-lg px-4 py-2.5 focus:border-teal-500 outline-none" />
             </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
               <div>
                 <label className="block text-sm font-bold text-gray-700 mb-1">Будні дні</label>
                 <input type="text" value={settings.workingHoursWeekdays} onChange={(e) => setSettings({ ...settings, workingHoursWeekdays: e.target.value })} onBlur={handleBlur} className="w-full border-2 border-gray-300 rounded-lg px-4 py-2.5 focus:border-teal-500 outline-none" />
               </div>
               <div>
                 <label className="block text-sm font-bold text-gray-700 mb-1">Вихідні дні</label>
                 <input type="text" value={settings.workingHoursWeekend} onChange={(e) => setSettings({ ...settings, workingHoursWeekend: e.target.value })} onBlur={handleBlur} className="w-full border-2 border-gray-300 rounded-lg px-4 py-2.5 focus:border-teal-500 outline-none" />
               </div>
             </div>
           </div>
        )}

        {activeSection === 'about' && (
          <div className="space-y-8 animate-fade-in">
             <div>
               <h3 className="text-lg font-bold text-gray-900 border-b pb-2 mb-4">📜 Наша історія</h3>
               <textarea value={settings.aboutHistory} onChange={(e) => setSettings({ ...settings, aboutHistory: e.target.value })} onBlur={handleBlur} className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 h-40 resize-none focus:border-teal-500 outline-none leading-relaxed" />
             </div>
             <div>
               <div className="flex justify-between items-center border-b pb-2 mb-4">
                 <h3 className="text-lg font-bold text-gray-900">💎 Наші цінності</h3>
                 <button onClick={addValueItem} className="bg-teal-50 text-teal-600 px-3 py-1 rounded-md font-bold hover:bg-teal-100 transition">+ Додати</button>
               </div>
               <div className="space-y-3">
                 {settings.aboutValues.map((item, idx) => (
                   <div key={idx} className="flex gap-3 items-start bg-gray-50 p-3 rounded-lg border border-gray-200">
                     <input type="text" value={item.icon} onChange={(e) => handleArrayChange('aboutValues', idx, 'icon', e.target.value)} onBlur={handleBlur} className="w-14 border-2 border-gray-300 focus:border-teal-500 outline-none rounded-lg p-2 text-center text-xl bg-white" />
                     <div className="flex-grow space-y-2">
                       <input type="text" value={item.title} onChange={(e) => handleArrayChange('aboutValues', idx, 'title', e.target.value)} onBlur={handleBlur} className="w-full border-2 border-gray-300 focus:border-teal-500 outline-none rounded-lg p-2 font-bold bg-white" />
                       <input type="text" value={item.description} onChange={(e) => handleArrayChange('aboutValues', idx, 'description', e.target.value)} onBlur={handleBlur} className="w-full border-2 border-gray-300 focus:border-teal-500 outline-none rounded-lg p-2 text-sm bg-white" />
                     </div>
                     <button onClick={() => removeArrayItem('aboutValues', idx)} className="text-red-500 p-2 hover:bg-red-100 rounded-lg font-bold transition">✕</button>
                   </div>
                 ))}
               </div>
             </div>
             <div>
               <div className="flex justify-between items-center border-b pb-2 mb-4">
                 <h3 className="text-lg font-bold text-gray-900">📈 Наші досягнення</h3>
                 <button onClick={addStatItem} className="bg-teal-50 text-teal-600 px-3 py-1 rounded-md font-bold hover:bg-teal-100 transition">+ Додати</button>
               </div>
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                 {settings.aboutStats.map((stat, idx) => (
                   <div key={idx} className="bg-gray-50 p-4 rounded-xl border border-gray-200 relative group">
                     <button onClick={() => removeArrayItem('aboutStats', idx)} className="absolute -top-2 -right-2 bg-red-500 text-white w-6 h-6 rounded-full text-xs font-bold opacity-0 group-hover:opacity-100 transition shadow-sm">✕</button>
                     <input type="text" value={stat.value} onChange={(e) => handleArrayChange('aboutStats', idx, 'value', e.target.value)} onBlur={handleBlur} className="w-full border-2 border-gray-300 focus:border-teal-500 outline-none rounded-lg p-2 text-xl font-bold text-center mb-2 bg-white" />
                     <input type="text" value={stat.label} onChange={(e) => handleArrayChange('aboutStats', idx, 'label', e.target.value)} onBlur={handleBlur} className="w-full border-2 border-gray-300 focus:border-teal-500 outline-none rounded-lg p-2 text-sm text-center bg-white" />
                   </div>
                 ))}
               </div>
             </div>
          </div>
        )}

        {activeSection === 'delivery' && (
          <div className="space-y-8 animate-fade-in">
            <div>
              <div className="flex justify-between items-center border-b pb-2 mb-4">
                <h3 className="text-lg font-bold text-gray-900">🚚 Способи доставки та послуги</h3>
                <button onClick={addDeliveryMethod} className="bg-teal-50 text-teal-600 px-3 py-1 rounded-md font-bold hover:bg-teal-100 transition">+ Додати послугу</button>
              </div>
              <div className="space-y-4">
                {settings.deliveryMethods.map((method, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row gap-3 items-start bg-gray-50 p-4 rounded-xl border border-gray-200 relative">
                    <button onClick={() => removeArrayItem('deliveryMethods', idx)} className="absolute top-3 right-3 text-red-500 hover:bg-red-100 p-1.5 rounded-lg font-bold transition">✕</button>
                    <input type="text" value={method.icon} onChange={(e) => handleArrayChange('deliveryMethods', idx, 'icon', e.target.value)} onBlur={handleBlur} className="w-14 border-2 border-gray-300 focus:border-teal-500 outline-none rounded-lg p-2 text-center text-xl bg-white" title="Іконка" />
                    <div className="flex-grow w-full space-y-2 pr-8">
                      <input type="text" value={method.title} onChange={(e) => handleArrayChange('deliveryMethods', idx, 'title', e.target.value)} onBlur={handleBlur} className="w-full border-2 border-gray-300 focus:border-teal-500 outline-none rounded-lg p-2 font-bold bg-white" placeholder="Назва послуги" />
                      <input type="text" value={method.description} onChange={(e) => handleArrayChange('deliveryMethods', idx, 'description', e.target.value)} onBlur={handleBlur} className="w-full border-2 border-gray-300 focus:border-teal-500 outline-none rounded-lg p-2 text-sm bg-white" placeholder="Короткий опис" />
                      <textarea value={method.features} onChange={(e) => handleArrayChange('deliveryMethods', idx, 'features', e.target.value)} onBlur={handleBlur} className="w-full border-2 border-gray-300 focus:border-teal-500 outline-none rounded-lg p-2 text-sm bg-white h-24 resize-none" placeholder="Переваги (кожна з нового рядка)..." />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center border-b pb-2 mb-4">
                <h3 className="text-lg font-bold text-gray-900">💰 Вартість доставки</h3>
                <button onClick={addDeliveryRate} className="bg-teal-50 text-teal-600 px-3 py-1 rounded-md font-bold hover:bg-teal-100 transition">+ Додати тариф</button>
              </div>
              <div className="space-y-3">
                {settings.deliveryRates.map((rate, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row gap-3 bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <input type="text" value={rate.region} onChange={(e) => handleArrayChange('deliveryRates', idx, 'region', e.target.value)} onBlur={handleBlur} className="flex-1 border-2 border-gray-300 focus:border-teal-500 outline-none rounded-lg p-2 font-bold bg-white" placeholder="Регіон" />
                    <input type="text" value={rate.price} onChange={(e) => handleArrayChange('deliveryRates', idx, 'price', e.target.value)} onBlur={handleBlur} className="w-full sm:w-32 border-2 border-gray-300 focus:border-teal-500 outline-none rounded-lg p-2 text-teal-700 font-bold bg-white" placeholder="Ціна" />
                    <input type="text" value={rate.time} onChange={(e) => handleArrayChange('deliveryRates', idx, 'time', e.target.value)} onBlur={handleBlur} className="w-full sm:w-32 border-2 border-gray-300 focus:border-teal-500 outline-none rounded-lg p-2 text-sm bg-white" placeholder="Термін" />
                    <button onClick={() => removeArrayItem('deliveryRates', idx)} className="text-red-500 p-2 hover:bg-red-100 rounded-lg font-bold transition">✕</button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-gray-900 border-b pb-2 mb-4">💡 Важлива примітка</h3>
              <textarea 
                value={settings.deliveryNote} 
                onChange={(e) => setSettings({ ...settings, deliveryNote: e.target.value })} 
                onBlur={handleBlur}
                className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 h-24 resize-none focus:border-teal-500 outline-none leading-relaxed bg-teal-50/30"
                placeholder="Примітка під таблицею..."
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};