export const Spinner = ({ text = 'Завантаження...' }: { text?: string }) => (
  <div role="status" className="flex flex-col items-center justify-center py-24">
    <div className="w-12 h-12 border-4 border-gray-200 border-t-teal-500 rounded-full animate-spin" />
    <p className="text-gray-500 font-medium animate-pulse mt-4">{text}</p>
  </div>
);
