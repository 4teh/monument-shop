// src/pages/ProductDetail.tsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { OrderModal } from '@/features/ordering/OrderModal';
import { OrderSuccessModal } from '@/features/ordering/OrderSuccessModal';
import { Spinner } from '@/components/shared/Spinner';
import { PageHero } from '@/components/shared/PageHero';
import { Button } from '@/components/shared/Button';
import type { Product, Category } from '@/types/models';

import { getProductByIdAsync, getProductsCached } from '@/services/api/products.api';
import { getCategoriesAsync, getCategoriesCached } from '@/services/api/categories.api';

const BASE_URL = "https://localhost:5001";

export const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const [product, setProduct] = useState<Product | null>(() => {
    const cached = getProductsCached();
    return cached ? cached.find(p => p.id === id) || null : null;
  });
  
  const [category, setCategory] = useState<Category | null>(() => {
    const cachedCats = getCategoriesCached();
    return (cachedCats && product) ? cachedCats.find(c => c.id === product.categoryId) || null : null;
  });
  
  const [isLoading, setIsLoading] = useState(!product);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!id) return;
      if (!product) setIsLoading(true);

      try {
        const [foundProduct, categoriesData] = await Promise.all([
          getProductByIdAsync(id),
          getCategoriesAsync()
        ]);

        if (foundProduct) {
          setProduct(foundProduct);
          const foundCategory = categoriesData.find(c => c.id === foundProduct.categoryId);
          setCategory(foundCategory || null);
        }
      } catch (error) {
        console.error("Помилка завантаження детальної інформації", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  const getImageUrl = (url: string) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${BASE_URL}${url}`;
  };

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen bg-[#FDFDFB]">
        <PageHero description="Завантаження інформації про виріб..." />
        <div className="py-20 flex justify-center flex-grow"><Spinner text="Шукаємо виріб у каталозі..." /></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col min-h-screen bg-[#FDFDFB]">
        <PageHero description="Помилка пошуку" />
        <section className="mx-auto max-w-[1400px] w-full px-4 pt-20 pb-32 flex flex-col items-center text-center flex-grow">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 border border-slate-100 shadow-inner">
            <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
          <h2 className="text-3xl font-serif font-bold text-slate-900 mb-3">Виріб не знайдено</h2>
          <p className="text-slate-500 mb-8 max-w-md">Можливо, він був видалений, переміщений, або посилання застаріло. Перегляньте наш каталог для пошуку альтернатив.</p>
          <Button variant="outline" onClick={() => navigate('/')} className="px-8">
            ← Повернутися до каталогу
          </Button>
        </section>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#FDFDFB]">
      
      {/* Додано relative, щоб "ліфт" кнопки розумів межі контенту */}
      <main className="flex-grow relative">
        
        {/* =======================================================
        🔥 ОНОВЛЕНА ПЛАВАЮЧА КНОПКА "НАЗАД"
        Світлий стиль: біла база, золотий колір при наведенні.
        Жодного затемнення та ефектів збільшення.
        ======================================================= */}
        <div className="absolute left-0 top-6 lg:top-10 bottom-0 w-0 z-50 pointer-events-none">
          <div className="sticky top-[100px] lg:top-[130px] pl-3 sm:pl-6 pointer-events-auto overflow-visible">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center justify-center gap-3 bg-white border border-slate-200 shadow-sm px-3 sm:px-6 sm:py-3 rounded-full text-[11px] uppercase tracking-widest font-bold text-slate-500 hover:text-[#B08A3C] hover:border-[#B08A3C] transition-all duration-300 group outline-none w-fit whitespace-nowrap"
            >
              <svg 
                className="w-5 h-5 transition-colors duration-300" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span className="hidden lg:block">Назад до каталогу</span>
            </button>
          </div>
        </div>

        <section className="mx-auto max-w-[1400px] w-full px-4 sm:px-6 lg:px-8 pt-6 pb-12 lg:pt-10 lg:pb-20 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            
            {/* =======================================================
                ЛІВА КОЛОНКА: Галерея (lg:col-span-5)
                ======================================================= */}
            <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-[130px]">
              
              <div className="bg-slate-50 w-full h-[400px] sm:h-[450px] lg:h-[450px] xl:h-[550px] rounded-2xl flex items-center justify-center relative overflow-hidden shadow-sm border border-slate-200 group">
                {product.images && product.images[selectedImageIndex] ? (
                  <img 
                    src={getImageUrl(product.images[selectedImageIndex])} 
                    alt={product.name} 
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" 
                  />
                ) : (
                  <div className="flex flex-col items-center text-slate-300">
                    <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Фото очікується</span>
                  </div>
                )}
              </div>
              
              {product.images && product.images.length > 1 && (
                <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                  {product.images.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImageIndex(index)}
                      className={`aspect-square rounded-xl overflow-hidden transition-all border-2 outline-none ${
                        selectedImageIndex === index
                          ? 'border-[#B08A3C] shadow-md scale-95 opacity-100'
                          : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img 
                        src={getImageUrl(img)} 
                        alt={`${product.name} - ${index + 1}`} 
                        className="w-full h-full object-cover" 
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* =======================================================
                ПРАВА КОЛОНКА: Інформація (lg:col-span-7)
                ======================================================= */}
            <div className="lg:col-span-7 flex flex-col h-full pt-2 lg:pt-0">
              
              <div className="mb-3">
                <span className="text-[10px] text-[#B08A3C] font-sans font-bold tracking-[0.2em] uppercase">
                  {category ? category.name : 'Пам\'ятник'}
                </span>
              </div>
              
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-slate-900 mb-6 leading-tight">
                {product.name}
              </h1>
              
              <div className="mb-10 pb-8 border-b border-slate-100">
                <p className="text-3xl sm:text-4xl font-serif font-bold text-[#B08A3C]">
                  {product.price.toLocaleString('uk-UA')} <span className="text-2xl text-[#B08A3C]/70">₴</span>
                </p>
                <p className="text-[12px] text-slate-400 mt-2 font-medium max-w-xl">
                  * Ціна вказана за базову комплектацію. Остаточна вартість залежить від розмірів та додаткового оформлення.
                </p>
              </div>

              <div className="mb-12 flex-grow">
                <h2 className="text-sm font-sans font-bold text-slate-900 mb-4 uppercase tracking-widest">
                  Опис виробу
                </h2>
                <div className="text-slate-600 leading-relaxed font-sans text-[15px] sm:text-[16px] whitespace-pre-line">
                  {product.fullDescription || product.description || <span className="italic text-slate-400">Детальний опис для цього виробу ще готується. Зверніться до нашого менеджера для отримання повної інформації.</span>}
                </div>
              </div>

              <div className="mt-auto pt-6">
                <div className="h-px w-full bg-slate-200 mb-8"></div>
                <Button
                  onClick={() => setShowOrderModal(true)}
                  variant="premiumV2"
                  className="w-full sm:w-auto min-w-[250px] py-4 text-[15px]"
                >
                  Оформити замовлення
                </Button>
              </div>

            </div>
          </div>
        </section>
      </main>

      {showOrderModal && (
        <OrderModal
          product={product}
          quantity={1}
          onClose={() => setShowOrderModal(false)}
          onSuccess={() => {
            setShowOrderModal(false);
            setShowSuccessModal(true);
          }}
        />
      )}

      {showSuccessModal && (
        <OrderSuccessModal
          onClose={() => {
            setShowSuccessModal(false);
            navigate('/');
          }}
        />
      )}
    </div>
  );
};