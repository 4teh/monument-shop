import type { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, type AxiosResponse } from 'axios';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { CartProvider, type CartLine } from '@/context/CartContext';
import { queryClient } from '@/services/queries';
import type { Product } from '@/types/models';

export const product = (id: string, price: number): Product => ({
  id, price, name: `Стела ${id}`, categoryId: 'c1', materialIds: [], description: '', fullDescription: '', images: [],
});

export const fillCart = (...lines: CartLine[]) => localStorage.setItem('cart', JSON.stringify(lines));

export const apiError = (data: unknown) => new AxiosError('', '', undefined, undefined, { status: 400, data } as AxiosResponse);

/** Renders a page at "/" with a loaded catalog. */
export const renderPage = (page: ReactNode, products: Product[] = []) => {
  queryClient.setQueryData(['products'], products);
  render(
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <MemoryRouter>
          <Routes>
            <Route path="/" element={page} />
            <Route path="/order-success" element={<p>Замовлення прийнято</p>} />
            <Route path="/cart" element={<p>Сторінка кошика</p>} />
          </Routes>
        </MemoryRouter>
      </CartProvider>
    </QueryClientProvider>,
  );
  return userEvent.setup();
};
