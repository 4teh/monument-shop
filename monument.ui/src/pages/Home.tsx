// src/pages/Home.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { PageHero } from '../components/shared/PageHero';
import { SearchAndFilter } from '../features/catalog/SearchAndFilter';
import { ProductGrid } from '../features/catalog/components/ProductGrid';
import { WhyUs } from '../components/blocks/WhyUs';
import { Spinner } from '@/components/shared/Spinner';
import type { Product, Category } from '@/types/models';

import { getProductsAsync, getProductsCached } from '@/services/api/products.api';
// 🔥 ДОДАНО: імпорт getCategoriesCached для миттєвого завантаження
import { getCategoriesAsync, getCategoriesCached } from '@/services/api/categories.api'; 

export const Home: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  const location = useLocation();
  const showHero = location.state?.showHero !== false;

  const [products, setProducts] = useState<Product[]>(getProductsCached() || []);
  // 🔥 ЗМІНЕНО: Категорії тепер теж беруться з кешу, щоб уникнути затримок
  const [categories, setCategories] = useState<Category[]>(getCategoriesCached() || []); 
  
  // 🔥 ЗМІНЕНО: Спіннер показується тільки якщо немає хоча б одного з кешів
  const [isLoading, setIsLoading] = useState<boolean>(!getProductsCached() || !getCategoriesCached());

  useEffect(() => {
    // 🔥 ДОДАНО: параметр quiet для "тихого" оновлення в фоні
    const fetchCatalog = async (quiet = false) => {
      if (!quiet && (!getProductsCached() || !getCategoriesCached())) {
        setIsLoading(true);
      }
      
      try {
        const [prodData, catData] = await Promise.all([
          getProductsAsync(),
          getCategoriesAsync()
        ]);
        setProducts(prodData);
        setCategories(catData);
      } catch (error) {
        console.error("Помилка завантаження каталогу", error);
      } finally {
        if (!quiet) setIsLoading(false);
      }
    };

    fetchCatalog(false);

    // 🔥 ЗМІНЕНО: Тепер ми слухаємо події і від товарів, і від категорій!
    const handleSync = () => fetchCatalog(true);
    
    window.addEventListener('productsUpdated', handleSync);
    window.addEventListener('categoriesUpdated', handleSync);
    
    return () => {
      window.removeEventListener('productsUpdated', handleSync);
      window.removeEventListener('categoriesUpdated', handleSync);
    };
  }, []);

  const visibleCategories = useMemo(() => {
    return categories.filter(c => c.isVisible && !c.isSystem);
  }, [categories]);

  const filteredProducts = useMemo(() => {
    if (categories.length === 0 && products.length > 0) return products;

    const visibleCatIds = visibleCategories.map(c => c.id);

    return products.filter(p => {
      if (!visibleCatIds.includes(p.categoryId)) return false;
      if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) return false;
      return true;
    });
  }, [products, visibleCategories, selectedCategory, categories.length]);

  return (
    <>
      {showHero && (
        <PageHero 
          title={<>Граніт<span className="text-slate-300">-</span>Майстер</>}
          description="Створення пам'ятників з повагою та турботою"
          subtitle="Каталог високоякісних виробів з граніту та мармуру"
          className="min-h-[50vh] sm:h-[50vh] lg:h-[60vh]"
          showDecorations={true}
        >
          <a
            href="#catalog"
            className="inline-block bg-teal-500 hover:bg-teal-600 active:bg-teal-700 text-white font-semibold py-2 sm:py-3 px-5 sm:px-8 text-sm sm:text-base rounded-lg shadow-lg transition transform hover:scale-105 active:scale-95"
          >
            ↓ Переглянути каталог
          </a>
        </PageHero>
      )}

      <section id="catalog" className={`mx-auto max-w-container w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 min-h-[50vh] ${!showHero ? 'pt-8 sm:pt-12' : ''}`}>
        
        {showHero && (
          <div className="mb-6 sm:mb-8 text-center sm:text-left">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-1 sm:mb-2 text-gray-900">
              Наш каталог
            </h2>
            <p className="text-sm sm:text-base text-gray-600">
              Оберіть пам'ятник, який запам'ятається навіки
            </p>
          </div>
        )}

        {isLoading ? (
          <div className="py-12 flex justify-center">
            <Spinner text="Завантажуємо каталог пам'ятників..." />
          </div>
        ) : (
          <div className="animate-fade-in">
            <SearchAndFilter 
              categories={visibleCategories} 
              onCategoryChange={setSelectedCategory} 
            />
            <ProductGrid products={filteredProducts} />
          </div>
        )}
      </section>

      <WhyUs />
    </>
  );
};