import { CloseIcon, SearchIcon } from '@/components/shared/icons';
import type { Category } from '@/types/models';
import { ALL_CATEGORIES } from '../filterProducts';

interface CatalogFiltersProps {
  categories: Category[];
  categoryId: string;
  onCategoryChange: (id: string) => void;
  search: string;
  onSearchChange: (search: string) => void;
}

export const CatalogFilters = ({ categories, categoryId, onCategoryChange, search, onSearchChange }: CatalogFiltersProps) => (
  <div className="mb-10 flex flex-col items-center gap-6">
    <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
      {[{ id: ALL_CATEGORIES, name: 'Всі моделі' }, ...categories].map(({ id, name }) => (
        <button
          key={id}
          onClick={() => onCategoryChange(id)}
          aria-pressed={id === categoryId}
          className={`px-5 py-2.5 rounded-full text-[13px] font-bold tracking-wide border transition-all duration-300 ${
            id === categoryId
              ? 'bg-ink border-ink text-gold shadow-lg scale-105'
              : 'bg-white border-slate-200 text-slate-500 hover:border-gold/50 hover:text-gold'
          }`}
        >
          {name}
        </button>
      ))}
    </div>

    <div className="relative w-full max-w-xl text-slate-400 focus-within:text-gold">
      <SearchIcon className="w-5 h-5 absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={2} />
      <input
        type="text"
        aria-label="Пошук"
        placeholder="Знайти пам'ятник за назвою..."
        value={search}
        onChange={e => onSearchChange(e.target.value)}
        className="w-full px-12 py-3.5 bg-white border border-slate-200 rounded-2xl shadow-sm focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all text-[15px] text-slate-900 placeholder-slate-400"
      />
      {search && (
        <button onClick={() => onSearchChange('')} aria-label="Очистити пошук" className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
          <CloseIcon strokeWidth={2} />
        </button>
      )}
    </div>
  </div>
);
