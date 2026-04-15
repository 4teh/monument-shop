import { useState, useEffect, useCallback } from 'react';
import { getCategoriesCached } from '@/services/api/categories.api'; 
import { getProductsCached } from '@/services/api/products.api'; 
import type { Product, Category, Material, Order } from '@/types/models';

import { 
  getProductsAsync, updateProductAsync, deleteProductAsync, addProductAsync,
  getCategoriesAsync, addCategoryAsync, updateCategoryAsync, deleteCategoryAsync,
  getOrdersAsync, updateOrderStatusAsync, deleteOrderAsync, 
  updateOrderAsync
} from '@/services/api'; 

import { 
  getMaterialsAsync, addMaterialAsync, updateMaterialAsync, deleteMaterialAsync, getMaterialsCached
} from '@/services/api/materials.api';

export const useAdminProductsLogic = () => {
  const [products, setProducts] = useState<Product[]>(getProductsCached() || []);
  const [categories, setCategories] = useState<Category[]>(getCategoriesCached() || []);
  const [materials, setMaterials] = useState<Material[]>(getMaterialsCached() || []);
  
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
      // Error handled silently; UI state remains consistent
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
      setIsLoading(false);
    }
  };

  const updateProduct = async (id: string, productData: Partial<Product>) => {
    setIsLoading(true);
    try {
      await updateProductAsync(id, productData);
    } catch (error) {
      alert("Не вдалося оновити товар");
    } finally {
      setIsLoading(false);
    }
  };

  return { products, categories, materials, isLoading, removeProduct, createProduct, updateProduct };
};

export const useAdminCategoriesLogic = () => {
  const [categories, setCategories] = useState<Category[]>(getCategoriesCached() || []);
  const [products, setProducts] = useState<Product[]>(getProductsCached() || []);
  
  const [isLoading, setIsLoading] = useState<boolean>(!getCategoriesCached() || !getProductsCached());

  const refreshData = useCallback(async (quiet = false) => {
    if (!quiet && categories.length === 0) setIsLoading(true);
    
    try {
      const [catData, prodData] = await Promise.all([
        getCategoriesAsync(),
        getProductsAsync()
      ]);
      setCategories(catData);
      setProducts(prodData);
    } catch (error) {
      // Error handled silently
    } finally {
      setIsLoading(false);
    }
  }, [categories.length]);

  useEffect(() => {
    refreshData(false);

    const handleSync = () => refreshData(true);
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
      await updateCategoryAsync(id, categoryData);
      await refreshData();
    } catch (error) {
      alert("Помилка оновлення. Спробуйте ще раз.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleVisibility = async (id: string) => {
    const category = categories.find(c => c.id === id);
    if (!category) return;
    // Send full category object to avoid partial updates overwriting other fields
    const updatedCategory = { ...category, isVisible: !category.isVisible };
    await editCategory(id, updatedCategory);
  };

  return { categories, products, isLoading, removeCategory, createCategory, editCategory, toggleVisibility };
};

export const useAdminOrdersLogic = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const refreshData = useCallback(async (quiet = false) => {
    if (!quiet) setIsLoading(true);
    try {
      const data = await getOrdersAsync();
      setOrders(data);
    } catch (error) {
      // Error silently handled
    } finally {
      if (!quiet) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData(false);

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

  const updateOrder = async (updatedOrder: Order) => {
    try {
      await updateOrderAsync(updatedOrder);
    } catch (error) {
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

  return { orders, isLoading, removeOrder, changeOrderStatus, updateOrder, refreshData, stats };
};

export const useAdminMaterialsLogic = () => {
  const [materials, setMaterials] = useState<Material[]>(getMaterialsCached() || []);
  
  const [isLoading, setIsLoading] = useState<boolean>(!getMaterialsCached());

  const refreshData = useCallback(async (quiet = false) => {
    if (!quiet && materials.length === 0) setIsLoading(true);
    
    try {
      const data = await getMaterialsAsync();
      setMaterials(data);
    } catch (error) {
      // Error silently handled
    } finally {
      setIsLoading(false);
    }
  }, [materials.length]);

  useEffect(() => {
    refreshData(false);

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