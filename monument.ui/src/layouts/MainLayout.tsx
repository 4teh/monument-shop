import { Outlet } from 'react-router-dom';
import { IS_DEMO } from '@/config';
import { CartProvider } from '@/context/CartContext';
import { Footer } from './Footer';
import { Header } from './Header';

export const MainLayout = () => (
  <CartProvider>
    <div className="flex flex-col min-h-screen">
      {IS_DEMO && (
        <p className="bg-gold text-ink text-center text-xs font-bold px-4 py-1.5">
          Демонстраційний проєкт: товари вигадані, замовлення не виконуються
        </p>
      )}
      <Header />
      <main className="flex-grow bg-paper">
        <Outlet />
      </main>
      <Footer />
    </div>
  </CartProvider>
);
