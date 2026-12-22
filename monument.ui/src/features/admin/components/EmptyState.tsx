interface EmptyStateProps {
  icon: string;
  title: string;
  text?: string;
}

export const EmptyState = ({ icon, title, text }: EmptyStateProps) => (
  <div className="text-center py-16 px-4 bg-white border border-gray-200 shadow-sm rounded-xl">
    <span className="text-5xl block mb-4">{icon}</span>
    <p className="text-lg font-bold text-gray-800">{title}</p>
    {text && <p className="text-sm mt-1 text-gray-500">{text}</p>}
  </div>
);
