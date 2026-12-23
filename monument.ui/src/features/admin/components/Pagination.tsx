import { Button } from '@/components/shared/Button';

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

export const Pagination = ({ page, totalPages, onChange }: PaginationProps) => {
  // The last item of the last page could have been deleted.
  const current = Math.min(page, Math.max(totalPages, 1));
  if (totalPages <= 1 && page === 1) return null;

  return (
    <nav aria-label="Сторінки" className="flex items-center justify-center gap-4 text-sm text-slate-600">
      <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => onChange(current === page ? page - 1 : current)}>Назад</Button>
      <span>Сторінка {page} з {totalPages}</span>
      <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Далі</Button>
    </nav>
  );
};
