import { useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '@/components/shared/Button';
import { useUnsavedChanges } from '../utils/unsavedChanges';

interface FormCardProps {
  title: string;
  isSaving: boolean;
  onSubmit: () => void;
  onCancel: () => void;
  children: ReactNode;
}

export const FormCard = ({ title, isSaving, onSubmit, onCancel, children }: FormCardProps) => {
  const [isDirty, setIsDirty] = useState(false);
  useUnsavedChanges(isDirty);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} onChange={() => setIsDirty(true)} className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
      <h1 className="mb-6 text-xl font-semibold text-slate-900">{title}</h1>
      {children}
      <div className="flex gap-3 mt-6 border-t border-slate-200 pt-5">
        <Button type="submit" disabled={isSaving}>{isSaving ? 'Збереження...' : 'Зберегти'}</Button>
        <Button variant="secondary" onClick={onCancel}>Скасувати</Button>
      </div>
    </form>
  );
};
