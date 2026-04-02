// src/components/shared/Button.tsx
import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'cancel' | 'outline' | 'premium'| 'premiumV2';
  size?: 'sm' | 'md' | 'lg';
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
  // Базові стилі без жорсткого заокруглення, бо воно різне для варіантів
  const baseStyles = "inline-flex items-center justify-center transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed font-sans font-bold tracking-wide";
  
  const variants = {
    primary: "bg-teal-600 hover:bg-teal-700 text-white shadow-sm rounded-lg",
    secondary: "bg-slate-800 hover:bg-slate-700 text-white shadow-sm rounded-lg",
    success: "bg-green-500 hover:bg-green-600 text-white shadow-sm rounded-lg",
    danger: "bg-red-500 hover:bg-red-600 text-white shadow-sm rounded-lg",
    cancel: "bg-gray-200 hover:bg-gray-300 text-gray-700 shadow-sm rounded-lg",
    outline: "bg-transparent border-2 border-slate-700 hover:border-slate-500 text-slate-300 rounded-lg",
    premium: "bg-gradient-to-b from-[#C29A4B] to-[#B08A3C] text-[#111418] rounded-[14px] shadow-[0_4px_14px_rgba(176,138,60,0.15)] hover:shadow-[0_6px_20px_rgba(176,138,60,0.3)] hover:-translate-y-[1px] active:translate-y-0 duration-300",
    premiumV2: "bg-gradient-to-b from-[#F3D182] to-[#D4AF37] text-[#111418] rounded-[8px] border border-[#D4AF37]/30 ring-1 ring-inset ring-white/20 shadow-[0_4px_16px_rgba(212,175,55,0.25)] hover:shadow-[0_8px_24px_rgba(212,175,55,0.4)] hover:-translate-y-[1px] active:translate-y-0 duration-300",
   };

  const sizes = {
    sm: "px-4 py-2 text-xs",
    md: "px-6 py-2.5 text-[13px] sm:text-[14px]", 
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