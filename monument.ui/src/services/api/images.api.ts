import { shrinkImage } from '@/utils/shrinkImage';
import { apiClient } from './client';

interface ImageUploadResult {
  images: { url: string }[];
  errors: string[];
}

export const uploadImages = async (files: File[], category: 'products' | 'materials') => {
  const form = new FormData();
  // One by one: ten unpacked photos at once can take all memory of a phone.
  for (const file of files) form.append('files', await shrinkImage(file));
  return (await apiClient.post<ImageUploadResult>('/images', form, { params: { category }, timeout: 60_000 })).data;
};
