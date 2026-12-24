export const formatPrice = (value: number) => `${value.toLocaleString('uk-UA')} ₴`;

export const formatDate = (iso: string) => new Date(iso).toLocaleDateString('uk-UA');

/** A day without time is stored as midnight UTC, and must not move to the day before in a western time zone. */
export const formatDay = (iso: string) => new Date(iso).toLocaleDateString('uk-UA', { timeZone: 'UTC' });

/** A Ukrainian number as +380 50 111 22 33, read the same way as the API reads it. Any other number stays as written. */
export const formatPhone = (phone: string) => {
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 9) digits = `380${digits}`;
  else if (digits.length === 10 && digits.startsWith('0')) digits = `38${digits}`;
  else if (digits.length === 11 && digits.startsWith('80')) digits = `3${digits}`;
  if (digits.length !== 12 || !digits.startsWith('380')) return phone;
  return `+380 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 10)} ${digits.slice(10)}`;
};

export const phoneHref = (phone: string) => `tel:${phone.replace(/[^0-9+]/g, '')}`;

export const splitLines = (text: string) => text.split('\n').map(line => line.trim()).filter(Boolean);

export const formatDateTime = (iso: string) => new Date(iso).toLocaleString('uk-UA', { dateStyle: 'short', timeStyle: 'short' });
