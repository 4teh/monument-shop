// src/services/products.service.ts
import { readData, writeData, STORAGE_KEYS } from './storage.core';
import type { Product } from '@/data/products';
import { PRODUCTS as DEFAULT_PRODUCTS } from '@/data/products';

export const getProducts = () => readData<Product[]>(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);

export const saveProducts = (products: Product[]) => writeData(STORAGE_KEYS.PRODUCTS, products);

export const addProduct = (product: Product) => {
  const products = getProducts();
  const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
  saveProducts([...products, { ...product, id: newId }]);
};

export const updateProduct = (id: number, product: Partial<Product>) => {
  saveProducts(getProducts().map(p => p.id === id ? { ...p, ...product } : p));
};

export const deleteProduct = (id: number) => {
  saveProducts(getProducts().filter(p => p.id !== id));
};