import { apiClient } from './client';

interface ImageUploadResult {
  images: { url: string }[];
  errors: string[];
}

export const uploadImages = async (files: File[], category: 'products' | 'materials') => {
  const form = new FormData();
  files.forEach(file => form.append('files', file));
  return (await apiClient.post<ImageUploadResult>('/images', form, { params: { category }, timeout: 60_000 })).data;
};
