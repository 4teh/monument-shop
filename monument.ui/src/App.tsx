import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { MainLayout } from './layouts/MainLayout';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Delivery } from './pages/Delivery';
import { Contacts } from './pages/Contacts';
import { ProductDetail } from './pages/ProductDetail';
import { Admin } from './pages/Admin';
import { ScrollToTop } from './layouts/ScrollToTop';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { OrderSuccess } from './pages/OrderSuccess';
import { TrackOrder } from './pages/TrackOrder';
import { NotFound } from './pages/NotFound';
import { Login } from './pages/Login';
import { MapSharedLayout } from './layouts/MapSharedLayout';
import { signalRService } from './services/api/signalr.service';

/**
 * Application root component.
 * Sets up routing, real-time data sync via SignalR, and global notification system.
 */
function App() {
  useEffect(() => {
    const initializeRealtime = async () => {
      try {
        await signalRService.startConnection();
      } catch {
        // Connection errors are handled by SignalR service
      }
    };

    initializeRealtime();

    return () => {
      signalRService.stopConnection();
    };
  }, []);

  return (
    <>
      <Toaster position="top-center" />

      <Router>
        <ScrollToTop />

        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-success" element={<OrderSuccess />} />
            <Route path="/track" element={<TrackOrder />} />

            <Route element={<MapSharedLayout />}>
              <Route path="/delivery" element={<Delivery />} />
              <Route path="/contacts" element={<Contacts />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="/login" element={<Login />} />
          <Route path="/admin/*" element={<Admin />} />
        </Routes>
      </Router>
    </>
  );
}

export default App;