import { useId, useRef, useState } from 'react';
import { fieldClass } from '@/components/shared/Input';
import { CalendarIcon } from '@/components/shared/icons';
import { formatDay, parseDay } from '../utils/day';

interface DateFieldProps {
  label: string;
  /** yyyy-mm-dd, empty when there is no date. */
  value: string;
  onChange: (value: string) => void;
}

/** A plain date input shows the format of the browser's language, e.g. mm/dd/yyyy. This one always shows dd.mm.yyyy. */
export const DateField = ({ label, value, onChange }: DateFieldProps) => {
  const id = useId();
  const picker = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(formatDay(value));
  const isInvalid = text !== '' && parseDay(text) === undefined;

  const handleText = (text: string) => {
    setText(text);
    const day = parseDay(text);
    if (day !== undefined || text === '') onChange(day ?? '');
  };

  return (
    <div className="flex w-full flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-slate-700">{label}</label>
      <div className="relative">
        <input
          id={id}
          ref={input => input?.setCustomValidity(isInvalid ? 'Введіть дату у форматі дд.мм.рррр' : '')}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="дд.мм.рррр"
          value={text}
          onChange={e => handleText(e.target.value.trim())}
          className={`${fieldClass} w-full border-slate-300 pr-11`}
        />
        <input
          ref={picker}
          type="date"
          tabIndex={-1}
          aria-hidden="true"
          value={value}
          onChange={e => { setText(formatDay(e.target.value)); onChange(e.target.value); }}
          className="pointer-events-none absolute bottom-0 right-0 h-full w-11 opacity-0"
        />
        <button type="button" onClick={() => picker.current?.showPicker()} aria-label="Відкрити календар" className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-500 transition-colors hover:text-slate-900">
          <CalendarIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};
