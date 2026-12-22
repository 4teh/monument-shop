import type { ButtonHTMLAttributes } from 'react';
import { Link, type LinkProps } from 'react-router-dom';

const VARIANTS = {
  primary: 'bg-teal-700 hover:bg-teal-800 text-white shadow-sm rounded-lg',
  success: 'bg-green-500 hover:bg-green-600 text-white shadow-sm rounded-lg',
  danger: 'bg-red-500 hover:bg-red-600 text-white shadow-sm rounded-lg',
  cancel: 'bg-gray-200 hover:bg-gray-300 text-gray-700 shadow-sm rounded-lg',
  outline: 'bg-transparent border-2 border-slate-300 hover:border-slate-500 text-slate-600 rounded-lg',
  gold: 'bg-gradient-to-b from-gold-light to-gold text-ink rounded-[14px] shadow-md shadow-gold/15 hover:shadow-lg hover:shadow-gold/30 hover:-translate-y-px active:translate-y-0 duration-300',
  goldBright: 'bg-gradient-to-b from-gold-pale to-gold-bright text-ink rounded-lg border border-gold-bright/30 shadow-md shadow-gold-bright/25 hover:shadow-lg hover:shadow-gold-bright/40 hover:-translate-y-px active:translate-y-0 duration-300',
};

const SIZES = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-6 py-2.5 text-sm',
  lg: 'px-8 py-4 text-base',
};

interface ButtonStyle {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  className?: string;
}

const buttonClass = ({ variant = 'primary', size = 'md', className = '' }: ButtonStyle) =>
  `inline-flex items-center justify-center font-bold tracking-wide transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`;

export const Button = ({ variant, size, className, type = 'button', ...props }: ButtonStyle & ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type={type} className={buttonClass({ variant, size, className })} {...props} />
);

export const ButtonLink = ({ variant, size, className, ...props }: ButtonStyle & LinkProps) => (
  <Link className={buttonClass({ variant, size, className })} {...props} />
);
