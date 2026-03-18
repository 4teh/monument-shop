// src/features/catalog/components/ProductGrid.tsx
import React from 'react';
import type { Product } from '@/types/models'; // 🔥 Змінено імпорт
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
}

export const ProductGrid: React.FC<ProductGridProps> = ({ products }) => (
  <div className="products-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
    {products.length > 0 ? (
      products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))
    ) : (
      <div className="col-span-full text-center py-16 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
        <span className="text-4xl block mb-2">🔍</span>
        <p className="text-gray-500 font-medium">Товарів у цій категорії поки немає</p>
      </div>
    )}
  </div>
);