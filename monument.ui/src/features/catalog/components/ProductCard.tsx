import React from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '@/types/models';
import { CartIcon } from '@/components/shared/CartIcon';
import { useCart } from '@/context/CartContext';
import { notify } from '@/services/toast';
import { getImageUrl } from '@/utils/imageUrl';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const cart = useCart();

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault(); // Картка сама є посиланням
    cart.add(product.id);
    notify.success('Додано в кошик');
  };

  return (
    <Link to={`/product/${product.id}`} className="group h-full flex outline-none">
      <div className="bg-white rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-xl transition-all duration-500 overflow-hidden flex flex-col border border-slate-100 hover:border-[#B08A3C]/30 w-full transform group-hover:-translate-y-1.5">
        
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
            
            <button
              type="button"
              onClick={handleAdd}
              aria-label={`Додати в кошик: ${product.name}`}
              title="Додати в кошик"
              className="w-10 h-10 rounded-full bg-slate-50 border border-slate-200 text-slate-500 flex items-center justify-center hover:bg-[#B08A3C] hover:border-[#B08A3C] hover:text-white transition-all duration-300 shadow-sm flex-shrink-0 ml-3"
            >
              <CartIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

      </div>
    </Link>
  );
};