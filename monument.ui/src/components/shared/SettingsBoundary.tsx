import type { ReactNode } from 'react';
import { useSettings } from '@/services/queries';
import type { SiteSettings } from '@/types/models';
import { PageMessage } from './PageMessage';
import { Spinner } from './Spinner';

/** Renders children once the site settings are loaded. */
export const SettingsBoundary = ({ children }: { children: (settings: SiteSettings) => ReactNode }) => {
  const { data: settings, isPending } = useSettings();

  if (settings) return children(settings);
  if (isPending) return <Spinner />;
  return <PageMessage title="Не вдалося завантажити сторінку" text="Перевірте з'єднання та оновіть сторінку." />;
};
