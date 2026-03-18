// src/components/shared/Spinner.tsx
import React from 'react';

interface SpinnerProps {
  text?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({ text = 'Завантаження...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      {/* Анімоване коло з Tailwind */}
      <div className="w-12 h-12 border-4 border-gray-200 border-t-teal-500 rounded-full animate-spin"></div>
      {/* Текст під спіннером */}
      <p className="mt-4 text-gray-500 font-medium animate-pulse">{text}</p>
    </div>
  );
};