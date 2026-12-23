interface SearchFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export const SearchField = ({ label, value, onChange }: SearchFieldProps) => (
  <input
    type="search"
    aria-label={label}
    placeholder={label}
    maxLength={100}
    value={value}
    onChange={e => onChange(e.target.value)}
    className="flex-1 min-w-[220px] border-2 border-gray-200 rounded-lg px-4 py-2 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:border-teal-500"
  />
);
