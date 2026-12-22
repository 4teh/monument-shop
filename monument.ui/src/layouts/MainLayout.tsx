// src/layouts/MainLayout.tsx
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { CartProvider } from '@/context/CartContext';
import { SettingsProvider } from '@/context/SettingsContext';

export const MainLayout = () => {
  return (
    <SettingsProvider>
      <CartProvider>
      <div className="flex flex-col min-h-screen">
        {import.meta.env.VITE_DEMO === 'true' && (
          <p className="bg-[#B08A3C] text-[#111418] text-center text-xs font-bold px-4 py-1.5">
            Демонстраційний проєкт: товари вигадані, замовлення не виконуються
          </p>
        )}
        <Header />
        <main className="flex-grow">
          <Outlet />
        </main>
        <Footer />
      </div>
      </CartProvider>
    </SettingsProvider>
  );
};