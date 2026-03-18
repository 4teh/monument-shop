// src/App.tsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Delivery } from './pages/Delivery';
import { Contacts } from './pages/Contacts';
import { ProductDetail } from './pages/ProductDetail';
import { Admin } from './pages/Admin';
import { ScrollToTop } from './layouts/ScrollToTop';

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        {/* Публічні маршрути з хедером та футером */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/delivery" element={<Delivery />} />
          <Route path="/contacts" element={<Contacts />} />
          <Route path="/product/:id" element={<ProductDetail />} />
        </Route>
        {/* Адмін маршрут без хедера та футера */}
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </Router>
  );
}

export default App;