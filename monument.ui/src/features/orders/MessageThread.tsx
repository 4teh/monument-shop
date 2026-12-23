import { useState, type FormEvent } from 'react';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import type { OrderMessage } from '@/types/models';
import { formatDateTime } from '@/utils/format';

interface MessageThreadProps {
  messages: OrderMessage[];
  viewer: OrderMessage['author'];
  emptyText: string;
  placeholder: string;
  isSending: boolean;
  error?: string;
  onSend: (text: string, onSent: () => void) => void;
}

const AUTHORS: Record<OrderMessage['author'], string> = { customer: 'Клієнт', staff: 'Майстерня' };

/** The conversation about an order, the same for the customer and the staff. */
export const MessageThread = ({ messages, viewer, emptyText, placeholder, isSending, error, onSend }: MessageThreadProps) => {
  const [text, setText] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSend(text, () => setText(''));
  };

  return (
    <div className="space-y-4">
      {messages.length === 0 ? <p className="text-sm text-slate-500">{emptyText}</p> : (
        <ul className="space-y-3">
          {messages.map(({ id, author, text, createdAt }) => (
            <li key={id} className={`w-fit max-w-[85%] rounded-xl px-4 py-2.5 text-sm ${author === viewer ? 'ml-auto bg-gold/15' : 'bg-slate-100'}`}>
              <p className="mb-0.5 text-xs text-slate-600">{author === viewer ? 'Ви' : AUTHORS[author]}, {formatDateTime(createdAt)}</p>
              <p className="whitespace-pre-line break-words text-slate-900">{text}</p>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <Input as="textarea" label="Повідомлення" required maxLength={2000} placeholder={placeholder} className="h-20 resize-y" error={error} value={text} onChange={e => setText(e.target.value)} />
        <Button type="submit" variant="secondary" disabled={isSending || !text.trim()}>{isSending ? 'Надсилаємо...' : 'Надіслати'}</Button>
      </form>
    </div>
  );
};
