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
    <Input label="Головний телефон" maxLength={50} value={settings.phone} onChange={e => onChange({ phone: e.target.value })} />
    <Input label="Email" type="email" maxLength={200} value={settings.email} onChange={e => onChange({ email: e.target.value })} />
    <Cell span="sm:col-span-2" label="Адреса" maxLength={300} value={settings.address} onChange={e => onChange({ address: e.target.value })} />
    <Input label="Будні дні" maxLength={100} value={settings.workingHoursWeekdays} onChange={e => onChange({ workingHoursWeekdays: e.target.value })} />
    <Input label="Вихідні дні" maxLength={100} value={settings.workingHoursWeekend} onChange={e => onChange({ workingHoursWeekend: e.target.value })} />
  </div>
);

export const AboutSection = ({ settings, onChange }: SectionProps) => (
  <div className="space-y-8">
    <Input as="textarea" label="Наша історія" className="h-40 resize-y" maxLength={10000} value={settings.aboutHistory} onChange={e => onChange({ aboutHistory: e.target.value })} />
    <ListEditor
      title="Наші цінності"
      items={settings.aboutValues}
      newItem={{ icon: '', title: 'Нова цінність', description: '' }}
      onChange={aboutValues => onChange({ aboutValues })}
      renderFields={(value, change) => (
        <>
          <Input label="Іконка" maxLength={200} value={value.icon} onChange={e => change({ icon: e.target.value })} />
          <Cell span="sm:col-span-5" label="Назва" maxLength={200} value={value.title} onChange={e => change({ title: e.target.value })} />
          <Cell span="sm:col-span-6" label="Опис" maxLength={1000} value={value.description} onChange={e => change({ description: e.target.value })} />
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
          <Cell span="sm:col-span-2" label="Число" maxLength={200} value={stat.value} onChange={e => change({ value: e.target.value })} />
          <Cell span="sm:col-span-4" label="Підпис" maxLength={200} value={stat.label} onChange={e => change({ label: e.target.value })} />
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
      newItem={{ icon: '', title: 'Новий спосіб', description: '', features: '' }}
      onChange={deliveryMethods => onChange({ deliveryMethods })}
      renderFields={(method, change) => (
        <>
          <Input label="Іконка" maxLength={200} value={method.icon} onChange={e => change({ icon: e.target.value })} />
          <Cell span="sm:col-span-5" label="Назва" maxLength={200} value={method.title} onChange={e => change({ title: e.target.value })} />
          <Cell span="sm:col-span-6" label="Опис" maxLength={1000} value={method.description} onChange={e => change({ description: e.target.value })} />
          <Cell span="sm:col-span-6" as="textarea" className="h-24 resize-y" label="Переваги (кожна з нового рядка)" maxLength={1000} value={method.features} onChange={e => change({ features: e.target.value })} />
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
          <Cell span="sm:col-span-2" label="Регіон" maxLength={200} value={rate.region} onChange={e => change({ region: e.target.value })} />
          <Cell span="sm:col-span-2" label="Ціна" maxLength={200} value={rate.price} onChange={e => change({ price: e.target.value })} />
          <Cell span="sm:col-span-2" label="Термін" maxLength={200} value={rate.time} onChange={e => change({ time: e.target.value })} />
        </>
      )}
    />
    <Input as="textarea" label="Важлива примітка" className="h-24 resize-y" maxLength={1000} value={settings.deliveryNote} onChange={e => onChange({ deliveryNote: e.target.value })} />
  </div>
);

export const OrderGuideSection = ({ settings, onChange }: SectionProps) => (
  <div className="space-y-8">
    <ListEditor
      title="Кроки замовлення"
      items={settings.orderSteps}
      newItem={{ title: 'Новий крок', description: '' }}
      onChange={orderSteps => onChange({ orderSteps })}
      renderFields={(step, change) => (
        <>
          <Cell span="sm:col-span-6" label="Назва" maxLength={200} value={step.title} onChange={e => change({ title: e.target.value })} />
          <Cell span="sm:col-span-6" as="textarea" className="h-20 resize-y" label="Опис" maxLength={1000} value={step.description} onChange={e => change({ description: e.target.value })} />
        </>
      )}
    />
    <ListEditor
      title="Питання й відповіді"
      items={settings.questions}
      newItem={{ question: 'Нове питання', answer: '' }}
      onChange={questions => onChange({ questions })}
      renderFields={(item, change) => (
        <>
          <Cell span="sm:col-span-6" label="Питання" maxLength={300} value={item.question} onChange={e => change({ question: e.target.value })} />
          <Cell span="sm:col-span-6" as="textarea" className="h-24 resize-y" label="Відповідь" maxLength={2000} value={item.answer} onChange={e => change({ answer: e.target.value })} />
        </>
      )}
    />
  </div>
);
