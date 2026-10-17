import { describe, expect, it } from 'vitest';
import { collectRoofIssues, createRoofItem, createRoofProject, createRoofZone, getRoofProject, roofHasBillableWork, roofItemQuantity, roofPackage, roofSectionAdvanceBlock, roofSystemFromZones } from './roof-project';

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

  it('converts an area basis to linear or piece units and reserves piece materials', () => {
    const zone = createRoofZone('ru', 'pitched');
    zone.measuredAreaM2 = 100;
    const battens = createRoofItem(zone.id, 'deck', 'material', 'Обрешётка', 'roof_area');
    battens.unit = 'm';
    battens.quantityFactor = 3;
    expect(roofItemQuantity(battens, [zone])).toBe(300);
    battens.unit = 'pcs';
    battens.quantityFactor = 8;
    battens.reservePct = 10;
    expect(roofItemQuantity(battens, [zone])).toBe(880);
  });

  it('does not require roof area for manual and linear-only positions', () => {
    const project = createRoofProject('ru');
    const manual = createRoofItem(project.zones[0].id, 'logistics', 'equipment');
    manual.quantity = 1;
    project.items = [manual];
    expect(collectRoofIssues(project, true).some((issue) => issue.text.includes('площад'))).toBe(false);
  });

  it('migrates legacy automatic items and derives the roof system from zones', () => {
    const project = createRoofProject('ru');
    project.zones.push(createRoofZone('ru', 'flat'));
    const current = createRoofItem(project.zones[0].id, 'covering', 'labor', 'Монтаж', 'roof_area');
    const { quantityFactor: _removedFactor, ...legacy } = { ...current, unit: 'm' as const };
    const migrated = getRoofProject({ ...project, mode: 'lite', roofSystem: 'pitched', items: [legacy] }, 'ru');
    expect(migrated.mode).toBe('pro');
    expect(migrated.roofSystem).toBe('mixed');
    expect(migrated.items[0]).toMatchObject({ unit: 'm2', quantityFactor: 1 });
    expect(roofSystemFromZones(migrated.zones)).toBe('mixed');
  });
});
