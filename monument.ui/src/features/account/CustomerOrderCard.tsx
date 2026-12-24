import { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { MessageThread } from '@/features/orders/MessageThread';
import { OrderProgress } from './OrderProgress';
import { DELIVERY_LABELS, isClosed, PAYMENT_LABELS, STATUS_VARIANTS, TRACKING_LABELS } from '@/features/orders/orderLabels';
import { PayButton } from '@/features/payments/PayButton';
import { getShownPayment, needsRefund, PAYMENT_STATUS_LABELS, PAYMENT_STATUS_VARIANTS } from '@/features/payments/paymentLabels';
import { approveSketch, getCustomerFile, markRepliesAsRead, sendCustomerFiles, sendCustomerMessage } from '@/services/api/account.api';
import { invalidate } from '@/services/queries';
import type { CustomerOrder, MessageDraft } from '@/types/models';
import { getApiErrorMessage } from '@/utils/apiError';
import { formatDate, formatDay, formatPrice } from '@/utils/format';

const sectionClass = 'border-t border-slate-100 pt-5';

const CUSTOMER_SUGGESTIONS = ['Змініть, будь ласка, адресу доставки на: ', 'Прошу скасувати замовлення', 'Коли пам\'ятник буде готовий?'];

export const CustomerOrderCard = ({ order, phone }: { order: CustomerOrder; phone: string }) => {
  const { mutate: send, error, isPending } = useMutation({
    mutationFn: (draft: MessageDraft) => (draft.files.length > 0 ? sendCustomerFiles(order.id, draft) : sendCustomerMessage(order.id, draft.text)),
    onSuccess: () => invalidate('account'),
  });
  const approval = useMutation({
    mutationFn: (messageId: string) => approveSketch(order.id, messageId),
    onSuccess: () => invalidate('account'),
  });
  const { mutate: markAsRead } = useMutation({
    mutationFn: (count: number) => markRepliesAsRead(order.id, count),
    onSuccess: () => invalidate('account'),
  });

  // A finished order is folded: it is usually there only for the record.
  const [isExpanded, setIsExpanded] = useState(!isClosed(order.status) || order.hasUnreadReply);

  // The server forgets the answer as soon as it is on the screen, the card keeps the mark until the customer leaves.
  const [hasNewReply, setHasNewReply] = useState(order.hasUnreadReply);
  if (order.hasUnreadReply && !hasNewReply) {
    setHasNewReply(true);
    setIsExpanded(true);
  }

  const count = order.messages.length;
  useEffect(() => {
    if (order.hasUnreadReply && isExpanded) markAsRead(count);
  }, [order.hasUnreadReply, isExpanded, count, markAsRead]);

  const payment = getShownPayment(order);
  const details = [
    order.deliveryType && DELIVERY_LABELS[order.deliveryType],
    order.deliveryAddress,
    order.paymentMethod && PAYMENT_LABELS[order.paymentMethod],
  ].filter(Boolean);

  return (
    <article aria-label={`Замовлення ${order.number}`} className="space-y-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-mono font-bold text-slate-900">{order.number || 'Замовлення'}</h2>
          <p className="text-sm text-slate-500">від {formatDate(order.date)}</p>
          {order.completionDate && <p className="text-sm text-slate-600">Орієнтовна готовність: {formatDay(order.completionDate)}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {hasNewReply && <Badge variant="orange">Нова відповідь майстра</Badge>}
          <Badge variant={STATUS_VARIANTS[order.status]}>{TRACKING_LABELS[order.status]}</Badge>
          {isClosed(order.status) && (
            <Button variant="secondary" size="sm" aria-expanded={isExpanded} onClick={() => setIsExpanded(!isExpanded)}>
              {isExpanded ? 'Згорнути' : 'Деталі'}
            </Button>
          )}
        </div>
      </div>

      {isExpanded && <>
        {order.status !== 'cancelled' && (
          <div className={sectionClass}>
            <h3 className="mb-3 font-bold text-slate-900">Хід виготовлення</h3>
            <OrderProgress order={order} />
          </div>
        )}

        <div className={`${sectionClass} text-sm`}>
          <ul className="space-y-2">
            {order.items.map(item => (
              <li key={item.productId} className="flex justify-between gap-4">
                <span className="text-slate-600">{item.productName} × {item.quantity}</span>
                <span className="whitespace-nowrap font-bold tabular-nums">{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex justify-between text-base font-bold"><span>Разом</span><span className="tabular-nums">{formatPrice(order.totalPrice)}</span></p>
          {details.length > 0 && <p className="mt-3 text-slate-600">{details.join(', ')}</p>}
          {order.customerComment && <p className="mt-2 whitespace-pre-line text-slate-600">Ваш коментар: {order.customerComment}</p>}
        </div>

        {payment && (
          <div className={`${sectionClass} flex flex-wrap items-center justify-between gap-3`}>
            <Badge variant={PAYMENT_STATUS_VARIANTS[payment]}>{PAYMENT_STATUS_LABELS[payment]}</Badge>
            {payment !== 'paid' && !isClosed(order.status) && <PayButton order={{ number: order.number, phone }} />}
            {needsRefund(order) && <p className="text-sm text-slate-600">Менеджер зв'яжеться з вами, щоб повернути кошти.</p>}
          </div>
        )}

        <div className={sectionClass}>
          <h3 className="mb-3 font-bold text-slate-900">Побажання й правки</h3>
          <MessageThread
            viewer="customer"
            messages={order.messages}
            emptyText="Напишіть майстрові, що змінити або врахувати. Відповідь з'явиться тут."
            placeholder="Наприклад: зробіть висоту 110 см"
            isSending={isPending}
            error={error ? getApiErrorMessage(error, 'Не вдалося надіслати. Спробуйте ще раз.') : approval.error ? getApiErrorMessage(approval.error, 'Не вдалося погодити ескіз. Спробуйте ще раз.') : undefined}
            onSend={(draft, onSent) => send(draft, { onSuccess: onSent })}
            loadFile={fileId => getCustomerFile(order.id, fileId)}
            onApprove={messageId => approval.mutate(messageId)}
            suggestions={isClosed(order.status) ? [] : CUSTOMER_SUGGESTIONS}
          />
        </div>
      </>}
    </article>
  );
};
