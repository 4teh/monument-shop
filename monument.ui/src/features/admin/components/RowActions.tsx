import { Button } from '@/components/shared/Button';

interface RowActionsProps {
  onEdit: () => void;
  /** Without it the row cannot be deleted. */
  onDelete?: () => void;
  /** The question asked before deleting. */
  confirmText: string;
}

export const RowActions = ({ onEdit, onDelete, confirmText }: RowActionsProps) => (
  <div className="flex justify-center gap-2">
    <Button variant="outline" size="sm" onClick={onEdit} title="Редагувати" aria-label="Редагувати">✎</Button>
    {onDelete && <Button variant="danger" size="sm" onClick={() => { if (window.confirm(confirmText)) onDelete(); }} title="Видалити" aria-label="Видалити">🗑</Button>}
  </div>
);
