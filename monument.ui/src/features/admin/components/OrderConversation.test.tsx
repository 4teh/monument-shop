import { screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import * as ordersApi from '@/services/api/orders.api';
import { renderPage } from '@/test/utils';
import type { Order } from '@/types/models';
import { OrderConversation } from './OrderConversation';

it('marks the shown messages as read and sends the reply', async () => {
  const order = {
    id: 'o1', hasUnreadMessage: true, messages: [{ id: 'm1', author: 'customer', text: 'Висоту 110 см', files: [], asksApproval: false, createdAt: '2030-01-01T00:00:00Z' }],
  } as Partial<Order> as Order;
  const getOrder = vi.spyOn(ordersApi, 'getOrder').mockResolvedValue(order);
  const markAsRead = vi.spyOn(ordersApi, 'markOrderMessagesAsRead').mockImplementation(async () => { getOrder.mockResolvedValue({ ...order, hasUnreadMessage: false }); });
  const reply = vi.spyOn(ordersApi, 'sendOrderReply').mockResolvedValue();
  const user = await renderPage(<OrderConversation order={order} />);
  await waitFor(() => expect(markAsRead).toHaveBeenCalledWith('o1', 1));

  await user.type(screen.getByLabelText('Повідомлення'), 'Зробимо');
  await user.click(screen.getByRole('button', { name: 'Надіслати' }));

  await waitFor(() => expect(reply).toHaveBeenCalledWith('o1', 'Зробимо'));
});

it('sends a sketch and asks the customer to approve it', async () => {
  const order = { id: 'o2', hasUnreadMessage: false, messages: [] } as Partial<Order> as Order;
  vi.spyOn(ordersApi, 'getOrder').mockResolvedValue(order);
  const sendFiles = vi.spyOn(ordersApi, 'sendOrderFiles').mockResolvedValue();
  const user = await renderPage(<OrderConversation order={order} />);

  const sketch = new File(['png'], 'sketch.png', { type: 'image/png' });
  await user.upload(screen.getByLabelText('Додати ескіз або фото'), sketch);
  await user.type(screen.getByLabelText('Повідомлення'), 'Ескіз пам\'ятника');
  await user.click(screen.getByLabelText('Попросити клієнта погодити ескіз'));
  await user.click(screen.getByRole('button', { name: 'Надіслати' }));

  await waitFor(() => expect(sendFiles).toHaveBeenCalledWith('o2', { text: "Ескіз пам'ятника", files: [sketch], asksApproval: true }));
});
