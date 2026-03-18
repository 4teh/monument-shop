// src/features/admin/hooks/useRealTimeSettings.ts
import { useEffect } from 'react';
import { signalRService } from '@/services/api/signalr.service';
import type { SiteSettings } from '@/types/models';

export const useRealTimeSettings = (onUpdate: (settings: SiteSettings) => void) => {
  useEffect(() => {
    // 1. Запускаємо з'єднання при монтуванні компонента
    signalRService.startConnection().then(() => {
      // 2. Підписуємось на подію від бекенду
      signalRService.onSettingsUpdated(onUpdate);
    });

    // 3. Прибираємо за собою, коли компонент зникає (unmount)
    return () => {
      signalRService.offSettingsUpdated();
    };
  }, [onUpdate]);
};