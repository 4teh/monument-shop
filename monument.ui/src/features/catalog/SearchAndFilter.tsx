// src/features/catalog/SearchAndFilter.tsx
import React from 'react';
import type { Category } from '@/types/models';

interface SearchAndFilterProps {
  onCategoryChange: (category: string) => void;
  categories: Category[];
}

export const SearchAndFilter: React.FC<SearchAndFilterProps> = ({ onCategoryChange, categories }) => (
  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 mb-8">
    
    {/* Поле пошуку (поки не функціональне, як і в оригіналі) */}
    <div className="relative flex-1">
      <input
        type="text"
        placeholder="Пошук за назвою пам'ятника..."
        className="w-full border-2 border-gray-300 rounded-lg py-2.5 sm:py-3 pl-10 sm:pl-11 pr-4 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition shadow-sm"
      />
      <span className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-base sm:text-xl">
        🔍
      </span>
    </div>

    {/* Фільтр категорій */}
    <select
      onChange={(e) => onCategoryChange(e.target.value)}
      className="border-2 border-gray-300 rounded-lg py-2.5 sm:py-3 px-4 w-full sm:w-64 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition shadow-sm font-semibold text-gray-700 bg-white cursor-pointer"
    >
      <option value="all">Всі категорії</option>
      {categories.map((cat) => (
        <option key={cat.id} value={cat.id}>
          {cat.name}
        </option>
      ))}
    </select>
  </div>
);