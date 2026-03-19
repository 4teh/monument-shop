// src/features/admin/hooks/useAdminData.ts
import { useState, useEffect, useCallback } from 'react';
import { getCategoriesCached } from '@/services/api/categories.api'; 
import { getProductsCached } from '@/services/api/products.api'; 
import type { Product, Category, Material, Order } from '@/types/models';

// MOCK API
import { 
  getProductsAsync, updateProductAsync, deleteProductAsync, addProductAsync,
  getCategoriesAsync, addCategoryAsync, updateCategoryAsync, deleteCategoryAsync,
  getOrdersAsync, updateOrderStatusAsync, deleteOrderAsync, 
  updateOrderAsync
} from '@/services/api'; 

import { 
  getMaterialsAsync, addMaterialAsync, updateMaterialAsync, deleteMaterialAsync, getMaterialsCached
} from '@/services/api/materials.api';

// ==========================================
// 1. ХУК ДЛЯ ТОВАРІВ
// ==========================================
export const useAdminProductsLogic = () => {
  // 🔥 Ініціалізуємо стани з кешу, якщо він є
  const [products, setProducts] = useState<Product[]>(getProductsCached() || []);
  const [categories, setCategories] = useState<Category[]>(getCategoriesCached() || []);
  const [materials, setMaterials] = useState<Material[]>(getMaterialsCached() || []);
  
  // 🔥 Вмикаємо спіннер ТІЛЬКИ якщо хоча б одного з трьох кешів немає
  const [isLoading, setIsLoading] = useState<boolean>(!getProductsCached() || !getCategoriesCached() || !getMaterialsCached());

  const refreshData = useCallback(async (quiet = false) => {
    if (!quiet && (products.length === 0 || categories.length === 0 || materials.length === 0)) {
      setIsLoading(true);
    }
    
    try {
      const [productsData, categoriesData, materialsData] = await Promise.all([
        getProductsAsync(),
        getCategoriesAsync(),
        getMaterialsAsync()
      ]);
      setProducts(productsData);
      setCategories(categoriesData);
      setMaterials(materialsData);
    } catch (error) {
      console.error("Помилка завантаження товарів", error);
      if (!quiet) alert("Не вдалося завантажити дані з сервера.");
    } finally {
      setIsLoading(false);
    }
  }, [products.length, categories.length, materials.length]);

  useEffect(() => {
    refreshData(false);

    const handleSync = () => refreshData(true);
    window.addEventListener('productsUpdated', handleSync);
    window.addEventListener('categoriesUpdated', handleSync);
    window.addEventListener('materialsUpdated', handleSync);

    return () => {
      window.removeEventListener('productsUpdated', handleSync);
      window.removeEventListener('categoriesUpdated', handleSync);
      window.removeEventListener('materialsUpdated', handleSync);
    };
  }, [refreshData]);

  const removeProduct = async (id: string) => {
    if (window.confirm('Видалити товар?')) {
      setIsLoading(true);
      try {
        await deleteProductAsync(id);
      } catch (error) {
        alert("Помилка видалення товару");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const createProduct = async (productData: Omit<Product, 'id'>) => {
    setIsLoading(true);
    try {
      await addProductAsync(productData);
    } catch (error) {
      alert("Не вдалося створити товар");
    } finally {
      setIsLoading(false); // 🔥 Гарантовано вимикаємо спіннер
    }
  };

  const updateProduct = async (id: string, productData: Partial<Product>) => {
    setIsLoading(true);
    try {
      await updateProductAsync(id, productData);
    } catch (error) {
      alert("Не вдалося оновити товар");
    } finally {
      setIsLoading(false); // 🔥 Гарантовано вимикаємо спіннер
    }
  };

  return { products, categories, materials, isLoading, removeProduct, createProduct, updateProduct };
};

// ==========================================
// 2. ХУК ДЛЯ КАТЕГОРІЙ
// ==========================================
export const useAdminCategoriesLogic = () => {
  // 🔥 Беремо початкові дані з кешу (якщо є)
  const [categories, setCategories] = useState<Category[]>(getCategoriesCached() || []);
  const [products, setProducts] = useState<Product[]>(getProductsCached() || []);
  
  // 🔥 Вмикаємо спіннер тільки якщо хоча б одного кешу немає
  const [isLoading, setIsLoading] = useState<boolean>(!getCategoriesCached() || !getProductsCached());

  const refreshData = useCallback(async (quiet = false) => {
    // Якщо тихо (quiet === true) АБО в нас вже є кеш — не показуємо спіннер
    if (!quiet && categories.length === 0) setIsLoading(true);
    
    try {
      const [catData, prodData] = await Promise.all([
        getCategoriesAsync(),
        getProductsAsync()
      ]);
      setCategories(catData);
      setProducts(prodData);
    } catch (error) {
      console.error("Помилка завантаження даних", error);
    } finally {
      setIsLoading(false);
    }
  }, [categories.length]);

  useEffect(() => {
    refreshData(false);

    const handleSync = () => refreshData(true); // Тихе оновлення з інших вкладок
    window.addEventListener('categoriesUpdated', handleSync);
    window.addEventListener('productsUpdated', handleSync);

    return () => {
      window.removeEventListener('categoriesUpdated', handleSync);
      window.removeEventListener('productsUpdated', handleSync);
    };
  }, [refreshData]);

  const removeCategory = async (id: string) => {
    const category = categories.find(c => c.id === id);
    if (category?.isSystem) {
      alert("Цю системну категорію неможливо видалити.");
      return;
    }

    if (window.confirm('Видалити категорію? Усі товари цієї категорії автоматично перейдуть у "Не обрано".')) {
      setIsLoading(true);
      try {
        await deleteCategoryAsync(id);
        await refreshData();
      } catch (error) {
        alert("Помилка видалення.");
      }
    }
  };

  const createCategory = async (categoryData: Omit<Category, 'id'>) => {
    setIsLoading(true);
    try {
      await addCategoryAsync(categoryData);
      await refreshData();
    } catch (error) {
      alert("Не вдалося створити категорію.");
      setIsLoading(false);
    }
  };

  const editCategory = async (id: string, categoryData: Category) => {
  setIsLoading(true);
  try {
    // Тепер тут передається повний Category, а не Partial
    await updateCategoryAsync(id, categoryData);
    await refreshData();
  } catch (error) {
    console.error("Помилка оновлення категорії:", error);
    alert("Помилка оновлення. Спробуйте ще раз.");
  } finally {
    setIsLoading(false);
  }
};

 const toggleVisibility = async (id: string) => {
  // 1. Знаходимо поточну категорію в масиві
  const category = categories.find(c => c.id === id);
  if (!category) return;

  // 2. Створюємо ПОВНУ копію об'єкта, змінюючи лише іконку/видимість
  // Це гарантує, що Name, Icon та інші поля не затруться на бекенді
  const updatedCategory = { 
    ...category, 
    isVisible: !category.isVisible 
  };

  // 3. Відправляємо на сервер ПОВНИЙ об'єкт
  await editCategory(id, updatedCategory);
};

  // Повертаємо також products
  return { categories, products, isLoading, removeCategory, createCategory, editCategory, toggleVisibility };
};

// ==========================================
// 3. ХУК ДЛЯ ЗАМОВЛЕНЬ
// ==========================================
export const useAdminOrdersLogic = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const refreshData = useCallback(async (quiet = false) => {
    if (!quiet) setIsLoading(true);
    try {
      const data = await getOrdersAsync();
      setOrders(data);
    } catch (error) {
      console.error("Помилка завантаження замовлень", error);
    } finally {
      if (!quiet) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData(false);

    // 🔥 Синхронізація: якщо хтось зробив замовлення або змінив його, таблиця оновиться
    const handleSync = () => refreshData(true);
    window.addEventListener('ordersUpdated', handleSync);

    return () => window.removeEventListener('ordersUpdated', handleSync);
  }, [refreshData]);

  const removeOrder = async (id: string) => {
    if (window.confirm('Видалити це замовлення назавжди?')) {
      setIsLoading(true);
      try {
        await deleteOrderAsync(id);
      } catch (error) {
        alert("Помилка видалення замовлення.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const changeOrderStatus = async (id: string, newStatus: Order['status']) => {
    try {
      await updateOrderStatusAsync(id, newStatus);
    } catch (error) {
      alert("Не вдалося змінити статус.");
    }
  };

  // 🔥 ДОДАНО: Функція для повного оновлення замовлення (дати, нотатки, статус)
  const updateOrder = async (updatedOrder: Order) => {
    try {
      // 1. Просто викликаємо API для оновлення одного запису в MongoDB
      await updateOrderAsync(updatedOrder);

      // 2. Сервіс сам оновить кеш і сповістить систему (SignalR/BroadcastChannel),
      // тому UI оновиться автоматично.
    } catch (error) {
      console.error("Помилка оновлення замовлення:", error);
      alert("Не вдалося оновити замовлення.");
      throw error;
    }
  };

  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    inProgress: orders.filter(o => o.status === 'in_progress').length,
    completed: orders.filter(o => o.status === 'completed').length,
  };

  // Не забуваємо експортувати нову функцію updateOrder
  return { orders, isLoading, removeOrder, changeOrderStatus, updateOrder, refreshData, stats };
};

// ==========================================
// 4. ХУК ДЛЯ МАТЕРІАЛІВ
// ==========================================
export const useAdminMaterialsLogic = () => {
  // 🔥 Беремо матеріали з кешу
  const [materials, setMaterials] = useState<Material[]>(getMaterialsCached() || []);
  
  // 🔥 Спіннер показується тільки якщо кеш порожній
  const [isLoading, setIsLoading] = useState<boolean>(!getMaterialsCached());

  const refreshData = useCallback(async (quiet = false) => {
    // Показуємо спіннер лише коли це не тихе оновлення І даних ще немає
    if (!quiet && materials.length === 0) setIsLoading(true);
    
    try {
      const data = await getMaterialsAsync();
      setMaterials(data);
    } catch (error) {
      console.error("Помилка завантаження матеріалів", error);
    } finally {
      setIsLoading(false);
    }
  }, [materials.length]);

  useEffect(() => {
    refreshData(false);

    // Слухаємо оновлення (з цієї чи з інших вкладок)
    const handleSync = () => refreshData(true);
    window.addEventListener('materialsUpdated', handleSync);

    return () => window.removeEventListener('materialsUpdated', handleSync);
  }, [refreshData]);

  const removeMaterial = async (id: string) => {
    if (window.confirm('Видалити цей матеріал з бази?')) {
      setIsLoading(true);
      try {
        await deleteMaterialAsync(id);
      } catch (error) {
        alert("Помилка видалення матеріалу.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const createMaterial = async (data: Omit<Material, 'id'>) => {
    setIsLoading(true);
    try {
      await addMaterialAsync(data);
    } catch (error) {
      alert("Не вдалося створити матеріал.");
    } finally {
      setIsLoading(false);
    }
  };

  const editMaterial = async (id: string, updates: Partial<Material>) => {
    setIsLoading(true);
    try {
      await updateMaterialAsync(id, updates);
    } catch (error) {
      alert("Помилка оновлення матеріалу.");
    } finally {
      setIsLoading(false);
    }
  };

  return { materials, isLoading, removeMaterial, createMaterial, editMaterial, refreshData };
};