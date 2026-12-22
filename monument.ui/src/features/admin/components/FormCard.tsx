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
    <form onSubmit={handleSubmit} onChange={() => setIsDirty(true)} className="bg-white rounded-xl p-6 sm:p-8 border-2 border-teal-100 shadow-lg animate-fade-in">
      <h2 className="text-xl font-bold mb-6 pb-3 text-gray-900 border-b-2 border-gray-100">{title}</h2>
      {children}
      <div className="flex gap-3 mt-8 pt-6 border-t border-gray-100">
        <Button type="submit" disabled={isSaving}>{isSaving ? 'Збереження...' : '✓ Зберегти'}</Button>
        <Button variant="cancel" onClick={onCancel}>Скасувати</Button>
      </div>
    </form>
  );
};
