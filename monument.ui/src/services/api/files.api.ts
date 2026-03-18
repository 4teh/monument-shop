// src/services/api/files.api.ts

// ⚠️ ТИМЧАСОВИЙ MOCK: Перетворює файл у Base64 рядок для зберігання в localStorage.
// Коли буде бекенд, тут буде звичайний axios.post FormData.

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const uploadImageAsync = async (file: File): Promise<string> => {
  // 1. Імітуємо затримку інтернету (ніби файл вантажиться на сервер)
  await delay(800); 

  // 2. Читаємо файл і перетворюємо його в Base64
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = () => {
      // reader.result містить рядок типу "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
      resolve(reader.result as string);
    };
    
    reader.onerror = (error) => {
      reject(error);
    };
    
    reader.readAsDataURL(file);
  });
};