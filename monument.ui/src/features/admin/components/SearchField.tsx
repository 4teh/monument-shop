import { fieldClass } from '@/components/shared/Input';

interface SearchFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export const SearchField = ({ label, value, onChange }: SearchFieldProps) => (
  <input
    type="search"
    aria-label={label}
    placeholder={label}
    maxLength={100}
    value={value}
    onChange={e => onChange(e.target.value)}
    className={`${fieldClass} min-w-[220px] flex-1 border-slate-300 text-sm`}
  />
);
