// src/pages/ProductDetail.tsx
import React, { useEffect, useState, useRef, useCallback } from 'react';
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

  const thumbScrollRef = useRef<HTMLDivElement>(null);
  const [showStartArrow, setShowStartArrow] = useState(false);
  const [showEndArrow, setShowEndArrow] = useState(false);

  const checkScrollIndicators = useCallback(() => {
    const el = thumbScrollRef.current;
    if (!el) return;

    const isVertical = window.innerWidth >= 768; 

    if (isVertical) {
      const hasScroll = el.scrollHeight > el.clientHeight;
      setShowStartArrow(hasScroll && el.scrollTop > 10);
      setShowEndArrow(hasScroll && Math.ceil(el.scrollTop + el.clientHeight) < el.scrollHeight - 10);
    } else {
      const hasScroll = el.scrollWidth > el.clientWidth;
      setShowStartArrow(hasScroll && el.scrollLeft > 10);
      setShowEndArrow(hasScroll && Math.ceil(el.scrollLeft + el.clientWidth) < el.scrollWidth - 10);
    }
  }, []);

  useEffect(() => {
    const el = thumbScrollRef.current;
    if (el) {
      checkScrollIndicators(); 
      el.addEventListener('scroll', checkScrollIndicators);
      window.addEventListener('resize', checkScrollIndicators);
    }
    return () => {
      if (el) el.removeEventListener('scroll', checkScrollIndicators);
      window.removeEventListener('resize', checkScrollIndicators);
    };
  }, [checkScrollIndicators, product?.images]); 

  const scrollThumbnails = (direction: 'start' | 'end') => {
    const el = thumbScrollRef.current;
    if (!el) return;
    
    const isVertical = window.innerWidth >= 768;
    const scrollAmount = isVertical ? el.clientHeight / 2 : el.clientWidth / 2;
    const multiplier = direction === 'start' ? -1 : 1;
    
    el.scrollBy({
      [isVertical ? 'top' : 'left']: scrollAmount * multiplier,
      behavior: 'smooth'
    });
  };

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
      
      <main className="flex-grow relative">
        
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-stretch">
            
            {/* =======================================================
                ЛІВА КОЛОНКА: Галерея
                ======================================================= */}
            <div className="lg:col-span-6">
              <div className="lg:sticky lg:top-[130px]">
                
                <div className="relative flex flex-col md:flex-row gap-3 lg:gap-4 justify-start">
                  
                  {/* 1. Мініатюри */}
                  {product.images && product.images.length > 1 && (
                    <div className="relative order-2 md:order-1 md:absolute md:inset-y-0 md:left-0 md:h-full w-full md:w-20 lg:w-24 group">
                      
                      {/* Стрілка початку (вгору або вліво) */}
                      {showStartArrow && (
                        <button 
                          onClick={() => scrollThumbnails('start')}
                          className="absolute z-10 w-8 h-8 flex items-center justify-center rounded-full bg-white/90 backdrop-blur-sm shadow-sm text-[#B08A3C] transition-all hover:bg-white 
                                     md:left-1/2 md:-translate-x-1/2 md:top-1 md:rotate-90 md:translate-y-0
                                     left-1 top-1/2 -translate-y-1/2 rotate-0"
                          aria-label="Прокрутити назад"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
                        </button>
                      )}

                      {/* Контейнер скролу */}
                      <div 
                        ref={thumbScrollRef}
                        onScroll={checkScrollIndicators}
                        className="order-2 md:order-1 md:absolute md:inset-y-0 md:left-0 md:h-full w-full md:w-20 lg:w-24 flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto pb-2 md:pb-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
                      >
                        {product.images.map((img, index) => (
                          <button
                            key={index}
                            onClick={() => setSelectedImageIndex(index)}
                            className={`aspect-[3/4] w-20 md:w-full flex-shrink-0 rounded-xl overflow-hidden transition-all border-2 outline-none ${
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

                      {/* Стрілка кінця (вниз або вправо) */}
                      {showEndArrow && (
                        <button 
                          onClick={() => scrollThumbnails('end')}
                          className="absolute z-10 w-8 h-8 flex items-center justify-center rounded-full bg-white/90 backdrop-blur-sm shadow-sm text-[#B08A3C] transition-all hover:bg-white 
                                     md:left-1/2 md:-translate-x-1/2 md:bottom-1 md:top-auto md:right-auto md:rotate-90 md:translate-y-0
                                     right-1 top-1/2 -translate-y-1/2 rotate-0"
                          aria-label="Прокрутити вперед"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
                        </button>
                      )}

                    </div>
                  )}

                  {/* 2. Головне фото */}
                  <div className={`order-1 md:order-2 flex-1 w-full max-w-[450px] xl:max-w-[500px] aspect-[3/4] bg-slate-50 rounded-2xl flex items-center justify-center relative overflow-hidden shadow-sm border border-slate-200 group mx-auto md:mx-0 ${product.images && product.images.length > 1 ? 'md:ml-[92px] lg:ml-[112px]' : ''}`}>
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

                </div>
              </div>
            </div>

            {/* =======================================================
                ПРАВА КОЛОНКА: Інформація
                🔥 Додано `relative`, а всередину `lg:absolute lg:inset-0`, 
                щоб колонка завжди дорівнювала висоті картинки зліва.
                ======================================================= */}
            <div className="lg:col-span-6 relative">
              <div className="flex flex-col h-full lg:absolute lg:inset-0 pt-2 lg:pt-0">
                
                <div className="mb-3 flex-shrink-0">
                  <span className="text-[10px] text-[#B08A3C] font-sans font-bold tracking-[0.2em] uppercase">
                    {category ? category.name : 'Пам\'ятник'}
                  </span>
                </div>
                
                <h1 className="text-3xl sm:text-4xl lg:text-4xl font-serif font-bold text-slate-900 mb-7 leading-tight flex-shrink-0">
                  {product.name}
                </h1>

                {/* Опис виробу 🔥 (Тепер має flex-1 і заповнює ТІЛЬКИ доступний простір) */}
                <div className="mb-6 lg:mb-8 flex-1 min-h-0 flex flex-col">
                  <h2 className="text-sm font-sans font-bold text-slate-900 mb-3 sm:mb-4 uppercase tracking-widest flex-shrink-0">
                    Опис виробу
                  </h2>
                  <div className="text-slate-600 leading-relaxed font-sans text-[15px] sm:text-[16px] whitespace-pre-line overflow-y-auto custom-scrollbar pr-3 flex-1 max-h-[250px] md:max-h-[300px] lg:max-h-none">
                    {product.fullDescription || product.description || <span className="italic text-slate-400">Детальний опис для цього виробу ще готується. Зверніться до нашого менеджера для отримання повної інформації.</span>}
                  </div>
                </div>

                {/* ОБ'ЄДНАНИЙ БЛОК: ЦІНА ТА КНОПКА 🔥 (Завжди притиснутий до низу) */}
                <div className="mt-auto pt-4 sm:pt-6 flex-shrink-0">
                  <div className="h-px w-full bg-slate-200 mb-6 sm:mb-8"></div>
                  
                  <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                    
                    {/* Ціна */}
                    <div>
                      <p className="text-3xl sm:text-4xl font-serif font-bold text-[#B08A3C] leading-none">
                        {product.price.toLocaleString('uk-UA')} <span className="text-2xl text-[#B08A3C]/70">₴</span>
                      </p>
                      <p className="text-[12px] text-slate-400 mt-2.5 font-medium max-w-sm leading-tight">
                        * Ціна вказана за базову комплектацію. Остаточна вартість залежить від розмірів та додаткового оформлення.
                      </p>
                    </div>
                    
                    {/* Кнопка */}
                    <Button
                      onClick={() => setShowOrderModal(true)}
                      variant="premiumV2"
                      className="w-full xl:w-auto min-w-[250px] py-4 text-[15px] flex-shrink-0"
                    >
                      Оформити замовлення
                    </Button>
                    
                  </div>
                </div>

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