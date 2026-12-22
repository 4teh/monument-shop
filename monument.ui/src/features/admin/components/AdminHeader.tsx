import type { ReactNode } from 'react';

interface AdminHeaderProps {
  title: string;
  description: string;
  children?: ReactNode;
}

export const AdminHeader = ({ title, description, children }: AdminHeaderProps) => (
  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
    <div>
      <h2 className="text-xl font-bold text-gray-800">{title}</h2>
      <p className="text-gray-500 text-sm font-medium">{description}</p>
    </div>
    {children}
  </div>
);
