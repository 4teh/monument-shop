// src/components/shared/Button.tsx
import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  // 🔥 Додали 'premium' для нашого золотого стилю
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'cancel' | 'outline' | 'premium';
  size?: 'sm' | 'md' | 'lg';
  // 🔥 Дозволяє кнопці бути посиланням <a> або <Link>
  as?: React.ElementType;
  href?: string;
  to?: string;
}

export const Button: React.FC<ButtonProps> = ({ 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  as: Component = 'button',
  children, 
  ...props 
}) => {
  const baseStyles = "inline-flex items-center justify-center rounded-[12px] transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed font-sans font-bold tracking-wide";
  
  const variants = {
    primary: "bg-teal-600 hover:bg-teal-700 text-white shadow-sm",
    secondary: "bg-slate-800 hover:bg-slate-700 text-white shadow-sm",
    success: "bg-green-500 hover:bg-green-600 text-white shadow-sm",
    danger: "bg-red-500 hover:bg-red-600 text-white shadow-sm",
    cancel: "bg-gray-200 hover:bg-gray-300 text-gray-700 shadow-sm",
    outline: "bg-transparent border-2 border-slate-700 hover:border-slate-500 text-slate-300",
    // 🔥 Наш елітний бронзово-золотий стиль
    premium: "bg-gradient-to-b from-[#C29A4B] to-[#B08A3C] text-[#111418] shadow-[0_4px_14px_rgba(176,138,60,0.15)] hover:shadow-[0_6px_20px_rgba(176,138,60,0.3)] hover:-translate-y-[1px]",
  };

  const sizes = {
    sm: "px-4 py-2 text-xs",
    md: "px-6 py-2.5 text-sm sm:text-[15px]", 
    lg: "px-8 py-3.5 text-[15px] sm:text-base",
  };

  return (
    <Component 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`} 
      {...(props as any)}
    >
      {children}
    </Component>
  );
};