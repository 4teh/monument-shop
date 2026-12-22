// src/pages/Cart.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/shared/Button';
import { Spinner } from '@/components/shared/Spinner';
import { useCart } from '@/context/CartContext';
import { useCartItems } from '@/features/ordering/useCartItems';
import { formatPrice } from '@/utils/format';
import { getImageUrl } from '@/utils/imageUrl';
import { usePageTitle } from '@/utils/usePageTitle';

const stepButton = 'w-10 h-10 text-lg text-slate-600 hover:text-[#B08A3C] disabled:opacity-30 disabled:hover:text-slate-600';

export const Cart: React.FC = () => {
  usePageTitle('Кошик');
  const { lines, setQuantity, remove } = useCart();
  const { items, missingIds, total, isLoading, hasError } = useCartItems();

  if (lines.length === 0) {
    return (
      <section className="flex flex-col items-center text-center px-4 py-32 bg-[#FDFDFB]">
        <h1 className="text-3xl font-serif font-bold text-slate-900 mb-3">Кошик порожній</h1>
        <p className="text-slate-500 mb-8 max-w-md">Додайте вироби з каталогу, щоб оформити замовлення.</p>
        <Button as={Link} to="/" variant="premium">До каталогу</Button>
      </section>
    );
  }

  if (isLoading) return <div className="py-32"><Spinner text="Завантажуємо кошик..." /></div>;

  if (hasError) {
    return <p className="py-32 text-center text-slate-500">Не вдалося завантажити кошик. Оновіть сторінку.</p>;
  }

  return (
    <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <h1 className="text-3xl lg:text-4xl font-serif font-bold text-slate-900 mb-8">Кошик</h1>

      {missingIds.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          <span>Деяких товарів уже немає в каталозі: {missingIds.length}.</span>
          <button onClick={() => missingIds.forEach(remove)} className="font-bold underline">Прибрати їх</button>
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_340px] gap-8 items-start">
        <ul className="divide-y divide-slate-100 bg-white rounded-2xl border border-slate-100 shadow-sm">
          {items.map(({ product, quantity }) => (
            <li key={product.id} className="flex gap-4 sm:gap-6 p-4 sm:p-6">
              <Link to={`/product/${product.id}`} className="w-20 sm:w-24 aspect-[3/4] flex-shrink-0 rounded-lg overflow-hidden bg-slate-50">
                {product.images[0] && <img src={getImageUrl(product.images[0])} alt="" className="w-full h-full object-cover" />}
              </Link>
              <div className="flex-1 min-w-0 flex flex-col gap-3">
                <div className="flex justify-between gap-3">
                  <Link to={`/product/${product.id}`} className="font-serif font-bold text-lg text-slate-900 hover:text-[#B08A3C] transition-colors">{product.name}</Link>
                  <button onClick={() => remove(product.id)} aria-label={`Прибрати ${product.name}`} className="text-slate-400 hover:text-red-500 self-start px-1">✕</button>
                </div>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center rounded-lg border border-slate-200">
                    <button onClick={() => setQuantity(product.id, quantity - 1)} disabled={quantity <= 1} aria-label="Зменшити кількість" className={stepButton}>−</button>
                    <span className="w-8 text-center font-bold tabular-nums" aria-live="polite">{quantity}</span>
                    <button onClick={() => setQuantity(product.id, quantity + 1)} aria-label="Збільшити кількість" className={stepButton}>+</button>
                  </div>
                  <span className="font-serif font-bold text-xl text-[#B08A3C] tabular-nums">{formatPrice(product.price * quantity)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="lg:sticky lg:top-[130px] bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex justify-between items-baseline mb-2">
            <span className="text-slate-500">Разом</span>
            <span className="text-2xl font-serif font-bold text-slate-900 tabular-nums">{formatPrice(total)}</span>
          </div>
          <p className="text-xs text-slate-400 mb-6">Вартість доставки й монтажу менеджер узгодить після оформлення.</p>
          {items.length > 0 && missingIds.length === 0 && (
            <Button as={Link} to="/checkout" variant="premiumV2" className="w-full py-4">Оформити замовлення</Button>
          )}
          <Link to="/" className="block text-center text-sm text-slate-500 hover:text-[#B08A3C] mt-4">Продовжити покупки</Link>
        </aside>
      </div>
    </section>
  );
};
