import type { ReactNode } from 'react';

export const KpiBar = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-6 bg-white p-4 rounded-xl shadow-sm border border-gray-200">{children}</div>
);

interface KpiProps {
  icon: string;
  label: string;
  value: ReactNode;
  valueClass?: string;
}

export const Kpi = ({ icon, label, value, valueClass = 'text-gray-900' }: KpiProps) => (
  <div className="flex items-center gap-3">
    <span className="text-3xl">{icon}</span>
    <div>
      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">{label}</p>
      <p className={`text-xl font-black ${valueClass}`}>{value}</p>
    </div>
  </div>
);
