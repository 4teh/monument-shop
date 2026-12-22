// src/components/shared/Input.tsx
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement> {
  label?: string;
  as?: 'input' | 'select' | 'textarea';
  children?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({ 
  label, 
  as = 'input', 
  className = '', 
  children,
  ...props 
}) => {
  const Component: React.ElementType = as;

  return (
    <div className="flex flex-col gap-1 w-full">
      {label && (
        <label className="text-sm font-bold text-gray-700">
          {label}
        </label>
      )}
      <Component
        className={`border-2 border-gray-200 rounded-lg px-4 py-2.5 w-full bg-white text-gray-900 focus:outline-none focus:border-teal-500 transition-colors disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed ${className}`}
        {...props}
      >
        {children}
      </Component>
    </div>
  );
};