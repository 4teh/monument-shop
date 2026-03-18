import axios from 'axios';

// Базовий URL твого ASP.NET сервера (зазвичай https://localhost:5001 або 7xxx)
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://localhost:5001/api';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // Дозволяє передавати кукі/токени між різними портами (localhost:3000 -> localhost:5001)
  withCredentials: true, 
});

// Інтерцептор для обробки помилок з бекенду
apiClient.interceptors.response.use(
  (response) => response.data, // Відразу повертаємо дані, щоб не писати response.data всюди
  (error) => {
    console.error('API Error:', error.response?.status, error.response?.data);
    
    if (error.response?.status === 401) {
      // Тут можна додати логіку редиректу на сторінку логіну
      console.warn('Неавторизовано! Потрібен логін.');
    }
    
    return Promise.reject(error);
  }
);