import { useEffect } from 'react';
import { MessageThread } from '@/features/orders/MessageThread';
import { markOrderMessagesAsRead, sendOrderReply } from '@/services/api/orders.api';
import { useOrder } from '@/services/queries';
import type { Order } from '@/types/models';
import { useAdminMutation } from '../hooks/useAdminMutation';

/** Reads the order itself: the one in the open form does not get new messages. */
export const OrderConversation = ({ order }: { order: Order }) => {
  const { data } = useOrder(order.id);
  const { messages, hasUnreadMessage } = data ?? order;
  const { mutate: markAsRead } = useAdminMutation((count: number) => markOrderMessagesAsRead(order.id, count), {
    invalidates: ['orders'],
    errorMessage: 'Не вдалося позначити повідомлення прочитаним',
  });
  const { mutate: reply, isPending } = useAdminMutation((text: string) => sendOrderReply(order.id, text), {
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
        onSend={(text, onSent) => reply(text, { onSuccess: onSent })}
      />
    </section>
  );
};
