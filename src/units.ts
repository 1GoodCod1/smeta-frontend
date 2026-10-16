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
  luna: 'мес.',
  an: 'год',
  cursa: 'рейс',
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
  luna: 'lună',
  an: 'an',
  cursa: 'cursă',
};

const UNIT_ALIASES: Record<string, string> = {
  'm²': 'm2',
  'м²': 'm2',
  'м2': 'm2',
  'm³': 'm3',
  'м³': 'm3',
  'м3': 'm3',
  'м': 'm',
  'шт': 'buc',
  'шт.': 'buc',
};

/** Canonical measure key. Display text and price captions go through this, never through a category slug. */
export function canonicalUnit(unit: string): string {
  return UNIT_ALIASES[unit] ?? unit;
}

export function displayUnit(unit: string, locale: Locale): string {
  const key = canonicalUnit(unit);
  return (locale === 'ru' ? RU_UNITS : RO_UNITS)[key] ?? unit;
}

function kindCaption(kind: 'labor' | 'material' | string | undefined, locale: Locale): string {
  if (kind === 'material') return locale === 'ru' ? 'материалы' : 'materiale';
  return locale === 'ru' ? 'работы' : 'manoperă';
}

/** Caption under a price row: the line's own unit, plus labor/material when the unit is an area. */
export function estimatorPriceUnitCaption(
  unit: string,
  kind: 'labor' | 'material' | string | undefined,
  locale: Locale,
): string {
  const base = displayUnit(unit, locale);
  if (canonicalUnit(unit) !== 'm2' || (kind !== 'material' && kind !== 'labor')) return base;
  return `${base} · ${kindCaption(kind, locale)}`;
}

/** Suffix inside the price field: MDL / displayed unit. */
export function estimatorPriceUnitSuffix(unit: string, locale: Locale): string {
  return `MDL/${displayUnit(unit, locale)}`;
}

/** Hero stat on the prices step. One shared unit is named; a mix is just "positions". */
export function estimatorPricesStatLabel(units: readonly string[], locale: Locale): string {
  const unique = [...new Set(units.map(canonicalUnit).filter((unit) => unit.length > 0))];
  if (unique.length === 1) {
    const shown = displayUnit(unique[0] ?? '', locale);
    return locale === 'ru' ? `Цены за ${shown}` : `Preț pe ${shown}`;
  }
  return locale === 'ru' ? 'Позиции' : 'Poziții';
}
