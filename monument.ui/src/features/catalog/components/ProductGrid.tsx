// src/features/catalog/components/ProductGrid.tsx
import React from 'react';
import type { Product } from '@/types/models';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
}

export const ProductGrid: React.FC<ProductGridProps> = ({ products }) => {
  // Порожній стан винесено окремо для чистоти
  if (products.length === 0) {
    return (
      <div className="w-full text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm animate-fade-in">
        <span className="text-5xl block mb-4">🔍</span>
        <p className="text-xl font-bold text-gray-800">Товарів не знайдено</p>
        <p className="text-gray-500 mt-2">Спробуйте змінити категорію або параметри фільтрації.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8 animate-fade-in">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};