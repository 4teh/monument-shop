import { screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import * as messagesApi from '@/services/api/messages.api';
import { apiError, renderPage } from '@/test/utils';
import { CallbackModal } from './CallbackModal';

it('sends the name and the phone, and keeps them after an error', async () => {
  const sendMessage = vi.spyOn(messagesApi, 'sendMessage').mockRejectedValueOnce(apiError({ detail: 'Забагато запитів' })).mockResolvedValueOnce();
  const user = await renderPage(<CallbackModal onClose={() => undefined} />);
  await user.type(screen.getByLabelText("Ваше ім'я"), 'Олена');
  await user.type(screen.getByLabelText('Номер телефону'), '+380 50 111 22 33');
  await user.click(screen.getByRole('button', { name: 'Надіслати' }));
  expect((await screen.findByRole('alert')).textContent).toBe('Забагато запитів');

  await user.click(screen.getByRole('button', { name: 'Надіслати' }));
  expect((await screen.findByRole('status')).textContent).toMatch(/зателефонує/);
  expect(sendMessage.mock.lastCall![0]).toMatchObject({ name: 'Олена', phone: '+380 50 111 22 33' });
});
