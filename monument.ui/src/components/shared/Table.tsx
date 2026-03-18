// src/components/shared/Table.tsx
import React from 'react';

// 1. Головна обгортка (задає фон, тінь і заокруглення)
export const TableWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
    <table className="w-full text-sm text-left">
      {children}
    </table>
  </div>
);

// 2. Шапка таблиці
export const TableHeader: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <thead className="bg-gray-50 border-b-2 border-gray-200 text-gray-700">
    <tr>{children}</tr>
  </thead>
);

// 3. Заголовок колонки (Th) - фіксуємо єдиний розмір і uppercase
export const TableHead: React.FC<React.ThHTMLAttributes<HTMLTableCellElement>> = ({ children, className = '', ...props }) => (
  <th className={`px-5 py-4 font-bold text-gray-700 uppercase tracking-wider text-xs ${className}`} {...props}>
    {children}
  </th>
);

// 4. Тіло таблиці (з розділювачами рядків)
export const TableBody: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <tbody className="divide-y divide-gray-100">
    {children}
  </tbody>
);

// 5. Рядок таблиці (з єдиним hover-ефектом)
export const TableRow: React.FC<React.HTMLAttributes<HTMLTableRowElement>> = ({ children, className = '', ...props }) => (
  <tr className={`hover:bg-gray-50 transition-colors ${className}`} {...props}>
    {children}
  </tr>
);

// 6. Клітинка таблиці (Td)
export const TableCell: React.FC<React.TdHTMLAttributes<HTMLTableCellElement>> = ({ children, className = '', ...props }) => (
  <td className={`px-5 py-4 ${className}`} {...props}>
    {children}
  </td>
);