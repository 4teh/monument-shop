import { useState } from 'react';
import { isAxiosError } from 'axios';
import toast from 'react-hot-toast';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/shared/Button';
import { ArrowLeftIcon } from '@/components/shared/icons';
import { PageMessage } from '@/components/shared/PageMessage';
import { Spinner } from '@/components/shared/Spinner';
import { useCart } from '@/context/CartContext';
import { ProductGallery } from '@/features/catalog/components/ProductGallery';
import { SimilarProducts } from '@/features/catalog/components/SimilarProducts';
import { OrderModal } from '@/features/orders/OrderModal';
import { useCategories, useMaterials, useProduct } from '@/services/queries';
import type { Product } from '@/types/models';
import { formatPrice } from '@/utils/format';
import { usePageTitle } from '@/utils/usePageTitle';

const ProductView = ({ product }: { product: Product }) => {
  usePageTitle(product.name);
  const navigate = useNavigate();
  const { key: locationKey } = useLocation();
  const cart = useCart();
  const category = useCategories().data?.find(c => c.id === product.categoryId && c.isVisible && !c.isSystem);
  const materials = useMaterials().data?.filter(m => product.materialIds.includes(m.id)) ?? [];
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);

  // Going back restores the scroll position. The first page of a visit has the key 'default' and nothing behind it.
  const handleBack = () => (locationKey === 'default' ? navigate('/') : navigate(-1));

  const handleAddToCart = () => {
    cart.add(product.id);
    toast.success('Додано в кошик');
  };

  return (
    <section className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 pt-6 pb-12 lg:pb-20 animate-fade-in">
      <button onClick={handleBack} className="inline-flex items-center gap-3 mb-6 text-[11px] uppercase tracking-widest font-bold text-slate-500 hover:text-gold transition-colors">
        <ArrowLeftIcon strokeWidth={2} /> Назад до каталогу
      </button>

      <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
        <ProductGallery images={product.images} name={product.name} />

        <div className="flex flex-col">
          {category && (
            <Link to={`/?category=${category.id}`} className="self-start text-[10px] text-gold-dark font-bold tracking-[0.2em] uppercase mb-3 hover:underline">
              {category.name}
            </Link>
          )}
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 mb-7 leading-tight">{product.name}</h1>

          <h2 className="text-sm font-bold text-slate-900 mb-3 uppercase tracking-widest">Опис виробу</h2>
          <p className="text-slate-600 leading-relaxed text-base whitespace-pre-line">
            {product.fullDescription || product.description || 'Опис готується. Зверніться до менеджера, щоб дізнатися більше.'}
          </p>
          {product.specifications && product.specifications.length > 0 && (
            <ul className="mt-6 grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-slate-600">
              {product.specifications.map(spec => <li key={spec} className="border-l-2 border-gold/40 pl-3">{spec}</li>)}
            </ul>
          )}

          {materials.length > 0 && (
            <div className="mt-8">
              <h2 className="text-sm font-bold text-slate-900 mb-3 uppercase tracking-widest">Камінь</h2>
              <ul className="space-y-3">
                {materials.map(({ id, name, description }) => (
                  <li key={id} className="text-sm text-slate-600 leading-relaxed">
                    <Link to={`/?material=${id}`} className="font-bold text-slate-900 hover:text-gold-dark hover:underline">{name}</Link>
                    {description && <p>{description}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 border-t border-slate-200 pt-8 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
            <div>
              <p className="text-3xl sm:text-4xl font-serif font-bold text-gold leading-none">{formatPrice(product.price)}</p>
              <p className="text-xs text-slate-500 mt-2.5 font-medium max-w-sm">
                Ціна вказана за базову комплектацію. Остаточна вартість залежить від розмірів та додаткового оформлення.
              </p>
            </div>
            <div className="flex flex-col gap-2 xl:min-w-[250px]">
              <Button onClick={handleAddToCart} variant="goldBright" size="lg">Додати в кошик</Button>
              <button onClick={() => setIsOrderModalOpen(true)} className="py-2 text-sm font-bold text-slate-500 hover:text-gold transition-colors">
                Купити в 1 клік
              </button>
            </div>
          </div>
        </div>
      </div>

      <SimilarProducts product={product} />

      {isOrderModalOpen && (
        <OrderModal
          product={product}
          onClose={() => setIsOrderModalOpen(false)}
          onSuccess={(number, phone) => navigate('/order-success', { state: { number, phone } })}
        />
      )}
    </section>
  );
};

export const ProductDetail = () => {
  const { id = '' } = useParams();
  const { data: product, isPending, error } = useProduct(id);

  if (product) return <ProductView key={id} product={product} />;
  if (isPending) return <Spinner text="Шукаємо виріб у каталозі..." />;

  const isMissing = isAxiosError(error) && error.response?.status === 404;
  return (
    <PageMessage
      title={isMissing ? 'Виріб не знайдено' : 'Не вдалося завантажити виріб'}
      text={isMissing ? 'Можливо, його видалили або посилання застаріло.' : "Перевірте з'єднання та оновіть сторінку."}
    >
      <ButtonLink to="/" variant="gold">До каталогу</ButtonLink>
    </PageMessage>
  );
};
