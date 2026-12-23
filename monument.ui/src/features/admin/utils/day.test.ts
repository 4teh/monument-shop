import { expect, it } from 'vitest';
import { formatDay, parseDay } from './day';

it('shows a day the Ukrainian way', () => {
  expect(formatDay('2026-12-05')).toBe('05.12.2026');
  expect(formatDay('')).toBe('');
});

it.each([
  ['05.12.2026', '2026-12-05'],
  ['5.1.2027', '2027-01-05'],
  ['29.02.2028', '2028-02-29'],
  ['31.02.2027', undefined],
  ['01.13.2027', undefined],
  ['12/05/2026', undefined],
  ['05.12', undefined],
])('reads %s', (text, day) => expect(parseDay(text)).toBe(day));
