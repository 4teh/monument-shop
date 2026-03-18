// src/components/shared/Button.tsx
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'cancel' | 'outline';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({ 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  children, 
  ...props 
}) => {
  const baseStyles = "inline-flex items-center justify-center rounded-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-green-500 hover:bg-green-600 text-white shadow-sm font-bold",
    secondary: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm font-bold",
    success: "bg-green-500 hover:bg-green-600 text-white shadow-sm font-semibold", // Твій варіант
    danger: "bg-red-500 hover:bg-red-600 text-white shadow-sm font-bold",
    cancel: "bg-gray-200 hover:bg-gray-300 text-gray-700 shadow-sm font-semibold",
    outline: "bg-transparent border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-semibold",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    // 🔥 md тепер точно як твій ручний код:
    md: "px-5 py-2.5 text-base", 
    // 🔥 lg для особливих випадків:
    lg: "px-8 py-3.5 text-lg",
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`} 
      {...props}
    >
      {children}
    </button>
  );
};