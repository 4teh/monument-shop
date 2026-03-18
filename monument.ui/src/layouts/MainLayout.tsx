// src/layouts/MainLayout.tsx
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { SettingsProvider } from '@/context/SettingsContext';

export const MainLayout = () => {
  return (
    // 🔥 Огортаємо весь каркас сайту у Провайдер налаштувань
    <SettingsProvider>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow">
          {/* Outlet (і всі сторінки всередині) тепер мають доступ до useSettings! */}
          <Outlet />
        </main>
        <Footer />
      </div>
    </SettingsProvider>
  );
};