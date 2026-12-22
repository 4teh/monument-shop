import type { ReactNode } from 'react';

interface PageMessageProps {
  title: string;
  text: string;
  children?: ReactNode;
}

/** A page that has nothing but a message: an empty cart, a missing product, a load error. */
export const PageMessage = ({ title, text, children }: PageMessageProps) => (
  <section className="flex flex-col items-center text-center px-4 py-32">
    <h1 className="text-3xl font-serif font-bold text-slate-900 mb-3">{title}</h1>
    <p className="text-slate-500 mb-8 max-w-md">{text}</p>
    {children}
  </section>
);
