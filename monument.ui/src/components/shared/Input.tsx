// src/components/shared/Input.tsx
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLSelectElement> {
  label?: string;
  as?: 'input' | 'select';
}

export const Input: React.FC<InputProps> = ({ label, as: Component = 'input', className = '', ...props }) => {
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
      <Component
        className={`border-2 border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500 transition-colors ${className}`}
        {...(props as any)}
      />
    </div>
  );
};