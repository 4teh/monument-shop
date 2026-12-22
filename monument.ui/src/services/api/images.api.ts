// src/services/api/images.api.ts
import { apiClient } from './api.client';

export interface ImageUploadResponse {
  url: string;
  fileName: string;
  size: number;
  category: string;
}

export interface MultipleImageUploadResponse {
  images: ImageUploadResponse[];
  errors: string[];
  totalUploaded: number;
  totalFailed: number;
}

const ENDPOINT = '/images';

export const imagesAPI = {
  /**
   * Завантажити кілька зображень (рекомендовано для галереї)
   */
  uploadMultiple: async (files: File[], category: string = 'products'): Promise<MultipleImageUploadResponse> => {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));

    // Використовуємо існуючий apiClient, який вже додає токен та baseURL
    return apiClient.post(`${ENDPOINT}/upload-multiple?category=${category}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  /**
   * Видалити зображення з сервера
   */
  delete: async (imageUrl: string): Promise<void> => {
    // URL має вигляд /api/images/{id}; зовнішні посилання серверу не належать
    const id = imageUrl.match(/\/api\/images\/([0-9a-f-]{36})$/i)?.[1];
    if (id) await apiClient.delete(`${ENDPOINT}/${id}`);
  }
};