import { useId, type ElementType, type InputHTMLAttributes } from 'react';

export type FieldElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

interface InputProps extends InputHTMLAttributes<FieldElement> {
  label: string;
  as?: 'input' | 'select' | 'textarea';
}

export const Input = ({ label, as = 'input', className = '', ...props }: InputProps) => {
  const id = useId();
  const Field: ElementType = as;

  return (
    <div className="flex flex-col gap-1 w-full">
      <label htmlFor={id} className="text-sm font-bold text-gray-700">{label}</label>
      <Field
        id={id}
        className={`border-2 border-gray-200 rounded-lg px-4 py-2.5 w-full bg-white text-gray-900 focus:outline-none focus:border-teal-500 transition-colors ${className}`}
        {...props}
      />
    </div>
  );
};
