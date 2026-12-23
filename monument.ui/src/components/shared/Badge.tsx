import type { ReactNode } from 'react';

const VARIANTS = {
  gray: 'bg-slate-100 text-slate-700',
  yellow: 'bg-yellow-100 text-yellow-800',
  blue: 'bg-blue-100 text-blue-800',
  green: 'bg-green-100 text-green-800',
  red: 'bg-red-100 text-red-800',
  orange: 'bg-orange-100 text-orange-800',
};

export type BadgeVariant = keyof typeof VARIANTS;

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
}

export const Badge = ({ children, variant = 'gray' }: BadgeProps) => (
  <span className={`inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ${VARIANTS[variant]}`}>
    {children}
  </span>
);
