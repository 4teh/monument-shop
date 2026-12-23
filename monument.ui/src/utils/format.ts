export const formatPrice = (value: number) => `${value.toLocaleString('uk-UA')} ₴`;

export const formatDate = (iso: string) => new Date(iso).toLocaleDateString('uk-UA');

export const phoneHref = (phone: string) => `tel:${phone.replace(/[^0-9+]/g, '')}`;

export const splitLines = (text: string) => text.split('\n').map(line => line.trim()).filter(Boolean);

export const formatDateTime = (iso: string) => new Date(iso).toLocaleString('uk-UA', { dateStyle: 'short', timeStyle: 'short' });
