// src/services/api/api.client.ts
import axios from 'axios';

// ============================================================================
// КОНФІГУРАЦІЯ
// ============================================================================
// Пояснення: Ми беремо базову адресу з конфігурації Vite (.env файлу).
// Якщо змінної немає (наприклад, під час локальної розробки), використовуємо localhost.
// Це дозволяє деплоїти один і той самий код на тестовий та бойовий сервери.
const BASE_URL = import.meta.env.VITE_API_BASE_URL 
  ? `${import.meta.env.VITE_API_BASE_URL}/api` 
  : 'https://localhost:5001/api';

// Створюємо єдиний екземпляр Axios для всього додатку
export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // Можна додати timeout, щоб запити не висіли вічно, якщо бекенд впав
  timeout: 10000, 
});

// ============================================================================
// REQUEST INTERCEPTOR (Перехоплювач запитів)
// ============================================================================
// Мета: Перед тим, як будь-який запит полетить на сервер, ми автоматично
// "прикріплюємо" до нього пропуск — JWT токен авторизації.
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  
  if (token && config.headers) {
    // Формат Bearer є стандартом для JWT авторизації в ASP.NET
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  return config;
}, (error) => {
  return Promise.reject(error);
});

// ============================================================================
// RESPONSE INTERCEPTOR (Перехоплювач відповідей)
// ============================================================================
// Мета: 1. Зробити так, щоб функції (напр. getProducts) отримували одразу дані,
// а не весь об'єкт відповіді HTTP (деталі заголовків тощо).
// 2. Глобально відловлювати помилки авторизації (прострочений токен).
apiClient.interceptors.response.use(
  (response) => {
    // Замість response.data в самих сервісах, ми дістаємо дані прямо тут.
    // Це робить код у файлах *.api.ts набагато чистішим.
    return response.data;
  },
  (error) => {
    // Відловлюємо 401 Unauthorized (користувач не авторизований або токен прострочився)
    if (error.response?.status === 401) {
      console.warn('🔐 Токен недійсний або прострочений. Виконуємо вихід...');
      
      // Видаляємо старий/невалідний токен
      localStorage.removeItem('auth_token');
      
      // Примусово перекидаємо на сторінку логіну. 
      // Використовуємо window.location, щоб повністю очистити стан React-додатку.
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    
    // Якщо це інша помилка (404, 500), передаємо її далі, щоб обробити в компоненті
    return Promise.reject(error);
  }
);