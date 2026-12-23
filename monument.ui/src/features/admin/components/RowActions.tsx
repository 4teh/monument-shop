import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { PencilIcon, TrashIcon } from '@/components/shared/icons';

interface RowActionsProps {
  onEdit: () => void;
  /** Without it there is no delete button. */
  onDelete?: () => void;
  /** Why this row cannot be deleted. The button stays, so that the columns of icons are even. */
  deleteBlockedReason?: string;
  /** The question asked before deleting. */
  confirmText: string;
  /** More actions, shown before these. */
  children?: ReactNode;
}

const IconButton = ({ title, className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type="button" title={title} aria-label={title} className={`rounded-lg p-2 text-slate-500 transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${className}`} {...props} />
);

export const RowActions = ({ onEdit, onDelete, deleteBlockedReason, confirmText, children }: RowActionsProps) => (
  <div className="flex items-center justify-end gap-1">
    {children}
    <IconButton title="Редагувати" onClick={onEdit} className="hover:bg-slate-100 hover:text-slate-900"><PencilIcon /></IconButton>
    {onDelete && (
      <IconButton title={deleteBlockedReason ?? 'Видалити'} disabled={deleteBlockedReason !== undefined} onClick={() => { if (window.confirm(confirmText)) onDelete(); }} className="enabled:hover:bg-red-50 enabled:hover:text-red-700"><TrashIcon /></IconButton>
    )}
  </div>
);
