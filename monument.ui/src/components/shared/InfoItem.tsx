import type { ReactNode } from 'react';

export const InfoItem = ({ icon, children }: { icon: ReactNode; children: ReactNode }) => (
  <div className="flex gap-4">
    {icon && (
      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-gold text-lg">
        {icon}
      </div>
    )}
    <div>{children}</div>
  </div>
);

export const InfoLabel = ({ children }: { children: string }) => (
  <h3 className="text-[11px] uppercase tracking-widest text-slate-500 font-bold mb-1">{children}</h3>
);
