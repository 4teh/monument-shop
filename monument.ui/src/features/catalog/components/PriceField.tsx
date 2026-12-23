import { fieldClass } from '@/components/shared/Input';

interface PriceFieldProps {
  label: string;
  placeholder: string;
  value?: number;
  onCommit: (value: string) => void;
}

/** Applied on Enter or when the field is left: half of a price would only empty the catalog. */
export const PriceField = ({ label, placeholder, value, onCommit }: PriceFieldProps) => (
  <input
    key={value}
    type="text"
    inputMode="numeric"
    maxLength={8}
    aria-label={label}
    placeholder={placeholder}
    defaultValue={value}
    onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }}
    onBlur={e => {
      const digits = e.currentTarget.value.replace(/\D/g, '');
      e.currentTarget.value = digits;
      if (digits !== String(value ?? '')) onCommit(digits);
    }}
    className={`${fieldClass} w-full border-slate-200 text-sm sm:w-28`}
  />
);
