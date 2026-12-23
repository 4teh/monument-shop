import type { ReactNode } from 'react';
import { Button } from '@/components/shared/Button';
import { TrashIcon } from '@/components/shared/icons';

interface ListEditorProps<T> {
  title: string;
  items: T[];
  newItem: T;
  onChange: (items: T[]) => void;
  renderFields: (item: T, change: (patch: Partial<T>) => void) => ReactNode;
}

export const ListEditor = <T,>({ title, items, newItem, onChange, renderFields }: ListEditorProps<T>) => (
  <section>
    <div className="flex justify-between items-center mb-3">
      <h3 className="font-semibold text-slate-900">{title}</h3>
      <Button variant="secondary" size="sm" onClick={() => onChange([...items, newItem])}>Додати</Button>
    </div>
    <div className="space-y-3">
      {items.map((item, index) => (
        <div key={index} className="flex gap-3 items-start bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex-grow grid sm:grid-cols-6 gap-3">
            {renderFields(item, patch => onChange(items.with(index, { ...item, ...patch })))}
          </div>
          <button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))} aria-label="Прибрати" className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-700"><TrashIcon /></button>
        </div>
      ))}
    </div>
  </section>
);
