import { screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import * as categoriesApi from '@/services/api/categories.api';
import * as messagesApi from '@/services/api/messages.api';
import * as ordersApi from '@/services/api/orders.api';
import * as usersApi from '@/services/api/users.api';
import { renderPage } from '@/test/utils';
import type { MessageStatistics, User, UserRole } from '@/types/models';
import { Admin } from './Admin';

const signInAs = (role: UserRole) => vi.spyOn(usersApi, 'getCurrentUser').mockResolvedValue({ role } as User);

beforeEach(() => {
  vi.spyOn(ordersApi, 'getOrderStatistics').mockResolvedValue({ totalOrders: 0, pendingOrders: 0, inProgressOrders: 0, completedOrders: 0, cancelledOrders: 0, totalRevenue: 0 });
  vi.spyOn(ordersApi, 'getOrders').mockResolvedValue({ items: [], page: 1, totalItems: 0, totalPages: 0 });
  vi.spyOn(messagesApi, 'getMessageStatistics').mockResolvedValue({ totalMessages: 0, unreadMessages: 0 } as MessageStatistics);
  vi.spyOn(categoriesApi, 'getCategories').mockResolvedValue([]);
});

it('opens the tab from the link', async () => {
  signInAs('admin');
  await renderPage(<Admin />, [], '?tab=categories');

  expect(screen.getByRole('heading', { name: "Категорії пам'ятників" })).toBeTruthy();
});

it('keeps the chosen tab in the link', async () => {
  signInAs('admin');
  const user = await renderPage(<Admin />);
  await user.click(screen.getByRole('button', { name: /Категорії/ }));

  expect(window.location.search).toBe('?tab=categories');
});

it('does not open a tab for administrators to a manager', async () => {
  signInAs('manager');
  await renderPage(<Admin />, [], '?tab=categories');

  expect(screen.queryByRole('heading', { name: "Категорії пам'ятників" })).toBeNull();
  expect(screen.queryByRole('button', { name: /Категорії/ })).toBeNull();
});
