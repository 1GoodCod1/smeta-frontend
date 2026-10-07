import type { Locale } from './types';

const RU_UNITS: Record<string, string> = {
  buc: 'шт.',
  ore: 'ч',
  grade: '°',
};

const RO_UNITS: Record<string, string> = {
  buc: 'buc.',
  grade: '°',
};

export function displayUnit(unit: string, locale: Locale): string {
  return (locale === 'ru' ? RU_UNITS : RO_UNITS)[unit] ?? unit;
}
