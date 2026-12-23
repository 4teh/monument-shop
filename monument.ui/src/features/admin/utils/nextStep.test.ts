import { expect, it } from 'vitest';
import type { Order } from '@/types/models';
import { getNextStep } from './nextStep';

it.each<[Partial<Order>, string | undefined]>([
  [{ status: 'pending' }, 'Зателефонуйте клієнту'],
  [{ status: 'pending', paymentStatus: 'failed' }, 'Чекаємо на оплату'],
  [{ status: 'pending', paymentStatus: 'paid' }, 'Оплачено, беріть у роботу'],
  [{ status: 'inProgress' }, 'Вкажіть дедлайн'],
  [{ status: 'inProgress', completionDate: '2030-01-01T00:00:00Z' }, undefined],
  [{ status: 'completed', paymentStatus: 'paid' }, undefined],
  [{ status: 'cancelled' }, undefined],
])('%o: %s', (order, step) => expect(getNextStep(order as Order)).toBe(step));
