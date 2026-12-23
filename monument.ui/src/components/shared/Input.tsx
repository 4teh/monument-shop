import { useId, type ElementType, type InputHTMLAttributes } from 'react';

export type FieldElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

interface InputProps extends InputHTMLAttributes<FieldElement> {
  label: string;
  as?: 'input' | 'select' | 'textarea';
  error?: string;
}

export const fieldClass = 'rounded-lg border px-3.5 py-2 bg-white text-slate-900 placeholder-slate-500 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold disabled:bg-slate-100 disabled:text-slate-600 transition-colors';

export const Input = ({ label, as = 'input', className = '', error, ...props }: InputProps) => {
  const id = useId();
  const Field: ElementType = as;

  return (
    <div className="flex flex-col gap-1 w-full">
      <label htmlFor={id} className="text-sm font-medium text-slate-700">{label}</label>
      <Field
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${fieldClass} w-full ${error ? 'border-red-500' : 'border-slate-300'} ${className}`}
        {...props}
      />
      {error && <p id={`${id}-error`} className="text-sm text-red-600">{error}</p>}
    </div>
  );
};
