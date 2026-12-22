// src/pages/NotFound.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/shared/Button';

export const NotFound: React.FC = () => (
  <section className="flex flex-col items-center text-center px-4 py-32 bg-[#FDFDFB]">
    <p className="text-6xl font-serif font-bold text-[#B08A3C] mb-4">404</p>
    <h1 className="text-3xl font-serif font-bold text-slate-900 mb-3">Сторінку не знайдено</h1>
    <p className="text-slate-500 mb-8 max-w-md">Можливо, посилання застаріло або містить помилку.</p>
    <Button as={Link} to="/" variant="premium">До каталогу</Button>
  </section>
);
