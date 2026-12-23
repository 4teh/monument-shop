import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { PencilIcon, TrashIcon } from '@/components/shared/icons';

interface RowActionsProps {
  onEdit: () => void;
  /** Without it the row cannot be deleted. */
  onDelete?: () => void;
  /** The question asked before deleting. */
  confirmText: string;
  /** More actions, shown before these. */
  children?: ReactNode;
}

const IconButton = ({ title, className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type="button" title={title} aria-label={title} className={`rounded-lg p-2 text-slate-500 transition-colors ${className}`} {...props} />
);

export const RowActions = ({ onEdit, onDelete, confirmText, children }: RowActionsProps) => (
  <div className="flex items-center justify-end gap-1">
    {children}
    <IconButton title="Редагувати" onClick={onEdit} className="hover:bg-slate-100 hover:text-slate-900"><PencilIcon /></IconButton>
    {onDelete && (
      <IconButton title="Видалити" onClick={() => { if (window.confirm(confirmText)) onDelete(); }} className="hover:bg-red-50 hover:text-red-700"><TrashIcon /></IconButton>
    )}
  </div>
);
