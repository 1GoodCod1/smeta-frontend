import { describe, expect, it } from 'vitest';
import {
  applyPavingPreset,
  collectPavingIssues,
  createPavingProject,
  createPavingZone,
  pavingHasBillableWork,
  pavingSectionAdvanceBlock,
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
  });

  it('blocks advance to review without volumes', () => {
    const project = createPavingProject();
    project.zones = [createPavingZone('ru')];
    expect(pavingSectionAdvanceBlock(project, 4, true)).toBeTruthy();
    expect(collectPavingIssues(project, true).some((issue) => issue.step === 4)).toBe(true);
  });
});
