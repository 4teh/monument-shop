export const EmptyState = ({ title, text }: { title: string; text?: string }) => (
  <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-14 text-center">
    <p className="font-medium text-slate-800">{title}</p>
    {text && <p className="mt-1 text-sm text-slate-500">{text}</p>}
  </div>
);
