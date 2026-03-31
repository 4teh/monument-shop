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
import { getCategoriesAsync, getCategoriesCached } from '@/services/api/categories.api'; 

export const Home: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  const location = useLocation();
  const showHero = location.state?.showHero !== false;

  const [products, setProducts] = useState<Product[]>(getProductsCached() || []);
  const [categories, setCategories] = useState<Category[]>(getCategoriesCached() || []); 
  
  const [isLoading, setIsLoading] = useState<boolean>(!getProductsCached() || !getCategoriesCached());

  useEffect(() => {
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
      <PageHero 
        description="Виготовлення високоякісних пам'ятників з натурального граніту та мармуру."
      />

      <section id="catalog" className={`mx-auto max-w-container w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16 min-h-[50vh]`}>
        <div className="mb-8 sm:mb-12 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold mb-4 text-gray-900 tracking-tight">
            Каталог <span className="text-[#B08A3C]">пам'ятників</span>
          </h1>
          <p className="text-sm sm:text-base text-gray-500 font-sans max-w-2xl mx-auto">
            Оберіть гідний монумент, який збереже світлу пам'ять на віки
          </p>
        </div>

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