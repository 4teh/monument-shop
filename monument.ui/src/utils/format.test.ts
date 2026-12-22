import { expect, it } from 'vitest';
import { phoneHref, splitLines } from './format';

it('makes a dialable phone link', () => {
  expect(phoneHref('+380 (50) 111-22-33')).toBe('tel:+380501112233');
});

it('splits text into non-empty trimmed lines', () => {
  expect(splitLines(' перший\r\n\n  другий \n')).toEqual(['перший', 'другий']);
});
