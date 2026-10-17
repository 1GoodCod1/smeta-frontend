import { describe, expect, it } from 'vitest';
import {
  applyPavingPreset,
  collectPavingIssues,
  createPavingProject,
  createPavingZone,
  pavingHasBillableWork,
  pavingSectionAdvanceBlock,
  repeatedPavingQuantities,
  zoneHasConflictingBaseLayers,
} from './paving-project';

describe('paving-project composition helpers', () => {
  it('detects billable work from zone quantities', () => {
    const project = createPavingProject();
    const zone = createPavingZone('ru');
    zone.quantities.pavementAreaM2 = 12;
    project.zones = [zone];
    expect(pavingHasBillableWork(project)).toBe(true);
  });

  it('applies preset by merging enabled modules', () => {
    const zone = createPavingZone('ru');
    const next = applyPavingPreset(zone, 'pedestrian_allee');
    expect(next.enabledModules).toContain('paving');
    expect(next.enabledModules).toContain('gravel');
    expect(next.lastPresetKey).toBe('pedestrian_allee');
    expect(next.mergedPresetKeys).toEqual(['pedestrian_allee']);
  });

  it('keeps highlight for each merged preset on the same zone', () => {
    let zone = createPavingZone('ru');
    zone = applyPavingPreset(zone, 'pedestrian_allee', 'merge');
    zone = applyPavingPreset(zone, 'with_drainage', 'merge');
    expect(zone.mergedPresetKeys).toEqual(['pedestrian_allee', 'with_drainage']);
    expect(zone.lastPresetKey).toBe('with_drainage');
  });

  it('replaces modules when preset mode is replace', () => {
    const zone = createPavingZone('ru');
    zone.enabledModules = ['removal', 'paving'];
    const next = applyPavingPreset(zone, 'partial_repair', 'replace');
    expect(next.enabledModules).not.toContain('removal');
    expect(next.enabledModules).toContain('sand');
  });

  it('detects conflicting base layers and repeated zone quantities', () => {
    const zone = createPavingZone('ru');
    zone.enabledModules = ['concrete_base', 'gravel', 'paving'];
    expect(zoneHasConflictingBaseLayers(zone)).toBe(true);
    const project = createPavingProject();
    const a = createPavingZone('ru');
    const b = createPavingZone('ru');
    a.quantities.pavementAreaM2 = 50;
    b.quantities.pavementAreaM2 = 50;
    a.enabledModules = ['paving'];
    b.enabledModules = ['paving'];
    project.zones = [a, b];
    expect(repeatedPavingQuantities(project)).toContain('pavementAreaM2');
  });

  it('blocks advance to review without volumes', () => {
    const project = createPavingProject();
    project.zones = [createPavingZone('ru')];
    expect(pavingSectionAdvanceBlock(project, 4, true)).toBeTruthy();
    expect(collectPavingIssues(project, true).some((issue) => issue.step === 4)).toBe(true);
  });
});
