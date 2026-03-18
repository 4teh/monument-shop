// src/context/SettingsContext.tsx
import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { getSettingsAsync, getSettingsCached } from '@/services/api/settings.api';
import { useRealTimeSettings } from '@/features/admin/hooks/useRealTimeSettings';
import type { SiteSettings } from '@/types/models';

const SettingsContext = createContext<SiteSettings | null>(null);

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings | null>(getSettingsCached());

  useEffect(() => {
    if (!settings) {
      getSettingsAsync().then(setSettings);
    }

    // Ця функція тепер ловитиме оновлення і від поточної вкладки, і від інших!
    const handleLocalUpdate = async () => {
      // getSettingsAsync тепер гарантовано повертає актуальний кеш
      const updated = await getSettingsAsync();
      setSettings(updated);
    };
    
    window.addEventListener('settingsUpdated', handleLocalUpdate);

    return () => {
      window.removeEventListener('settingsUpdated', handleLocalUpdate);
    };
  }, []); // [] гарантує виконання лише раз

  // Підключення SignalR (якщо колись піднімеш бекенд)
  useRealTimeSettings((newSettings) => {
    setSettings(newSettings);
  });

  return (
    <SettingsContext.Provider value={settings}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);