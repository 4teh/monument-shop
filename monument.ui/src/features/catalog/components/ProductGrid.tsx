// src/features/catalog/components/ProductGrid.tsx
import React from 'react';
import type { Product } from '@/types/models';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
}

export const ProductGrid: React.FC<ProductGridProps> = ({ products }) => {
  
  if (products.length === 0) {
    return (
      <div className="w-full max-w-2xl mx-auto text-center py-24 bg-white rounded-2xl border border-slate-100 shadow-sm animate-fade-in flex flex-col items-center">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-5 border border-slate-100 shadow-inner">
          <svg className="w-8 h-8 text-[#B08A3C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <h3 className="text-2xl font-serif font-bold text-slate-900 mb-2">
          Товарів не знайдено
        </h3>
        <p className="text-slate-500 text-[14px] max-w-sm">
          За вашим запитом нічого не знайдено. Спробуйте змінити категорію або параметри пошуку.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 lg:gap-10 animate-fade-in">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};