import { useState, type FormEvent } from 'react';
import { hashKey } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button } from '@/components/shared/Button';
import { updateAboutSettings, updateContactSettings, updateDeliverySettings } from '@/services/api/settings.api';
import { useSettings } from '@/services/queries';
import type { SiteSettings } from '@/types/models';
import { useAdminMutation } from '../hooks/useAdminMutation';
import { confirmLeave, useUnsavedChanges } from '../utils/unsavedChanges';
import { AdminHeader } from './AdminHeader';
import { QueryStatus } from './QueryStatus';
import { AboutSection, ContactSection, DeliverySection } from './SettingsSections';

interface SectionConfig {
  label: string;
  Fields: typeof ContactSection;
  save: (settings: SiteSettings) => Promise<void>;
  keys: (keyof SiteSettings)[];
}

const SECTIONS = {
  contacts: {
    label: '📞 Контактні дані',
    Fields: ContactSection,
    save: updateContactSettings,
    keys: ['phone', 'email', 'address', 'workingHoursWeekdays', 'workingHoursWeekend'],
  },
  about: {
    label: '📖 Про компанію',
    Fields: AboutSection,
    save: updateAboutSettings,
    keys: ['aboutHistory', 'aboutValues', 'aboutStats'],
  },
  delivery: {
    label: '🚚 Доставка та монтаж',
    Fields: DeliverySection,
    save: updateDeliverySettings,
    keys: ['deliveryMethods', 'deliveryRates', 'deliveryNote'],
  },
} satisfies Record<string, SectionConfig>;
type Section = keyof typeof SECTIONS;

const SettingsForm = ({ section, saved }: { section: Section; saved: SiteSettings }) => {
  const { Fields, save, keys }: SectionConfig = SECTIONS[section];
  const [draft, setDraft] = useState(saved);
  // The saved version the draft was started from.
  const [base, setBase] = useState(saved);

  const isSame = (a: SiteSettings, b: SiteSettings) => hashKey(keys.map(key => a[key])) === hashKey(keys.map(key => b[key]));
  const reset = () => {
    setDraft(saved);
    setBase(saved);
  };

  const isDirty = !isSame(draft, base);
  const isOutdated = !isSame(saved, base);
  useUnsavedChanges(isDirty);

  // Nothing to lose: the form is untouched, or the new version is what this form has just saved.
  if (isOutdated && (!isDirty || isSame(saved, draft))) reset();

  const { mutate, isPending } = useAdminMutation(save, {
    invalidates: ['settings'],
    errorMessage: 'Не вдалося зберегти налаштування',
    onSuccess: () => toast.success('Налаштування збережено'),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    mutate(draft);
  };

  return (
    <form onSubmit={handleSubmit}>
      <fieldset disabled={isPending} className="space-y-8">
        {isOutdated && isDirty && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <span>Ці дані щойно змінив інший користувач. Якщо зберегти, його зміни буде перезаписано.</span>
            <Button variant="outline" size="sm" onClick={reset}>Показати нові дані</Button>
          </div>
        )}
        <Fields settings={draft} onChange={patch => setDraft(prev => ({ ...prev, ...patch }))} />
        <Button type="submit">{isPending ? 'Збереження...' : '✓ Зберегти'}</Button>
      </fieldset>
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
            onClick={() => { if (confirmLeave()) setSection(key); }}
            className={`px-6 py-3 font-bold text-sm transition-colors border-b-4 whitespace-nowrap ${section === key ? 'border-teal-500 text-teal-700' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            {SECTIONS[key].label}
          </button>
        ))}
      </div>
      <SettingsForm key={section} section={section} saved={settings.data} />
    </div>
  );
};
