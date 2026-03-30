// src/features/catalog/components/ProductCard.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '@/types/models';

// 🔥 Константа для правильного відображення зображень з бекенду
const BASE_URL = "https://localhost:5001"; 

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  
  // Функція для побудови повного шляху до зображення
  const getImageUrl = (url: string) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${BASE_URL}${url}`;
  };

  return (
    <Link to={`/product/${product.id}`} className="group h-full flex outline-none">
      <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col border border-gray-100 w-full transform group-hover:-translate-y-1">
        
        {/* ЗОБРАЖЕННЯ */}
        <div className="bg-gray-50 h-56 sm:h-64 flex items-center justify-center relative overflow-hidden">
          {product.images && product.images.length > 0 ? (
            <img
              src={getImageUrl(product.images[0])}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy" // 🔥 Оптимізація для швидкості завантаження сторінки
            />
          ) : (
            <div className="flex flex-col items-center text-gray-400 group-hover:scale-105 transition-transform duration-500">
              <span className="text-4xl mb-2">📸</span>
              <span className="text-xs font-bold uppercase tracking-wider">Без фото</span>
            </div>
          )}
        </div>

        {/* ІНФОРМАЦІЯ */}
        <div className="p-5 flex flex-col flex-grow">
          <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-teal-600 transition-colors">
            {product.name}
          </h3>
          
          <p className="text-gray-500 text-sm mb-4 line-clamp-2 flex-grow">
            {product.description || <span className="italic text-gray-400">Опис відсутній</span>}
          </p>
          
          {/* ФУТЕР КАРТКИ З ЦІНОЮ */}
          <div className="pt-4 border-t border-gray-100 mt-auto flex items-end justify-between">
            <div>
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-1">
                Орієнтовна ціна
              </span>
              <span className="text-2xl font-black text-teal-600">
                {product.price.toLocaleString('uk-UA')} ₴
              </span>
            </div>
            
            {/* Візуальний акцент (Стрілочка при наведенні) */}
            <div className="w-10 h-10 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center group-hover:bg-teal-500 group-hover:text-white transition-colors">
              <span className="text-lg font-bold">→</span>
            </div>
          </div>
        </div>

      </div>
    </Link>
  );
};