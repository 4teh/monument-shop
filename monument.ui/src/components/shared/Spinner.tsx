// src/components/shared/Spinner.tsx
import React from 'react';

interface SpinnerProps {
  text?: string;
  size?: 'sm' | 'md' | 'lg'; // 🔥 Додали новий проп розміру
}

export const Spinner: React.FC<SpinnerProps> = ({ 
  text, 
  size = 'md' 
}) => {
  // Визначаємо розміри кола залежно від переданого size
  const sizeClasses = {
    sm: "w-6 h-6 border-2",
    md: "w-12 h-12 border-4",
    lg: "w-16 h-16 border-4"
  };

  // Визначаємо відступи (маленький спіннер не повинен мати величезних відступів)
  const wrapperClasses = {
    sm: "p-2",
    md: "py-12",
    lg: "py-16"
  };

  // Розумний дефолтний текст: для 'sm' ховаємо текст за замовчуванням, для інших залишаємо
  const displayText = text !== undefined ? text : (size === 'sm' ? '' : 'Завантаження...');

  return (
    <div className={`flex flex-col items-center justify-center ${wrapperClasses[size]}`}>
      {/* Анімоване коло */}
      <div className={`${sizeClasses[size]} border-gray-200 border-t-teal-500 rounded-full animate-spin`}></div>
      
      {/* Текст під спіннером (якщо він є) */}
      {displayText && (
        <p className={`text-gray-500 font-medium animate-pulse ${size === 'sm' ? 'text-xs mt-2' : 'mt-4'}`}>
          {displayText}
        </p>
      )}
    </div>
  );
};