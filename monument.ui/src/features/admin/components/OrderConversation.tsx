import { useEffect } from 'react';
import { MessageThread } from '@/features/orders/MessageThread';
import { getOrderFile, markOrderMessagesAsRead, sendOrderFiles, sendOrderReply } from '@/services/api/orders.api';
import { useOrder } from '@/services/queries';
import type { MessageDraft, Order } from '@/types/models';
import { useAdminMutation } from '../hooks/useAdminMutation';

const STAFF_SUGGESTIONS = [
  'Ескіз надішлемо найближчим часом.',
  'Пам\'ятник готовий, чекаємо вас у майстерні.',
  'Зателефонуємо вам, щоб уточнити деталі.',
];

/** Reads the order itself: the one in the open form does not get new messages. */
export const OrderConversation = ({ order }: { order: Order }) => {
  const { data } = useOrder(order.id);
  const { messages, hasUnreadMessage } = data ?? order;
  const { mutate: markAsRead } = useAdminMutation((count: number) => markOrderMessagesAsRead(order.id, count), {
    invalidates: ['orders'],
    errorMessage: 'Не вдалося позначити повідомлення прочитаним',
  });
  const { mutate: reply, isPending } = useAdminMutation((draft: MessageDraft) => (draft.files.length > 0 ? sendOrderFiles(order.id, draft) : sendOrderReply(order.id, draft.text)), {
    invalidates: ['orders'],
    errorMessage: 'Не вдалося надіслати відповідь',
  });

  const count = messages.length;
  useEffect(() => {
    if (hasUnreadMessage) markAsRead(count);
  }, [hasUnreadMessage, count, markAsRead]);

  return (
    <section className="mt-6 rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">Побажання й правки</h2>
      <MessageThread
        viewer="staff"
        messages={messages}
        emptyText="Клієнт ще нічого не писав. Ваше повідомлення він побачить у своєму кабінеті."
        placeholder="Відповідь клієнтові"
        isSending={isPending}
        onSend={(draft, onSent) => reply(draft, { onSuccess: onSent })}
        loadFile={fileId => getOrderFile(order.id, fileId)}
        suggestions={STAFF_SUGGESTIONS}
      />
    </section>
  );
};
