import type { Locale } from './types';

const RU_UNITS: Record<string, string> = {
  buc: 'шт.',
  m: 'м',
  km: 'км',
  m2: 'м²',
  m3: 'м³',
  kg: 'кг',
  t: 'т',
  l: 'л',
  ore: 'ч',
  zi: 'дн.',
  set: 'компл.',
  lot: 'лот',
  punct: 'точка',
  grade: '°',
};

const RO_UNITS: Record<string, string> = {
  buc: 'buc.',
  km: 'km',
  m2: 'm²',
  m3: 'm³',
  kg: 'kg',
  t: 't',
  l: 'l',
  ore: 'ore',
  zi: 'zi',
  set: 'set',
  lot: 'lot',
  punct: 'punct',
  grade: '°',
};

export function displayUnit(unit: string, locale: Locale): string {
  return (locale === 'ru' ? RU_UNITS : RO_UNITS)[unit] ?? unit;
}
