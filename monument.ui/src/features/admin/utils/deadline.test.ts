import { expect, it } from 'vitest';
import { daysUntil } from './deadline';

it.each([
  ['2026-03-10T00:00:00Z', 0],
  ['2026-03-11T00:00:00Z', 1],
  ['2026-03-09T00:00:00Z', -1],
  ['2026-04-09T00:00:00Z', 30],
])('counts calendar days to %s at any time of the day', (deadline, expected) => {
  expect(daysUntil(deadline, new Date(2026, 2, 10, 0, 1))).toBe(expected);
  expect(daysUntil(deadline, new Date(2026, 2, 10, 23, 59))).toBe(expected);
});
