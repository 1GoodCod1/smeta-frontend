import type { Locale } from './types';

export function formatMinor(value: number, currency: string, locale: Locale): string {
  return `${new Intl.NumberFormat(locale === 'ru' ? 'ru-RU' : 'ro-MD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value / 100)} ${currency}`;
}
