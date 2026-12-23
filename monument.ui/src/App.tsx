import { lazy, Suspense, useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { createBrowserRouter, createRoutesFromElements, Navigate, Outlet, Route, RouterProvider } from 'react-router-dom';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { Spinner } from '@/components/shared/Spinner';
import { MainLayout } from '@/layouts/MainLayout';
import { MapLayout } from '@/layouts/MapLayout';
import { RequireAuth } from '@/layouts/RequireAuth';
import { ScrollToTop } from '@/layouts/ScrollToTop';
import { Account } from '@/pages/Account';
import { About } from '@/pages/About';
import { Cart } from '@/pages/Cart';
import { Checkout } from '@/pages/Checkout';
import { Contacts } from '@/pages/Contacts';
import { Delivery } from '@/pages/Delivery';
import { Home } from '@/pages/Home';
import { Login } from '@/pages/Login';
import { Materials } from '@/pages/Materials';
import { NotFound } from '@/pages/NotFound';
import { OrderGuide } from '@/pages/OrderGuide';
import { OrderSuccess } from '@/pages/OrderSuccess';
import { Pay } from '@/pages/Pay';
import { ProductDetail } from '@/pages/ProductDetail';
import { queryClient } from '@/services/queries';
import { connectRealtime } from '@/services/realtime';

// Visitors never need the admin panel, so it is a separate bundle.
const Admin = lazy(() => import('@/pages/Admin').then(module => ({ default: module.Admin })));

const Root = () => (
  <>
    <ScrollToTop />
    <ErrorBoundary>
      <Suspense fallback={<Spinner />}>
        <Outlet />
      </Suspense>
    </ErrorBoundary>
  </>
);

// Not BrowserRouter: only this router can stop the back button, see useLeaveConfirmation.
const router = createBrowserRouter(createRoutesFromElements(
  <Route element={<Root />}>
    <Route element={<MainLayout />}>
      <Route path="/" element={<Home />} />
      <Route path="/materials" element={<Materials />} />
      <Route path="/order-guide" element={<OrderGuide />} />
      <Route path="/about" element={<About />} />
      <Route path="/product/:id" element={<ProductDetail />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/order-success" element={<OrderSuccess />} />
      <Route path="/pay/:id" element={<Pay />} />
      <Route path="/account" element={<Account />} />
      {/* The old address of the order status. */}
      <Route path="/track" element={<Navigate to="/account" replace />} />
      <Route element={<MapLayout />}>
        <Route path="/delivery" element={<Delivery />} />
        <Route path="/contacts" element={<Contacts />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Route>
    <Route path="/login" element={<Login />} />
    <Route element={<RequireAuth />}>
      <Route path="/admin" element={<Admin />} />
    </Route>
  </Route>,
));

const App = () => {
  useEffect(connectRealtime, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Toaster position="top-center" />
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
};

export default App;
