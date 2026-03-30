// src/pages/ProductDetail.tsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { OrderModal } from '@/features/ordering/OrderModal';
import { OrderSuccessModal } from '@/features/ordering/OrderSuccessModal';
import { Spinner } from '@/components/shared/Spinner';
import type { Product, Category } from '@/types/models';

import { getProductByIdAsync, getProductsCached } from '@/services/api/products.api';
import { getCategoriesAsync, getCategoriesCached } from '@/services/api/categories.api';

// 🔥 Константа для правильного відображення зображень з бекенду
const BASE_URL = "https://localhost:5001";

export const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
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

  // 🔥 Функція для побудови повного шляху до зображення
  const getImageUrl = (url: string) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${BASE_URL}${url}`;
  };

  if (isLoading) {
    return <div className="py-20"><Spinner text="Завантаження інформації про товар..." /></div>;
  }

  if (!product) {
    return (
      <section className="mx-auto max-w-container w-full px-4 py-32 text-center">
        <span className="text-6xl mb-4 block">🔍</span>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Товар не знайдений</h2>
        <p className="text-gray-600 mb-8">Можливо, він був видалений або посилання застаріло.</p>
        <button
          onClick={() => navigate(-1)}
          className="bg-teal-500 hover:bg-teal-600 text-white font-semibold py-3 px-8 rounded-lg transition shadow-md"
        >
          ← Повернутися
        </button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-container w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <button
        onClick={() => navigate(-1)}
        className="text-teal-600 hover:text-teal-700 font-semibold mb-6 flex items-center gap-2 group transition"
      >
        <span className="transition-transform group-hover:-translate-x-1">←</span> Назад
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 animate-fade-in">
        
        {/* ЛІВА КОЛОНКА: Галерея */}
        <div className="space-y-4">
          <div className="bg-gray-100 h-96 sm:h-[32rem] rounded-2xl flex items-center justify-center relative overflow-hidden shadow-sm border border-gray-200">
            {product.images && product.images[selectedImageIndex] ? (
              <img 
                src={getImageUrl(product.images[selectedImageIndex])} // 🔥 Застосували getImageUrl
                alt={product.name} 
                className="w-full h-full object-cover transition-opacity duration-300" 
              />
            ) : (
              <div className="flex flex-col items-center text-gray-400">
                <span className="text-6xl mb-2">📸</span>
                <span className="font-medium">Фото очікується</span>
              </div>
            )}
          </div>
          
          {/* Мініатюри */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`w-20 h-20 rounded-lg overflow-hidden transition flex-shrink-0 ${
                    selectedImageIndex === index
                      ? 'ring-2 ring-teal-500 ring-offset-2'
                      : 'opacity-60 hover:opacity-100 border border-gray-200'
                  }`}
                >
                  <img 
                    src={getImageUrl(img)} // 🔥 Застосували getImageUrl для мініатюр
                    alt={`${product.name} - ${index + 1}`} 
                    className="w-full h-full object-cover" 
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ПРАВА КОЛОНКА: Інфо */}
        <div className="flex flex-col">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">{product.name}</h1>
          
          <div className="mb-6">
            <span className="inline-block bg-gray-100 text-gray-700 px-3 py-1 rounded text-sm font-semibold border border-gray-200">
              {category ? category.name : 'Категорія...'}
            </span>
          </div>
          
          <div className="mb-6 bg-teal-50 p-4 rounded-xl border border-teal-100 inline-block w-fit">
            <p className="text-teal-800 text-sm font-semibold mb-1">Вартість</p>
            <p className="text-4xl font-black text-teal-700">
              {product.price.toLocaleString('uk-UA')} ₴
            </p>
          </div>

          <div className="mb-8 flex-grow">
            <h2 className="text-xl font-bold text-gray-900 mb-3">Опис виробу</h2>
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">
              {product.fullDescription || product.description || <span className="italic text-gray-400">Детальний опис відсутній.</span>}
            </p>
          </div>

          {/* Замовлення */}
          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200 space-y-4 mt-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="text-sm font-bold text-gray-700">Кількість:</span>
                <div className="flex items-center bg-white border-2 border-gray-300 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-2 text-gray-700 hover:bg-gray-100 font-bold transition"
                  >
                    −
                  </button>
                  <span className="px-4 py-2 text-lg font-bold text-gray-900 min-w-[3rem] text-center border-x-2 border-gray-200">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-4 py-2 text-gray-700 hover:bg-gray-100 font-bold transition"
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-gray-500 mb-1">Разом до сплати:</p>
                <p className="text-2xl font-black text-gray-900">
                  {(product.price * quantity).toLocaleString('uk-UA')} ₴
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowOrderModal(true)}
              className="w-full bg-teal-500 hover:bg-teal-600 active:bg-teal-700 text-white font-bold py-4 rounded-xl text-lg transition-all shadow-md mt-4"
            >
              Оформити замовлення
            </button>
          </div>
        </div>
      </div>

      {showOrderModal && (
        <OrderModal
          product={product}
          quantity={quantity}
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
    </section>
  );
};