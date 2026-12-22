import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { Button } from '@/components/shared/Button';
import { updateAboutSettings, updateContactSettings, updateDeliverySettings } from '@/services/api/settings.api';
import { useSettings } from '@/services/queries';
import type { SiteSettings } from '@/types/models';
import { useAdminMutation } from '../hooks/useAdminMutation';
import { AdminHeader } from './AdminHeader';
import { QueryStatus } from './QueryStatus';
import { AboutSection, ContactSection, DeliverySection } from './SettingsSections';

const SECTIONS = {
  contacts: { label: '📞 Контактні дані', Fields: ContactSection, save: updateContactSettings },
  about: { label: '📖 Про компанію', Fields: AboutSection, save: updateAboutSettings },
  delivery: { label: '🚚 Доставка та монтаж', Fields: DeliverySection, save: updateDeliverySettings },
};
type Section = keyof typeof SECTIONS;

const SettingsForm = ({ section, initial }: { section: Section; initial: SiteSettings }) => {
  const [settings, setSettings] = useState(initial);
  const { Fields, save } = SECTIONS[section];
  const { mutate, isPending } = useAdminMutation(save, {
    invalidates: ['settings'],
    errorMessage: 'Не вдалося зберегти налаштування',
    onSuccess: () => toast.success('Налаштування збережено'),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    mutate(settings);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <Fields settings={settings} onChange={patch => setSettings(prev => ({ ...prev, ...patch }))} />
      <Button type="submit" disabled={isPending}>{isPending ? 'Збереження...' : '✓ Зберегти'}</Button>
    </form>
  );
};

export const AdminSettings = () => {
  const settings = useSettings();
  const [section, setSection] = useState<Section>('contacts');

  if (!settings.data) return <QueryStatus queries={[settings]} />;

  return (
    <div className="space-y-6 max-w-4xl">
      <AdminHeader title="Налаштування сайту" description="Контакти й тексти, які бачать відвідувачі" />
      <div className="flex gap-2 border-b-2 border-gray-200 overflow-x-auto">
        {(Object.keys(SECTIONS) as Section[]).map(key => (
          <button
            key={key}
            onClick={() => setSection(key)}
            className={`px-6 py-3 font-bold text-sm transition-colors border-b-4 whitespace-nowrap ${section === key ? 'border-teal-500 text-teal-700' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            {SECTIONS[key].label}
          </button>
        ))}
      </div>
      <SettingsForm section={section} initial={settings.data} />
    </div>
  );
};
