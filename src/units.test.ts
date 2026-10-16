import { describe, expect, it } from 'vitest';
import { canonicalUnit, displayUnit, estimatorPriceUnitCaption, estimatorPricesStatLabel } from './units';
import { FACADE_WORK_CATALOG } from './facade';
import { FINISHING_WORK_CATALOG } from './finishing';

describe('price units', () => {
  it('normalizes cyrillic measure marks to canonical keys', () => {
    expect(canonicalUnit('м²')).toBe('m2');
    expect(canonicalUnit('м')).toBe('m');
    expect(canonicalUnit('m²')).toBe('m2');
    expect(displayUnit('m', 'ru')).toBe('м');
    expect(displayUnit('m2', 'ro')).toBe('m²');
  });

  it('captions a row from its own unit, not from the category slug', () => {
    expect(estimatorPriceUnitCaption('m²', 'labor', 'ru')).toBe('м² · работы');
    expect(estimatorPriceUnitCaption('m', 'material', 'ru')).toBe('м');
    expect(estimatorPriceUnitCaption('m³', 'material', 'ro')).toBe('m³');
  });

  it('names the prices stat only when every row shares a unit', () => {
    expect(estimatorPricesStatLabel(['m²', 'm2'], 'ru')).toBe('Цены за м²');
    expect(estimatorPricesStatLabel(['m²', 'm', 'buc'], 'ru')).toBe('Позиции');
    expect(estimatorPricesStatLabel(['m'], 'ro')).toBe('Preț pe m');
  });

  it('keeps linear facade and finishing works in metres', () => {
    expect(FACADE_WORK_CATALOG.slopes.unit).toBe('m');
    expect(FACADE_WORK_CATALOG.window_sills.unit).toBe('m');
    expect(FACADE_WORK_CATALOG.drip_edge.unit).toBe('m');
    expect(FACADE_WORK_CATALOG.insulation.unit).toBe('m2');
    expect(FINISHING_WORK_CATALOG.baseboards.unit).toBe('m');
    expect(FINISHING_WORK_CATALOG.slopes.unit).toBe('m');
    expect(FINISHING_WORK_CATALOG.joint_tape.unit).toBe('m');
    expect(FINISHING_WORK_CATALOG.frame_profile.unit).toBe('m');
    expect(FINISHING_WORK_CATALOG.tile.unit).toBe('m2');
  });
});
