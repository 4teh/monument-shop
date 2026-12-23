import { screen, waitFor } from '@testing-library/react';
import { Link } from 'react-router-dom';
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
  vi.spyOn(ordersApi, 'getOrderStatistics').mockResolvedValue({ totalOrders: 0, pendingOrders: 0, inProgressOrders: 0, completedOrders: 0, cancelledOrders: 0, totalRevenue: 0, paidOnline: 64500, unreadOrders: 0, lastDays: [{ date: '2026-12-22', count: 0, total: 0 }, { date: '2026-12-23', count: 2, total: 31000 }] });
  vi.spyOn(ordersApi, 'getOrders').mockResolvedValue({ items: [], page: 1, totalItems: 0, totalPages: 0 });
  vi.spyOn(messagesApi, 'getMessageStatistics').mockResolvedValue({ totalMessages: 0, unreadMessages: 0 } as MessageStatistics);
  vi.spyOn(categoriesApi, 'getCategories').mockResolvedValue([]);
});

it('opens the tab from the link', async () => {
  signInAs('admin');
  await renderPage(<Admin />, [], '?tab=categories');

  expect(screen.getByRole('heading', { name: 'Категорії' })).toBeTruthy();
});

it('shows money paid online and the orders of each day', async () => {
  signInAs('admin');
  await renderPage(<Admin />);

  expect(screen.getByText('Оплачено онлайн').nextSibling?.textContent).toMatch(/^64\s500 ₴$/);
  expect(screen.getByText(/^23\.12\.2026: 31\s000 ₴, замовлень: 2$/)).toBeTruthy();
});

it('keeps the chosen tab in the link', async () => {
  signInAs('admin');
  const user = await renderPage(<Admin />);
  await user.click(screen.getByRole('button', { name: /Категорії/ }));

  expect(window.location.search).toBe('?tab=categories');
});

it('asks before the back button drops an unsaved form', async () => {
  signInAs('admin');
  const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
  const user = await renderPage(<><Link to="?tab=categories">Відкрити категорії</Link><Admin /></>);
  await user.click(screen.getByRole('link', { name: 'Відкрити категорії' }));
  await user.click(screen.getByRole('button', { name: /Додати категорію/ }));
  await user.type(screen.getByLabelText(/Назва/), 'Вази');

  window.history.back();
  await waitFor(() => expect(confirm).toHaveBeenCalledOnce());
  await waitFor(() => expect(window.location.search).toBe('?tab=categories'));
  expect(screen.getByLabelText<HTMLInputElement>(/Назва/).value).toBe('Вази');

  window.history.back();
  await waitFor(() => expect(window.location.search).toBe(''));
  expect(screen.queryByLabelText(/Назва/)).toBeNull();
});

it('does not open a tab for administrators to a manager', async () => {
  signInAs('manager');
  await renderPage(<Admin />, [], '?tab=categories');

  expect(screen.queryByRole('heading', { name: 'Категорії' })).toBeNull();
  expect(screen.queryByRole('button', { name: /Категорії/ })).toBeNull();
});
