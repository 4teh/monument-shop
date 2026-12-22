import React from 'react';

export const CartIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.4c.5 0 1 .35 1.1.85l.4 1.4m0 0L7.5 14.25h11.2c1.1-2.3 2.1-4.7 2.9-7.2A60 60 0 005.15 5.25zM7.5 14.25a3 3 0 00-3 3h15.75M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
  </svg>
);
