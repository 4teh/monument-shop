import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react';

export const Table = ({ children }: { children: ReactNode }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
    <table className="w-full text-sm text-left">{children}</table>
  </div>
);

export const TableHeader = ({ children }: { children: ReactNode }) => (
  <thead className="bg-gray-50 border-b-2 border-gray-200 text-gray-700">
    <tr>{children}</tr>
  </thead>
);

export const TableHead = ({ className = '', ...props }: ThHTMLAttributes<HTMLTableCellElement>) => (
  <th className={`px-5 py-4 font-bold uppercase tracking-wider text-xs ${className}`} {...props} />
);

export const TableBody = ({ children }: { children: ReactNode }) => (
  <tbody className="divide-y divide-gray-100">{children}</tbody>
);

export const TableRow = ({ className = '', ...props }: HTMLAttributes<HTMLTableRowElement>) => (
  <tr className={`hover:bg-gray-50 transition-colors ${className}`} {...props} />
);

export const TableCell = ({ className = '', ...props }: TdHTMLAttributes<HTMLTableCellElement>) => (
  <td className={`px-5 py-4 ${className}`} {...props} />
);
