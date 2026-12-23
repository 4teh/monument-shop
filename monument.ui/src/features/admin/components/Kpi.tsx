import type { ReactNode } from 'react';

export const KpiBar = ({ children }: { children: ReactNode }) => (
  <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 lg:grid-cols-4">{children}</dl>
);

export const Kpi = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="bg-white p-4">
    <dt className="text-sm text-slate-500">{label}</dt>
    <dd className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{value}</dd>
  </div>
);
