// src/components/shared/PageHero.tsx
import React from 'react';

interface PageHeroProps {
  description?: React.ReactNode;
  className?: string; 
}

export const PageHero: React.FC<PageHeroProps> = ({ 
  description,
  // 🔥 Додано 'hidden lg:flex': приховуємо на мобільних, показуємо від 1024px
  className = "hidden lg:flex py-3 sm:py-4", 
}) => {
  // Якщо опису немає, блок не рендериться
  if (!description) return null;

  return (
    <section className={`bg-[#171C22] border-b border-white/5 items-center justify-center px-4 ${className}`}>
      <p className="text-[15px] text-[#F2F0EA] font-sans tracking-wide text-center max-w-4xl">
        {description}
      </p>
    </section>
  );
};