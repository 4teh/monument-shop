import { useState } from 'react';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import { deleteMessage, markMessageAsRead, markMessageAsReplied, updateMessageNotes } from '@/services/api/messages.api';
import type { ContactMessage } from '@/types/models';
import { useAdminMutation } from '../hooks/useAdminMutation';
import { useIsAdmin } from '../hooks/useIsAdmin';

export const MessageDetails = ({ message }: { message: ContactMessage }) => {
  const isAdmin = useIsAdmin();
  const savedNotes = message.notes ?? '';
  const [notes, setNotes] = useState(savedNotes);
  const options = { invalidates: ['messages' as const], errorMessage: 'Не вдалося зберегти зміни' };

  const { mutate: toggleRead } = useAdminMutation(() => markMessageAsRead(message.id, !message.isRead), options);
  const { mutate: markReplied } = useAdminMutation(() => markMessageAsReplied(message.id), options);
  const { mutate: saveNotes, isPending: isSavingNotes } = useAdminMutation(() => updateMessageNotes(message.id, notes), options);
  const { mutate: remove } = useAdminMutation(() => deleteMessage(message.id), options);

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-8">
        <div>
          <h2 className="text-sm font-medium text-slate-700 mb-1">Текст повідомлення</h2>
          <p className="bg-white p-4 rounded-lg border border-slate-200 text-slate-800 whitespace-pre-wrap">{message.message}</p>
        </div>
        <div className="space-y-2">
          <Input as="textarea" label="Нотатки менеджера" maxLength={2000} className="h-24 resize-y" placeholder="Наприклад: зателефонував, домовились про зустріч" value={notes} onChange={e => setNotes(e.target.value)} />
          {notes !== savedNotes && <Button size="sm" onClick={() => saveNotes()} disabled={isSavingNotes}>Зберегти нотатки</Button>}
        </div>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-4">
        {!message.repliedAt && <Button variant="secondary" size="sm" onClick={() => markReplied()}>Позначити як «Відповіли»</Button>}
        <Button variant="secondary" size="sm" onClick={() => toggleRead()}>
          {message.isRead ? 'Позначити як непрочитане' : 'Позначити як прочитане'}
        </Button>
        {isAdmin && <Button variant="danger" size="sm" className="ml-auto" onClick={() => { if (window.confirm('Видалити це повідомлення?')) remove(); }}>Видалити</Button>}
      </div>
    </div>
  );
};
