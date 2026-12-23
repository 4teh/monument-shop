import type { ReactNode } from 'react';

/** The title of a tab with its main action. */
export const AdminHeader = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="flex min-h-10 flex-wrap items-center justify-between gap-3">
    <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
    {children}
  </div>
);
