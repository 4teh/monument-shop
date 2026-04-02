// src/features/catalog/components/ProductCard.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '@/types/models';

const BASE_URL = "https://localhost:5001"; 

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const getImageUrl = (url: string) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${BASE_URL}${url}`;
  };

  return (
    <Link to={`/product/${product.id}`} className="group h-full flex outline-none">
      <div className="bg-white rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-xl transition-all duration-500 overflow-hidden flex flex-col border border-slate-100 hover:border-[#B08A3C]/30 w-full transform group-hover:-translate-y-1.5">
        
        {/* ЗОБРАЖЕННЯ (🔥 Пропорція 3 до 4) */}
        <div className="bg-slate-50 w-full aspect-[3/4] flex items-center justify-center relative overflow-hidden">
          {product.images && product.images.length > 0 ? (
            <img
              src={getImageUrl(product.images[0])}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              loading="lazy"
            />
          ) : (
            <div className="flex flex-col items-center text-slate-300 group-hover:scale-105 transition-transform duration-500">
              <svg className="w-12 h-12 mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Фото очікується</span>
            </div>
          )}
        </div>

        {/* ІНФОРМАЦІЯ */}
        <div className="p-5 sm:p-6 flex flex-col flex-grow">
          <h3 className="text-lg sm:text-xl font-serif font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-[#B08A3C] transition-colors duration-300">
            {product.name}
          </h3>
          
          <p className="text-slate-500 text-[13px] leading-relaxed mb-6 line-clamp-2 flex-grow">
            {product.description || <span className="italic text-slate-400">Опис відсутній</span>}
          </p>
          
          {/* ФУТЕР КАРТКИ З ЦІНОЮ */}
          <div className="pt-4 border-t border-slate-100 mt-auto flex items-end justify-between">
            <div>
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest block mb-1">
                Орієнтовна ціна
              </span>
              <span className="text-xl sm:text-2xl font-serif font-bold text-[#B08A3C]">
                {product.price.toLocaleString('uk-UA')} <span className="text-base text-[#B08A3C]/70">₴</span>
              </span>
            </div>
            
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-50 border border-slate-100 text-slate-400 flex items-center justify-center group-hover:bg-[#B08A3C] group-hover:border-[#B08A3C] group-hover:text-white transition-all duration-300 shadow-sm flex-shrink-0 ml-3">
              <svg className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </div>
          </div>
        </div>

      </div>
    </Link>
  );
};