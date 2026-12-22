import { AxiosError, type AxiosResponse } from 'axios';
import { expect, it } from 'vitest';
import { getApiErrorMessage, getFieldErrors } from './apiError';

const apiError = (data: unknown) => new AxiosError('', '', undefined, undefined, { status: 400, data } as AxiosResponse);

it('shows the message written by the API', () => {
  expect(getApiErrorMessage(apiError({ detail: 'Вкажіть адресу доставки' }), 'Помилка')).toBe('Вкажіть адресу доставки');
  expect(getApiErrorMessage(apiError({}), 'Помилка')).toBe('Помилка');
});

it('tells a silent server from a rejected request', () => {
  expect(getApiErrorMessage(new AxiosError('timeout'), 'Помилка')).toContain('Сервер не відповідає');
});

it('takes the first validation message of each field', () => {
  expect(getFieldErrors(apiError({ errors: { name: ['Заповніть це поле', 'Ще щось'] } }))).toEqual({ name: 'Заповніть це поле' });
  expect(getFieldErrors(new Error())).toEqual({});
});
