import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react';

/** Can take the focus, so that a wide table can be scrolled with the keyboard. */
export const Table = ({ children }: { children: ReactNode }) => (
  <div tabIndex={0} className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
    <table className="w-full text-sm text-left">{children}</table>
  </div>
);

export const TableHeader = ({ children }: { children: ReactNode }) => (
  <thead className="border-b border-slate-200 text-slate-500">
    <tr>{children}</tr>
  </thead>
);

export const TableHead = ({ className = '', ...props }: ThHTMLAttributes<HTMLTableCellElement>) => (
  <th className={`px-4 py-3 text-xs font-medium ${className}`} {...props} />
);

export const TableBody = ({ children }: { children: ReactNode }) => (
  <tbody className="divide-y divide-slate-100">{children}</tbody>
);

export const TableRow = ({ className = '', ...props }: HTMLAttributes<HTMLTableRowElement>) => (
  <tr className={`hover:bg-slate-50 transition-colors ${className}`} {...props} />
);

export const TableCell = ({ className = '', ...props }: TdHTMLAttributes<HTMLTableCellElement>) => (
  <td className={`px-4 py-3 ${className}`} {...props} />
);
