import type { UseQueryResult } from '@tanstack/react-query';
import { Button } from '@/components/shared/Button';
import { Spinner } from '@/components/shared/Spinner';

/** Shown while the data of a tab is missing: it is either loading or failed to load. */
export const QueryStatus = ({ queries }: { queries: UseQueryResult[] }) => {
  const failed = queries.filter(query => query.isError);
  if (failed.length === 0) return <Spinner />;

  return (
    <div role="alert" className="text-center py-24">
      <p className="text-slate-700 font-bold mb-4">Не вдалося завантажити дані</p>
      <Button onClick={() => failed.forEach(query => query.refetch())}>Спробувати ще раз</Button>
    </div>
  );
};
