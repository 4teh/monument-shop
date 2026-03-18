// src/components/shared/Badge.tsx
import React from 'react';

// Визначаємо всі можливі кольори, які ми використовуємо в адмінці
export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'gray' | 'yellow' | 'blue' | 'green' | 'red' | 'orange' | 'teal' | 'indigo';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ 
  children, 
  variant = 'gray', 
  className = '' 
}) => {
  // Словник стилів для кожного кольору
  const variants = {
    gray: 'bg-gray-100 text-gray-700 border-gray-200',
    yellow: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    blue: 'bg-blue-100 text-blue-800 border-blue-200',
    green: 'bg-green-100 text-green-800 border-green-200',
    red: 'bg-red-100 text-red-800 border-red-200',
    orange: 'bg-orange-100 text-orange-800 border-orange-200',
    teal: 'bg-teal-50 text-teal-700 border-teal-100',
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-100',
  };

  // Базові стилі для всіх бейджів
  const baseStyles = 'inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border shadow-sm';

  return (
    <span className={`${baseStyles} ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};