// src/context/SettingsContext.tsx
import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { getSettingsAsync, getSettingsCached } from '@/services/api/settings.api';
import type { SiteSettings } from '@/types/models';

const SettingsContext = createContext<SiteSettings | null>(null);

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings | null>(getSettingsCached());

  useEffect(() => {
    const load = async () => {
      try {
        setSettings(await getSettingsAsync());
      } catch (error) {
        console.error('Не вдалося завантажити налаштування сайту', error);
      }
    };

    if (!getSettingsCached()) load();

    // Подія приходить від поточної вкладки, інших вкладок і від сервера (SignalR)
    const handleLocalUpdate = () => { load(); };
    
    window.addEventListener('settingsUpdated', handleLocalUpdate);

    return () => {
      window.removeEventListener('settingsUpdated', handleLocalUpdate);
    };
  }, []); // [] гарантує виконання лише раз

  return (
    <SettingsContext.Provider value={settings}>
      {children}
    </SettingsContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components -- хук тримаємо поруч із провайдером
export const useSettings = () => useContext(SettingsContext);