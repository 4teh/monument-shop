// src/pages/Home.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { PageHero } from '../components/shared/PageHero'; 
import { ProductGrid } from '../features/catalog/components/ProductGrid';
import { Spinner } from '@/components/shared/Spinner';
import type { Product, Category } from '@/types/models';

import { getProductsAsync, getProductsCached } from '@/services/api/products.api';
import { getCategoriesAsync, getCategoriesCached } from '@/services/api/categories.api'; 

const SearchIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

type SortKey = 'default' | 'priceAsc' | 'priceDesc' | 'name';

const SORT_LABELS: Record<SortKey, string> = {
  default: 'За замовчуванням',
  priceAsc: 'Спочатку дешевші',
  priceDesc: 'Спочатку дорожчі',
  name: 'За назвою',
};

export const Home: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>(
    () => sessionStorage.getItem('catalogCategory') || 'all'
  );
  const [searchQuery, setSearchQuery] = useState<string>(
    () => sessionStorage.getItem('catalogSearch') || ''
  ); 
  
  useEffect(() => {
    sessionStorage.setItem('catalogCategory', selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    sessionStorage.setItem('catalogSearch', searchQuery);
  }, [searchQuery]);
  
  const [sortBy, setSortBy] = useState<SortKey>('default');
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
      } catch {
        // Silently handle errors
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
    let result = products;

    if (selectedCategory !== 'all') {
      result = result.filter(p => p.categoryId === selectedCategory);
    } else if (categories.length > 0) {
      const visibleCatIds = visibleCategories.map(c => c.id);
      result = result.filter(p => visibleCatIds.includes(p.categoryId));
    }

    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(p => p.name.toLowerCase().includes(query));
    }

    switch (sortBy) {
      case 'priceAsc': return [...result].sort((a, b) => a.price - b.price);
      case 'priceDesc': return [...result].sort((a, b) => b.price - a.price);
      case 'name': return [...result].sort((a, b) => a.name.localeCompare(b.name, 'uk'));
      default: return result;
    }
  }, [products, visibleCategories, selectedCategory, categories.length, searchQuery, sortBy]);

  return (
    <div className="flex flex-col min-h-screen bg-[#FDFDFB]">
      
      <PageHero 
        description="Оберіть гідний монумент з натурального граніту та мармуру." 
      />

      <main className="flex-grow">
        <section id="catalog" className="mx-auto max-w-[1400px] w-full px-4 sm:px-6 lg:px-8 pt-6 pb-12 lg:pt-8 lg:pb-20">
          
          {isLoading ? (
            <div className="py-20 flex justify-center">
              <Spinner text="Завантажуємо каталог пам'ятників..." />
            </div>
          ) : (
            <div className="animate-fade-in">
              
              <div className="mb-10 flex flex-col items-center gap-6">
                
                {/* 1. Фільтр категорій */}
                <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
                  <button
                    onClick={() => setSelectedCategory('all')}
                    className={`px-5 py-2.5 rounded-full text-[13px] font-bold tracking-wide transition-all duration-300 ${
                      selectedCategory === 'all'
                        ? 'bg-[#111418] text-[#B08A3C] shadow-lg scale-105'
                        : 'bg-white border border-slate-200 text-slate-500 hover:border-[#B08A3C]/50 hover:text-[#B08A3C]'
                    }`}
                  >
                    Всі моделі
                  </button>
                  {visibleCategories.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-5 py-2.5 rounded-full text-[13px] font-bold tracking-wide transition-all duration-300 ${
                        selectedCategory === cat.id
                          ? 'bg-[#111418] text-[#B08A3C] shadow-lg scale-105'
                          : 'bg-white border border-slate-200 text-slate-500 hover:border-[#B08A3C]/50 hover:text-[#B08A3C]'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>

                {/* 2. Рядок пошуку */}
                <div className="relative w-full max-w-xl mx-auto group">
                  <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#B08A3C] transition-colors">
                    <SearchIcon />
                  </div>
                  <input
                    type="text"
                    placeholder="Знайти пам'ятник за назвою..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-5 py-3.5 bg-white border border-slate-200 rounded-2xl shadow-sm focus:outline-none focus:border-[#B08A3C] focus:ring-1 focus:ring-[#B08A3C] transition-all font-sans text-[15px] text-slate-900 placeholder-slate-400"
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery('')}
                      className="absolute inset-y-0 right-0 pr-5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  )}
                </div>

              </div>

              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
                <span>Знайдено: {filteredProducts.length}</span>
                <label className="flex items-center gap-2">
                  Сортування
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortKey)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-medium text-slate-800 focus:outline-none focus:border-[#B08A3C]"
                  >
                    {(Object.keys(SORT_LABELS) as SortKey[]).map(key => <option key={key} value={key}>{SORT_LABELS[key]}</option>)}
                  </select>
                </label>
              </div>

              {/* Сітка товарів */}
              <ProductGrid products={filteredProducts} />
            </div>
          )}
          
        </section>
      </main>
    </div>
  );
};