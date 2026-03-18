// src/features/catalog/components/ProductCard.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '@/types/models'; // 🔥 Змінено імпорт

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => (
  <Link to={`/product/${product.id}`}>
    <div className="group bg-white rounded-lg sm:rounded-xl shadow-md hover:shadow-xl transition overflow-hidden cursor-pointer h-full flex flex-col border border-gray-100">
      
      <div className="bg-gray-100 h-48 sm:h-56 flex items-center justify-center relative overflow-hidden">
        {product.images && product.images.length > 0 ? (
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
        ) : (
          <div className="flex flex-col items-center text-gray-400 group-hover:scale-105 transition duration-500">
            <span className="text-4xl mb-2">📸</span>
            <span className="text-sm font-medium">Фото очікується</span>
          </div>
        )}
      </div>

      <div className="p-4 sm:p-6 flex flex-col flex-grow">
        <h3 className="text-base sm:text-xl font-bold text-gray-800 mb-2 line-clamp-2 group-hover:text-teal-600 transition">
          {product.name}
        </h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex-grow">
          {product.description || <span className="italic text-gray-400">Опис відсутній</span>}
        </p>
        <div className="pt-4 border-t border-gray-100 mt-auto">
          <span className="text-lg sm:text-2xl font-black text-teal-600">
            {product.price.toLocaleString('uk-UA')} ₴
          </span>
        </div>
      </div>

    </div>
  </Link>
);