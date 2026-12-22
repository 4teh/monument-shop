import { Input } from '@/components/shared/Input';
import type { SiteSettings } from '@/types/models';
import { ListEditor } from './ListEditor';

interface SectionProps {
  settings: SiteSettings;
  onChange: (patch: Partial<SiteSettings>) => void;
}

const Cell = ({ span, ...props }: { span: string } & Parameters<typeof Input>[0]) => (
  <div className={span}><Input {...props} /></div>
);

export const ContactSection = ({ settings, onChange }: SectionProps) => (
  <div className="grid sm:grid-cols-2 gap-5">
    <Input label="Головний телефон" value={settings.phone} onChange={e => onChange({ phone: e.target.value })} />
    <Input label="Email" type="email" value={settings.email} onChange={e => onChange({ email: e.target.value })} />
    <Cell span="sm:col-span-2" label="Адреса" value={settings.address} onChange={e => onChange({ address: e.target.value })} />
    <Input label="Будні дні" value={settings.workingHoursWeekdays} onChange={e => onChange({ workingHoursWeekdays: e.target.value })} />
    <Input label="Вихідні дні" value={settings.workingHoursWeekend} onChange={e => onChange({ workingHoursWeekend: e.target.value })} />
  </div>
);

export const AboutSection = ({ settings, onChange }: SectionProps) => (
  <div className="space-y-8">
    <Input as="textarea" label="Наша історія" className="h-40 resize-y" value={settings.aboutHistory} onChange={e => onChange({ aboutHistory: e.target.value })} />
    <ListEditor
      title="Наші цінності"
      items={settings.aboutValues}
      newItem={{ icon: '✨', title: 'Нова цінність', description: '' }}
      onChange={aboutValues => onChange({ aboutValues })}
      renderFields={(value, change) => (
        <>
          <Input label="Іконка" value={value.icon} onChange={e => change({ icon: e.target.value })} />
          <Cell span="sm:col-span-5" label="Назва" value={value.title} onChange={e => change({ title: e.target.value })} />
          <Cell span="sm:col-span-6" label="Опис" value={value.description} onChange={e => change({ description: e.target.value })} />
        </>
      )}
    />
    <ListEditor
      title="Наші досягнення"
      items={settings.aboutStats}
      newItem={{ value: '100', label: 'Новий показник' }}
      onChange={aboutStats => onChange({ aboutStats })}
      renderFields={(stat, change) => (
        <>
          <Cell span="sm:col-span-2" label="Число" value={stat.value} onChange={e => change({ value: e.target.value })} />
          <Cell span="sm:col-span-4" label="Підпис" value={stat.label} onChange={e => change({ label: e.target.value })} />
        </>
      )}
    />
  </div>
);

export const DeliverySection = ({ settings, onChange }: SectionProps) => (
  <div className="space-y-8">
    <ListEditor
      title="Способи доставки та послуги"
      items={settings.deliveryMethods}
      newItem={{ icon: '🚚', title: 'Новий спосіб', description: '', features: '' }}
      onChange={deliveryMethods => onChange({ deliveryMethods })}
      renderFields={(method, change) => (
        <>
          <Input label="Іконка" value={method.icon} onChange={e => change({ icon: e.target.value })} />
          <Cell span="sm:col-span-5" label="Назва" value={method.title} onChange={e => change({ title: e.target.value })} />
          <Cell span="sm:col-span-6" label="Опис" value={method.description} onChange={e => change({ description: e.target.value })} />
          <Cell span="sm:col-span-6" as="textarea" className="h-24 resize-y" label="Переваги (кожна з нового рядка)" value={method.features} onChange={e => change({ features: e.target.value })} />
        </>
      )}
    />
    <ListEditor
      title="Вартість доставки"
      items={settings.deliveryRates}
      newItem={{ region: 'Новий регіон', price: '0 грн', time: '1 день' }}
      onChange={deliveryRates => onChange({ deliveryRates })}
      renderFields={(rate, change) => (
        <>
          <Cell span="sm:col-span-2" label="Регіон" value={rate.region} onChange={e => change({ region: e.target.value })} />
          <Cell span="sm:col-span-2" label="Ціна" value={rate.price} onChange={e => change({ price: e.target.value })} />
          <Cell span="sm:col-span-2" label="Термін" value={rate.time} onChange={e => change({ time: e.target.value })} />
        </>
      )}
    />
    <Input as="textarea" label="Важлива примітка" className="h-24 resize-y" value={settings.deliveryNote} onChange={e => onChange({ deliveryNote: e.target.value })} />
  </div>
);
