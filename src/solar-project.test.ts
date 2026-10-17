import { describe, expect, it } from 'vitest';
import {
  applySolarPreset,
  clearSolarBillableComposition,
  createSolarProject,
  solarBarTotals,
  solarCompleteness,
  solarHasBillableWork,
  solarSectionAdvanceBlock,
  solarTotals,
  solarZoneMountingTotals,
} from './solar-project';

describe('solar composition', () => {
  it('blocks handover step without billable work', () => {
    const project = createSolarProject();
    expect(solarSectionAdvanceBlock(project, 3, true)).toBeUndefined();
    expect(solarSectionAdvanceBlock(project, 4, true)).toMatch(/состав/i);
  });

  it('preset adds billable panels and equipment', () => {
    const project = applySolarPreset(createSolarProject(), 'grid_prosumer', 'ru');
    expect(project.zones.length).toBeGreaterThan(0);
    expect(project.panels.some((item) => item.count > 0)).toBe(true);
    expect(project.strings.length).toBeGreaterThan(0);
    expect(project.zones[0]?.railLengthM).toBeGreaterThan(0);
    expect(solarHasBillableWork(project)).toBe(true);
  });

  it('replace mode clears previous billable lines', () => {
    let project = applySolarPreset(createSolarProject(), 'grid_prosumer', 'ru');
    project = applySolarPreset(project, 'micro_roof', 'ru', 'replace');
    expect(project.panels.reduce((sum, item) => sum + item.count, 0)).toBe(8);
    expect(project.inverters.some((item) => item.kind === 'microinverter')).toBe(true);
  });

  it('clearSolarBillableComposition keeps zones and milestones', () => {
    const base = applySolarPreset(createSolarProject(), 'hybrid_storage', 'ru');
    base.milestones = [{ id: 'm1', name: 'Avans', paymentPct: 100, durationDays: 0, acceptance: '' }];
    const cleared = clearSolarBillableComposition(base);
    expect(cleared.panels).toHaveLength(0);
    expect(cleared.zones.length).toBeGreaterThan(0);
    expect(cleared.milestones).toHaveLength(1);
    const batteryPreset = applySolarPreset(createSolarProject(), 'hybrid_storage', 'ru');
    expect(batteryPreset.batteries[0]?.bmsIncluded).toBe(true);
    expect(batteryPreset.batteries[0]?.compatibleWithInverter).toBe(true);
  });

  it('zone mounting totals feed composition', () => {
    const project = createSolarProject();
    const zone = project.zones[0] ?? applySolarPreset(project, 'grid_prosumer', 'ru').zones[0];
    if (!zone) throw new Error('missing zone');
    zone.railLengthM = 10;
    zone.railMaterialUnitPriceMdl = 50;
    zone.railLaborUnitPriceMdl = 20;
    const withZone = { ...project, zones: [zone] };
    expect(solarZoneMountingTotals(withZone).total).toBe(700);
    expect(solarTotals(withZone).total).toBe(700);
  });

  it('totals split supply and installation', () => {
    const project = applySolarPreset(createSolarProject(), 'grid_prosumer', 'ru');
    const panel = project.panels.find((item) => item.count > 0);
    expect(panel).toBeDefined();
    if (!panel) return;
    panel.supplyUnitPriceMdl = 1000;
    panel.installationUnitPriceMdl = 200;
    const totals = solarTotals(project);
    expect(totals.material).toBeGreaterThanOrEqual(panel.count * 1000);
    expect(totals.labor).toBeGreaterThanOrEqual(panel.count * 200);
    const completeness = solarCompleteness(project);
    expect(completeness.withQuantity).toBeGreaterThan(0);
    expect(completeness.withPrice).toBeGreaterThan(0);
    expect(solarBarTotals(project).source).toBe('composition');
  });
});
