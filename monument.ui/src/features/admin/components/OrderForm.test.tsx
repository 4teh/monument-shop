import { screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import * as ordersApi from '@/services/api/orders.api';
import { renderPage } from '@/test/utils';
import type { Order } from '@/types/models';
import { OrderForm } from './OrderForm';

const updateOrder = vi.spyOn(ordersApi, 'updateOrder');
const order: Order = {
  id: 'o1', number: 'GS-1234567', date: '2030-01-01T00:00:00Z', status: 'inProgress', items: [], payments: [], messages: [], stages: [], hasUnreadMessage: false, productName: 'Стела', quantity: 1,
  totalPrice: 1000, customerName: 'Олена', customerPhone: '0501112233',
};
const renderForm = (status: Order['status']) => renderPage(<OrderForm order={{ ...order, status }} onClose={() => undefined} />);

it('asks before a final status', async () => {
  updateOrder.mockResolvedValue(order);
  const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
  const user = await renderForm('inProgress');
  await user.selectOptions(screen.getByLabelText('Статус замовлення'), 'completed');
  await user.click(screen.getByRole('button', { name: 'Зберегти' }));
  expect(updateOrder).not.toHaveBeenCalled();

  await user.click(screen.getByRole('button', { name: 'Зберегти' }));
  expect(confirm).toHaveBeenCalledTimes(2);
  expect(updateOrder.mock.calls[0]).toMatchObject(['o1', { status: 'completed' }]);
});

it('takes the deadline as dd.mm.yyyy', async () => {
  updateOrder.mockResolvedValue(order);
  const user = await renderForm('inProgress');
  await user.type(screen.getByLabelText(/Дедлайн/), '05.12.2030');
  await user.click(screen.getByRole('button', { name: 'Зберегти' }));

  expect(updateOrder.mock.lastCall).toMatchObject(['o1', { completionDate: '2030-12-05T00:00:00Z' }]);
});

it('lets only the notes and the deadline of a closed order change', async () => {
  updateOrder.mockResolvedValue(order);
  const user = await renderForm('completed');
  expect(screen.getByLabelText<HTMLSelectElement>('Статус замовлення').disabled).toBe(true);
  await user.type(screen.getByLabelText('Нотатки для майстра'), 'Дзвонили');
  await user.click(screen.getByRole('button', { name: 'Зберегти' }));

  expect(updateOrder.mock.calls[0]).toMatchObject(['o1', { status: 'completed', notes: 'Дзвонили' }]);
});

it('saves the stage reached and starts from the last one passed', async () => {
  updateOrder.mockResolvedValue(order);
  const user = await renderPage(<OrderForm order={{ ...order, stages: [{ stage: 'sketchApproved', at: '2030-01-02T00:00:00Z' }] }} onClose={() => undefined} />);
  expect(screen.getByLabelText<HTMLSelectElement>('Етап виготовлення').value).toBe('sketchApproved');
  await user.selectOptions(screen.getByLabelText('Етап виготовлення'), 'engraved');
  await user.click(screen.getByRole('button', { name: 'Зберегти' }));

  expect(updateOrder.mock.lastCall).toMatchObject(['o1', { stage: 'engraved' }]);
});
