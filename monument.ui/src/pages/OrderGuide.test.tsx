import { screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import * as settingsApi from '@/services/api/settings.api';
import { renderPage } from '@/test/utils';
import type { SiteSettings } from '@/types/models';
import { OrderGuide } from './OrderGuide';

it('shows the steps in order and the questions, and hides an empty part', async () => {
  vi.spyOn(settingsApi, 'getSettings').mockResolvedValue({
    orderSteps: [{ title: 'Вибір', description: '' }, { title: 'Монтаж', description: '' }],
    questions: [],
  } as unknown as SiteSettings);
  await renderPage(<OrderGuide />);

  expect(screen.getAllByRole('listitem').map(step => step.textContent)).toEqual(['1Вибір', '2Монтаж']);
  expect(screen.queryByRole('heading', { name: 'Часті питання' })).toBeNull();
});

it('turns the name of a page in an answer into a link', async () => {
  vi.spyOn(settingsApi, 'getSettings').mockResolvedValue({
    orderSteps: [],
    questions: [{ question: 'Де моє замовлення?', answer: 'Відкрийте «Статус замовлення» або «Щось інше».' }],
  } as unknown as SiteSettings);
  await renderPage(<OrderGuide />);

  expect(screen.getByRole('link', { name: 'Статус замовлення', hidden: true }).getAttribute('href')).toBe('/track');
  expect(screen.getByText(/або «Щось інше»\.$/)).toBeTruthy();
});
