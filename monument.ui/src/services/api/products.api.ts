import type { Product, ProductInput } from '@/types/models';
import { apiClient } from './client';

export const getProducts = async () => (await apiClient.get<Product[]>('/products')).data;
export const getProduct = async (id: string) => (await apiClient.get<Product>(`/products/${id}`)).data;
export const createProduct = async (product: ProductInput) => (await apiClient.post<Product>('/products', product)).data;
export const updateProduct = async (id: string, product: ProductInput) => (await apiClient.put<Product>(`/products/${id}`, product)).data;
export const deleteProduct = async (id: string) => { await apiClient.delete(`/products/${id}`); };
