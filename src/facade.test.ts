import { describe, expect, it } from 'vitest';
import {
  applyManualNetFromGeometry,
  createFacadeProject,
  createFacadeWork,
  createFacadeZone,
  facadeAggregateAreas,
  facadeCanReachSection,
  facadeHasBillableWorks,
  facadeModulesWithLumpSums,
  facadeSectionAdvanceBlock,
  facadeSectionReachBlock,
  suggestSlopesLengthM,
  syncFacadeProject,
  type FacadeProject,
} from './facade';

describe('facade section navigation', () => {
  it('blocks leaving section 2 without measurable area', () => {
    const project = createFacadeProject('ru');
    expect(facadeSectionAdvanceBlock(project, 2, true)).toMatch(/длину|lungimea/i);
    expect(facadeCanReachSection(project, 1, 3, true)).toBe(false);
  });

  it('blocks leaving section 3 without applied works', () => {
    const zone = { ...createFacadeZone('north', 'ru'), lengthM: 10, heightM: 3 };
    const synced = syncFacadeProject({ ...createFacadeProject('ru'), zones: [zone] });
    expect(facadeSectionAdvanceBlock(synced, 2, true)).toBeUndefined();
    expect(facadeSectionAdvanceBlock(synced, 3, true)).toMatch(/Применить|Aplică/);
    expect(facadeSectionReachBlock(synced, 2, 4, true)).toMatch(/Применить|Aplică/);
  });

  it('allows backward tab jumps', () => {
    const zone = {
      ...createFacadeZone('north', 'ru'),
      lengthM: 10,
      heightM: 3,
      works: [createFacadeWork('preparation', 30)],
    };
    const project = syncFacadeProject({ ...createFacadeProject('ru'), zones: [zone] });
    expect(facadeCanReachSection(project, 5, 2, true)).toBe(true);
  });
});

describe('facadeModulesWithLumpSums', () => {
  it('enables scaffolding module when transport lump sum is set', () => {
    const project = createFacadeProject('ru');
    const modules = facadeModulesWithLumpSums(project, { scaffoldingTransportCost: 500 });
    expect(modules).toContain('scaffolding');
  });
});

describe('facade geometry helpers', () => {
  it('aggregates net area across zones', () => {
    const project = syncFacadeProject({
      ...createFacadeProject('ru'),
      zones: [
        { ...createFacadeZone('north', 'ru'), lengthM: 6, heightM: 4, openingsAreaM2: 6 },
        { ...createFacadeZone('south', 'ru'), lengthM: 5, heightM: 3, openingsAreaM2: 0 },
      ],
    });
    expect(facadeAggregateAreas(project).net).toBe(33);
  });

  it('suggests slopes length from opening perimeter', () => {
    const zone = {
      ...createFacadeZone('north', 'ru'),
      openingsMode: 'detailed' as const,
      openings: [{ id: 'o1', kind: 'window' as const, widthM: 2, heightM: 3, quantity: 1 }],
    };
    expect(suggestSlopesLengthM(zone)).toBe(10);
  });

  it('derives manual net from gross minus openings', () => {
    const zone = {
      ...createFacadeZone('north', 'ru'),
      geometryMode: 'manual' as const,
      grossAreaM2: 24,
      openingsAreaM2: 6,
      netAreaM2: 0,
    };
    expect(applyManualNetFromGeometry(zone).netAreaM2).toBe(18);
  });
});

describe('facadeHasBillableWorks', () => {
  it('detects positive work quantities', () => {
    const zone = createFacadeZone('north', 'ru');
    zone.works = [createFacadeWork('painting', 12)];
    const project: FacadeProject = { ...createFacadeProject('ru'), zones: [zone] };
    expect(facadeHasBillableWorks(project)).toBe(true);
  });
});
