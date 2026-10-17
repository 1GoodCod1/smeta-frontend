import { describe, expect, it } from 'vitest';
import { applyConstructionPackage, constructionBarTotals, constructionGeometryQuantity, constructionHasBillableWork, constructionSourcePriceMdl, constructionTotals, createConstructionItem, createConstructionPhase, createConstructionProject, distributeConstructionMilestoneDurations, duplicateConstructionPhaseTypes, getConstructionProject, hasLegacyConstructiiDiagnostic, mergeDuplicateConstructionPhases, migrateLegacyConstructionProject, packagePhases, constructionSectionAdvanceBlock, syncConstructionTotalDurationFromPhases } from './construction-project';
import type { EstimateResult } from './types';

describe('construction composition', () => {
  it('allows empty examples step and blocks handover without billable work', () => {
    const project = createConstructionProject();
    expect(constructionSectionAdvanceBlock(project, 2, true)).toBeUndefined();
    expect(constructionSectionAdvanceBlock(project, 4, true)).toMatch(/объём/i);
  });

  it('loads house package with starter items and counts billable quantity', () => {
    const project = { ...createConstructionProject(), phases: packagePhases('house', 'ru') };
    expect(project.phases.length).toBeGreaterThan(5);
    expect(project.phases.some((phase) => phase.items.length > 0)).toBe(true);
    const phase = createConstructionPhase('foundations', 'ru');
    const item = createConstructionItem('labor');
    item.quantity = 10;
    expect(constructionHasBillableWork({ ...project, phases: [phase, { ...phase, items: [item] }] })).toBe(true);
  });

  it('upgrades legacy projects to the single construction workflow', () => {
    const parsed = getConstructionProject({ ...createConstructionProject(), mode: 'lite' }, 'ru');
    expect(parsed).not.toHaveProperty('mode');
  });

  it('fills an existing empty phase when a package is applied without duplicating it', () => {
    const foundation = createConstructionPhase('foundations', 'ru');
    const phases = applyConstructionPackage({ ...createConstructionProject(), phases: [foundation] }, 'house', 'ru');
    expect(phases.filter((phase) => phase.type === 'foundations')).toHaveLength(1);
    expect(phases.find((phase) => phase.type === 'foundations')?.items.length).toBeGreaterThan(0);
  });

  it('calculates currency prices and construction geometry', () => {
    expect(constructionSourcePriceMdl({ sourceCurrency: 'EUR', sourceUnitPrice: 10, sourceExchangeRate: 19.5 })).toBe(195);
    expect(constructionGeometryQuantity('strip_foundation', 20, 0.4, 0.8)).toBe(6.4);
    expect(constructionGeometryQuantity('rebar', 10, 120, 0)).toBe(1200);
    expect(constructionGeometryQuantity('masonry', 20, 3, 20, 10)).toBe(10);
  });

  it('prefers estimate totals in the composition bar when result exists', () => {
    const project = createConstructionProject();
    const result = {
      totals: {
        laborTotal: 1000,
        materialTotal: 2000,
        subtotal: 3000,
        riskReserveAmount: 0,
        marginAmount: 0,
        grandTotal: 3000,
        vatAmount: 600,
        grandTotalWithVat: 3600,
        currency: 'MDL',
      },
    } as EstimateResult;
    const bar = constructionBarTotals(project, result);
    expect(bar.source).toBe('estimate');
    expect(bar.labor).toBe(1000);
    expect(bar.material).toBe(2000);
    expect(bar.total).toBe(3600);
  });

  it('splits totals by resource type and detects duplicate phase types', () => {
    const material = createConstructionItem('material');
    material.quantity = 2;
    material.unitPriceMdl = 100;
    const equipment = createConstructionItem('equipment');
    equipment.quantity = 3;
    equipment.unitPriceMdl = 50;
    const phaseA = createConstructionPhase('foundations', 'ru');
    phaseA.items = [material];
    const phaseB = { ...createConstructionPhase('foundations', 'ru'), id: 'phase-b', items: [equipment] };
    const totals = constructionTotals({ ...createConstructionProject(), phases: [phaseA, phaseB] });
    expect(totals.material).toBe(200);
    expect(totals.equipment).toBe(150);
    expect(totals.total).toBe(350);
    expect(duplicateConstructionPhaseTypes({ ...createConstructionProject(), phases: [phaseA, phaseB] })).toEqual(['foundations']);
  });

  it('merges duplicate phases and sums identical line names', () => {
    const itemA = createConstructionItem('material', 'Beton', 'm3');
    itemA.quantity = 5;
    const itemB = createConstructionItem('material', 'Beton', 'm3');
    itemB.quantity = 7;
    const phaseA = { ...createConstructionPhase('foundations', 'ru'), items: [itemA] };
    const phaseB = { ...createConstructionPhase('foundations', 'ru'), id: 'phase-b', name: 'Fundații copie', items: [itemB] };
    const { project, mergedTypes } = mergeDuplicateConstructionPhases(
      { ...createConstructionProject(), phases: [phaseA, phaseB] },
      'ru',
    );
    expect(mergedTypes).toEqual(['foundations']);
    expect(project.phases.filter((phase) => phase.type === 'foundations')).toHaveLength(1);
    expect(project.phases[0].items[0].quantity).toBe(12);
  });

  it('syncs duration and distributes milestone days', () => {
    const phase = createConstructionPhase('foundations', 'ru');
    phase.durationDays = 15;
    phase.items = [{ ...createConstructionItem('labor'), quantity: 1 }];
    const project = {
      ...createConstructionProject(),
      totalDurationDays: 100,
      phases: [phase],
      milestones: [
        { id: 'a', name: 'Avans', paymentPct: 50, durationDays: 0, acceptance: '' },
        { id: 'b', name: 'Final', paymentPct: 50, durationDays: 0, acceptance: '' },
      ],
    };
    expect(syncConstructionTotalDurationFromPhases(project)).toBe(15);
    const milestones = distributeConstructionMilestoneDurations(project);
    expect(milestones.reduce((sum, item) => sum + item.durationDays, 0)).toBe(100);
  });

  it('migrates legacy enabled modules into structured phases', () => {
    expect(hasLegacyConstructiiDiagnostic({ enabledWorkModules: ['foundations'], foundationConcreteM3: 12 })).toBe(true);
    const migrated = migrateLegacyConstructionProject(
      { enabledWorkModules: ['foundations'], foundationConcreteM3: 12 },
      'ro',
    );
    expect(migrated.phases.some((phase) => phase.type === 'foundations' && phase.items.some((item) => item.quantity === 12))).toBe(true);
  });
});
