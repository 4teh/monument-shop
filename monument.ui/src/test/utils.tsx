import type { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, type AxiosResponse } from 'axios';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { expect, vi } from 'vitest';
import { CartProvider, type CartLine } from '@/context/CartContext';
import * as productsApi from '@/services/api/products.api';
import { queryClient } from '@/services/queries';
import type { Product } from '@/types/models';

export const product = (id: string, price: number): Product => ({
  id, price, name: `Стела ${id}`, categoryId: 'c1', materialIds: [], description: '', fullDescription: '', images: [],
});

export const fillCart = (...lines: CartLine[]) => localStorage.setItem('cart', JSON.stringify(lines));

export const apiError = (data: unknown) => new AxiosError('', '', undefined, undefined, { status: 400, data } as AxiosResponse);

/** Renders a page at "/", with an optional query string. The cart finds only the given products. */
export const renderPage = async (page: ReactNode, products: Product[] = [], search = '') => {
  window.history.replaceState(null, '', `/${search}`);
  vi.spyOn(productsApi, 'getProductsByIds').mockImplementation(async ids => products.filter(p => ids.includes(p.id)));
  render(
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        {/* The catalog filter reads window.location, so not MemoryRouter. */}
        <BrowserRouter>
          <Routes>
            <Route path="/" element={page} />
            <Route path="/order-success" element={<p>Замовлення прийнято</p>} />
            <Route path="/cart" element={<p>Сторінка кошика</p>} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </QueryClientProvider>,
  );
  await waitFor(() => expect(queryClient.isFetching()).toBe(0));
  return userEvent.setup();
};
