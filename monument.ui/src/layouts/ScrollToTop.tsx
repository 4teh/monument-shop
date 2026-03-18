// src/components/common/ScrollToTop.tsx
import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

export const ScrollToTop = () => {
  const { pathname } = useLocation();
  const navType = useNavigationType();

  useEffect(() => {
    // PUSH — користувач клікнув на посилання (нова сторінка)
    // REPLACE — заміна поточного шляху в історії
    // POP — користувач натиснув "Назад" або "Вперед" у браузері

    if (navType !== 'POP') {
      // Скролимо вгору тільки якщо це НЕ кнопка "Назад"
      window.scrollTo(0, 0);
    }
  }, [pathname, navType]);

  return null;
};