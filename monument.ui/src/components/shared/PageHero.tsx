// src/components/shared/PageHero.tsx
import React from 'react';

interface PageHeroProps {
  title: React.ReactNode; // Змінили на ReactNode, щоб можна було передавати HTML (наприклад, <span>)
  description?: string;
  subtitle?: string; // Додатковий текст (як на головній)
  className?: string; // Для зміни висоти
  showDecorations?: boolean; // Перемикач для декоративних куль
  children?: React.ReactNode; // Місце для кнопок
}

export const PageHero: React.FC<PageHeroProps> = ({ 
  title, 
  description, 
  subtitle,
  className = "min-h-[40vh]", // Висота за замовчуванням
  showDecorations = false,
  children 
}) => {
  return (
    <section className={`relative bg-gradient-to-r from-slate-700 to-slate-900 flex items-center justify-center text-center text-white overflow-hidden ${className}`}>
      
      {/* Декоративні штуки (рендеряться тільки якщо showDecorations = true) */}
      {showDecorations && (
        <div className="absolute inset-0 opacity-10 sm:opacity-15 lg:opacity-20 pointer-events-none">
          <div className="absolute top-5 left-5 sm:top-10 sm:left-10 w-20 h-20 sm:w-40 sm:h-40 bg-slate-500 rounded-full blur-2xl sm:blur-3xl"></div>
          <div className="absolute bottom-5 right-5 sm:bottom-10 sm:right-10 w-20 h-20 sm:w-40 sm:h-40 bg-slate-400 rounded-full blur-2xl sm:blur-3xl"></div>
        </div>
      )}

      <div className="relative z-10 max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl sm:text-5xl lg:text-7xl font-extrabold mb-4 leading-tight">
          {title}
        </h1>
        
        {description && (
          <p className="text-lg sm:text-xl lg:text-2xl mb-4 sm:mb-6 text-slate-200">
            {description}
          </p>
        )}

        {subtitle && (
          <p className="text-sm sm:text-base lg:text-lg mb-6 sm:mb-8 text-slate-300">
            {subtitle}
          </p>
        )}

        {/* Сюди будуть потрапляти кнопки або інші елементи */}
        {children}
      </div>
    </section>
  );
};