import { describe, expect, it } from 'vitest';
import { createRoofItem, createRoofProject, createRoofZone, roofHasBillableWork, roofPackage, roofSectionAdvanceBlock } from './roof-project';

describe('roof composition', () => {
  it('allows examples step without billable work and blocks handover', () => {
    const project = createRoofProject('ru');
    expect(roofSectionAdvanceBlock(project, 2, true)).toBeUndefined();
    expect(roofSectionAdvanceBlock(project, 4, true)).toMatch(/объём/i);
  });

  it('counts billable quantity from geometry-linked items', () => {
    const zone = createRoofZone('ru', 'pitched');
    zone.measuredAreaM2 = 120;
    const item = roofPackage('pitched_cold', zone.id, 'ru')[0];
    const project = { ...createRoofProject('ru'), zones: [zone], items: [item] };
    expect(project.items.length).toBeGreaterThan(0);
    expect(roofHasBillableWork(project)).toBe(true);
    const manual = createRoofItem(zone.id, 'covering', 'labor');
    expect(roofHasBillableWork({ ...project, zones: [zone], items: [manual] })).toBe(false);
    manual.quantity = 5;
    expect(roofHasBillableWork({ ...project, zones: [zone], items: [manual] })).toBe(true);
  });
});
