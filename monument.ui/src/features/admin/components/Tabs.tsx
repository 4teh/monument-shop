interface TabsProps<T extends string> {
  tabs: Record<T, { label: string }>;
  value: T;
  onChange: (tab: T) => void;
}

/** Switches parts of one page. */
export const Tabs = <T extends string>({ tabs, value, onChange }: TabsProps<T>) => (
  <div className="flex gap-6 overflow-x-auto border-b border-slate-200">
    {(Object.keys(tabs) as T[]).map(key => (
      <button
        key={key}
        onClick={() => onChange(key)}
        aria-pressed={value === key}
        className={`-mb-px whitespace-nowrap border-b-2 pb-2.5 text-sm font-medium transition-colors ${value === key ? 'border-gold text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
      >
        {tabs[key].label}
      </button>
    ))}
  </div>
);
