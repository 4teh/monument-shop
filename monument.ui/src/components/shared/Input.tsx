import { useId, type ElementType, type InputHTMLAttributes } from 'react';

export type FieldElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

interface InputProps extends InputHTMLAttributes<FieldElement> {
  label: string;
  as?: 'input' | 'select' | 'textarea';
  error?: string;
}

export const Input = ({ label, as = 'input', className = '', error, ...props }: InputProps) => {
  const id = useId();
  const Field: ElementType = as;

  return (
    <div className="flex flex-col gap-1 w-full">
      <label htmlFor={id} className="text-sm font-bold text-gray-700">{label}</label>
      <Field
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`border-2 ${error ? 'border-red-500' : 'border-gray-200'} rounded-lg px-4 py-2.5 w-full bg-white text-gray-900 focus:outline-none focus:border-teal-500 disabled:bg-gray-100 disabled:text-gray-600 transition-colors ${className}`}
        {...props}
      />
      {error && <p id={`${id}-error`} className="text-sm text-red-600">{error}</p>}
    </div>
  );
};
