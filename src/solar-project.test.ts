import { describe, expect, it } from 'vitest';
import {
  applySolarPreset,
  createSolarProject,
  solarHasBillableWork,
  solarSectionAdvanceBlock,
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
    expect(solarHasBillableWork(project)).toBe(true);
  });
});
