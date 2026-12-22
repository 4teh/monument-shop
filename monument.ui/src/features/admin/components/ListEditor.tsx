import type { ReactNode } from 'react';
import { Button } from '@/components/shared/Button';

interface ListEditorProps<T> {
  title: string;
  items: T[];
  newItem: T;
  onChange: (items: T[]) => void;
  renderFields: (item: T, change: (patch: Partial<T>) => void) => ReactNode;
}

export const ListEditor = <T,>({ title, items, newItem, onChange, renderFields }: ListEditorProps<T>) => (
  <section>
    <div className="flex justify-between items-center border-b pb-2 mb-4">
      <h3 className="text-lg font-bold text-gray-900">{title}</h3>
      <Button variant="cancel" size="sm" onClick={() => onChange([...items, newItem])}>+ Додати</Button>
    </div>
    <div className="space-y-3">
      {items.map((item, index) => (
        <div key={index} className="flex gap-3 items-start bg-gray-50 p-4 rounded-lg border border-gray-200">
          <div className="flex-grow grid sm:grid-cols-6 gap-3">
            {renderFields(item, patch => onChange(items.with(index, { ...item, ...patch })))}
          </div>
          <button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))} aria-label="Прибрати" className="text-red-500 p-2 hover:bg-red-100 rounded-lg font-bold transition">✕</button>
        </div>
      ))}
    </div>
  </section>
);
