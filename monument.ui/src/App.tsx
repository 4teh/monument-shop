import { useEffect } from 'react'; // 🔥 Додано useEffect
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Delivery } from './pages/Delivery';
import { Contacts } from './pages/Contacts';
import { ProductDetail } from './pages/ProductDetail';
import { Admin } from './pages/Admin';
import { ScrollToTop } from './layouts/ScrollToTop';
import { Login } from './pages/Login';
import { MapSharedLayout } from './layouts/MapSharedLayout';

// 🔥 Імпортуємо сервіс синхронізації
import { signalRService } from './services/api/signalr.service';

function App() {
  // 🔥 Запускаємо SignalR при старті додатка
  useEffect(() => {
    const startSync = async () => {
      try {
        await signalRService.startConnection();
      } catch (err) {
        console.error("Помилка ініціалізації SignalR:", err);
      }
    };

    startSync();
  }, []);

  return (
    <Router>
      <ScrollToTop />
      <Routes>
        {/* Публічні маршрути з хедером та футером */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route element={<MapSharedLayout />}>
            <Route path="/delivery" element={<Delivery />} />
            <Route path="/contacts" element={<Contacts />} />
          </Route>
        </Route>
        
        {/* Адмін маршрут без хедера та футера */}
        <Route path="/login" element={<Login />} />
        <Route path="/admin/*" element={<Admin />} /> 
        {/* Додано '*' для підтримки вкладених маршрутів адмінки, якщо вони є */}
      </Routes>
    </Router>
  );
}

export default App;