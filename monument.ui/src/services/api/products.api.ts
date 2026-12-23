import type { Page, Product, ProductInput, ProductQuery } from '@/types/models';
import { apiClient } from './client';

export const getProducts = async (query: ProductQuery) => (await apiClient.get<Page<Product>>('/products', { params: query })).data;
export const getProductsByIds = async (ids: string[]) =>
  (await apiClient.get<Page<Product>>('/products', { params: { ids, pageSize: 100 } })).data.items;
export const getProduct = async (id: string) => (await apiClient.get<Product>(`/products/${id}`)).data;
export const createProduct = async (product: ProductInput) => (await apiClient.post<Product>('/products', product)).data;
export const updateProduct = async (id: string, product: ProductInput) => (await apiClient.put<Product>(`/products/${id}`, product)).data;
export const deleteProduct = async (id: string) => { await apiClient.delete(`/products/${id}`); };
