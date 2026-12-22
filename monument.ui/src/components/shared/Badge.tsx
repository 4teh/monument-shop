import type { ReactNode } from 'react';

const VARIANTS = {
  gray: 'bg-gray-100 text-gray-700 border-gray-200',
  yellow: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  blue: 'bg-blue-100 text-blue-800 border-blue-200',
  green: 'bg-green-100 text-green-800 border-green-200',
  red: 'bg-red-100 text-red-800 border-red-200',
  orange: 'bg-orange-100 text-orange-800 border-orange-200',
  teal: 'bg-teal-50 text-teal-700 border-teal-100',
};

export type BadgeVariant = keyof typeof VARIANTS;

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export const Badge = ({ children, variant = 'gray', className = 'uppercase tracking-wider text-[10px] whitespace-nowrap' }: BadgeProps) => (
  <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-md font-bold border shadow-sm ${VARIANTS[variant]} ${className}`}>
    {children}
  </span>
);
