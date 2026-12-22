import { useEffect } from 'react';

const SITE = 'Граніт-Сервіс';

export const usePageTitle = (title?: string) => {
  useEffect(() => {
    const previous = document.title;
    if (title) document.title = `${title} — ${SITE}`;
    return () => { document.title = previous; };
  }, [title]);
};
