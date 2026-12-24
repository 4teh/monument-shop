import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import type { MessageDraft, MessageFile, OrderMessage } from '@/types/models';
import { formatDateTime } from '@/utils/format';

const MAX_FILES = 5;

interface MessageThreadProps {
  messages: OrderMessage[];
  viewer: OrderMessage['author'];
  emptyText: string;
  placeholder: string;
  isSending: boolean;
  error?: string;
  onSend: (draft: MessageDraft, onSent: () => void) => void;
  /** Files of orders are private, so they come with the token and not by a plain link. */
  loadFile: (fileId: string) => Promise<Blob>;
  /** Given to the customer: approves a sketch of the workshop. */
  onApprove?: (messageId: string) => void;
  /** Ready beginnings of a message; a tap puts one into the field. */
  suggestions?: string[];
}

const AUTHORS: Record<OrderMessage['author'], string> = { customer: 'Клієнт', staff: 'Майстерня' };

const useObjectUrl = (blob: Blob | undefined) => {
  const url = useMemo(() => blob && URL.createObjectURL(blob), [blob]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  return url;
};

const Picture = ({ file, loadFile }: { file: MessageFile; loadFile: MessageThreadProps['loadFile'] }) => {
  // The content behind an id never changes.
  const { data, isError } = useQuery({ queryKey: ['files', file.id], queryFn: () => loadFile(file.id), staleTime: Infinity });
  const url = useObjectUrl(data);

  if (!url) {
    return <span className="flex h-24 w-24 items-center justify-center rounded-lg bg-white/60 p-2 text-center text-xs text-slate-500">{isError ? 'Не вдалося завантажити' : file.fileName}</span>;
  }

  return (
    <a href={url} target="_blank" rel="noreferrer" title={file.fileName}>
      <img src={url} alt={file.fileName} className="h-24 w-24 rounded-lg object-cover" />
    </a>
  );
};

const Approval = ({ message, viewer, onApprove }: { message: OrderMessage; viewer: OrderMessage['author']; onApprove?: (id: string) => void }) => {
  if (!message.asksApproval) return null;
  if (message.approvedAt) return <p className="mt-2 text-xs font-medium text-green-700">Ескіз погоджено {formatDateTime(message.approvedAt)}</p>;
  if (viewer === 'staff') return <p className="mt-2 text-xs font-medium text-orange-700">Чекає погодження клієнта</p>;

  return (
    <div className="mt-3 space-y-2">
      <p className="text-xs text-slate-600">Якщо все гаразд, погодьте ескіз. Якщо ні, напишіть нижче, що змінити.</p>
      {onApprove && <Button variant="gold" size="sm" onClick={() => onApprove(message.id)}>Погоджую ескіз</Button>}
    </div>
  );
};

/** The conversation about an order, the same for the customer and the staff. */
export const MessageThread = ({ messages, viewer, emptyText, placeholder, isSending, error, onSend, loadFile, onApprove, suggestions = [] }: MessageThreadProps) => {
  const [text, setText] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [asksApproval, setAsksApproval] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSend({ text, files, asksApproval: asksApproval && files.length > 0 }, () => {
      setText('');
      setFiles([]);
      setAsksApproval(false);
    });
  };

  return (
    <div className="space-y-4">
      {messages.length === 0 ? <p className="text-sm text-slate-500">{emptyText}</p> : (
        <ul className="space-y-3">
          {messages.map(message => (
            <li key={message.id} className={`w-fit max-w-[85%] rounded-xl px-4 py-2.5 text-sm ${message.author === viewer ? 'ml-auto bg-gold/15' : 'bg-slate-100'}`}>
              <p className="mb-0.5 text-xs text-slate-600">{message.author === viewer ? 'Ви' : AUTHORS[message.author]}, {formatDateTime(message.createdAt)}</p>
              {message.text && <p className="whitespace-pre-line break-words text-slate-900">{message.text}</p>}
              {message.files.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {message.files.map(file => <Picture key={file.id} file={file} loadFile={loadFile} />)}
                </div>
              )}
              <Approval message={message} viewer={viewer} onApprove={onApprove} />
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        {suggestions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {suggestions.map(suggestion => (
              <button key={suggestion} type="button" className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-700 hover:border-gold" onClick={() => setText(suggestion)}>
                {suggestion.replace(/[:\s]+$/, '')}
              </button>
            ))}
          </div>
        )}
        <Input as="textarea" label="Повідомлення" required={files.length === 0} maxLength={2000} placeholder={placeholder} className="h-20 resize-y" error={error} value={text} onChange={e => setText(e.target.value)} />
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="cursor-pointer rounded-lg border border-dashed border-slate-300 px-3 py-2 text-slate-700 hover:border-gold">
            {viewer === 'staff' ? 'Додати ескіз або фото' : 'Додати фото'}
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="sr-only"
              onChange={e => {
                setFiles([...files, ...Array.from(e.target.files ?? [])].slice(0, MAX_FILES));
                // Otherwise the same file could not be chosen again.
                e.target.value = '';
              }}
            />
          </label>
          {files.length > 0 && (
            <span className="text-slate-600">
              {files.map(f => f.name).join(', ')}{' '}
              <button type="button" className="text-gold-dark underline" onClick={() => setFiles([])}>Прибрати</button>
            </span>
          )}
          {files.length === 0 && <span className="text-slate-500">до {MAX_FILES} фото, кожне до 10 МБ</span>}
        </div>
        {viewer === 'staff' && files.length > 0 && (
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={asksApproval} onChange={e => setAsksApproval(e.target.checked)} />
            Попросити клієнта погодити ескіз
          </label>
        )}
        <Button type="submit" variant="secondary" disabled={isSending || (!text.trim() && files.length === 0)}>{isSending ? 'Надсилаємо...' : 'Надіслати'}</Button>
      </form>
    </div>
  );
};
