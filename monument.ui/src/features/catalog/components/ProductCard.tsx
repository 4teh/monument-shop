import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { CartIcon } from '@/components/shared/icons';
import { ProductImage } from '@/components/shared/ProductImage';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/types/models';
import { formatPrice } from '@/utils/format';

export const ProductCard = ({ product }: { product: Product }) => {
  const cart = useCart();

  const handleAdd = () => {
    cart.add(product.id);
    toast.success('Додано в кошик');
  };

  return (
    <article className="group relative flex flex-col bg-white rounded-2xl shadow-sm hover:shadow-xl border border-slate-100 hover:border-gold/30 overflow-hidden transition-all duration-500 hover:-translate-y-1.5">
      <div className="bg-slate-50 aspect-[3/4] overflow-hidden">
        <ProductImage url={product.images[0]} alt="" />
      </div>

      <div className="p-5 sm:p-6 flex flex-col flex-grow">
        <h3 className="text-lg sm:text-xl font-serif font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-gold transition-colors duration-300">
          {/* The link covers the whole card; the button below is raised above it. */}
          <Link to={`/product/${product.id}`} className="after:absolute after:inset-0">{product.name}</Link>
        </h3>
        <p className="text-slate-500 text-[13px] leading-relaxed mb-6 line-clamp-2">{product.description}</p>

        <div className="mt-auto pt-4 border-t border-slate-100 flex items-end justify-between gap-3">
          <div>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest block mb-1">Орієнтовна ціна</span>
            <span className="text-xl sm:text-2xl font-serif font-bold text-gold">{formatPrice(product.price)}</span>
          </div>
          <button
            onClick={handleAdd}
            aria-label={`Додати в кошик: ${product.name}`}
            title="Додати в кошик"
            className="relative w-10 h-10 rounded-full bg-slate-50 border border-slate-200 text-slate-500 flex items-center justify-center flex-shrink-0 hover:bg-gold hover:border-gold hover:text-white transition-colors duration-300 shadow-sm"
          >
            <CartIcon />
          </button>
        </div>
      </div>
    </article>
  );
};
