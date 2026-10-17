import { describe, expect, it } from 'vitest';
import { applySolarPreset, createSolarOptimizer, createSolarProject, solarBarTotals } from './solar-project';
import { applySolarEstimatorPrices, buildSolarEstimatorEntries } from './solar-pricing';
import type { EstimateResult } from './types';

describe('solar pricing entries', () => {
  it('includes optimizer supply and install lines', () => {
    let project = applySolarPreset(createSolarProject(), 'grid_prosumer', 'ru');
    project = {
      ...project,
      architecture: 'string_optimizers',
      optimizers: [{ ...createSolarOptimizer(project.panels[0]?.id ?? '', project.zones[0]?.id ?? '', 'ru'), count: 12, supplyUnitPriceMdl: 100, installationUnitPriceMdl: 50 }],
    };
    const { entries, values } = buildSolarEstimatorEntries(project, 'ru');
    const optimizerMaterial = entries.find((entry) => entry.key.includes('optimizer') && entry.kind === 'material');
    expect(optimizerMaterial).toBeDefined();
    expect(entries.some((entry) => entry.key.includes('optimizer') && entry.kind === 'labor')).toBe(true);
    expect(optimizerMaterial && values[optimizerMaterial.key]).toBe(100);
  });

  it('applySolarEstimatorPrices writes optimizer prices', () => {
    const project = applySolarPreset(createSolarProject(), 'grid_prosumer', 'ru');
    const optimizer = createSolarOptimizer(project.panels[0]?.id ?? '', project.zones[0]?.id ?? '', 'ru');
    const withOpt = { ...project, optimizers: [{ ...optimizer, count: 1 }] };
    const keySupply = `optimizer:${optimizer.id}:supply`;
    const next = applySolarEstimatorPrices(withOpt, { [keySupply]: 250 });
    expect(next.optimizers[0]?.supplyUnitPriceMdl).toBe(250);
  });

  it('solarBarTotals ignores zero-money API result', () => {
    const project = applySolarPreset(createSolarProject(), 'grid_prosumer', 'ru');
    const result = {
      totals: { laborTotal: 0, materialTotal: 0, grandTotal: 0, grandTotalWithVat: 0, vatAmount: 0 },
    } as EstimateResult;
    expect(solarBarTotals(project, result).source).toBe('composition');
  });
});
