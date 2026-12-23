/** From yyyy-mm-dd to dd.mm.yyyy. */
export const formatDay = (day: string) => day.split('-').reverse().join('.');

/** From dd.mm.yyyy to yyyy-mm-dd. Undefined when there is no such day. */
export const parseDay = (text: string) => {
  const [, day, month, year] = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(text) ?? [];
  if (!year) return undefined;

  const iso = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  const date = new Date(`${iso}T00:00:00Z`);
  // The 31st of February becomes a day in March.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso) ? iso : undefined;
};
