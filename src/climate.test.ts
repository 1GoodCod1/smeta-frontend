import { describe, expect, it } from 'vitest';
import { climateHasBillableWork, climateSectionAdvanceBlock, createClimateProject, createClimateSystem } from './climate';

describe('climate composition', () => {
  it('asks for a system before the handover step can be left empty', () => {
    const project = createClimateProject();
    expect(project.systems).toEqual([]);
    expect(climateSectionAdvanceBlock(project, 2, true)).toMatch(/систем/i);
  });

  it('keeps refrigerant and route fields on a new system', () => {
    const system = createClimateSystem('split', 'ru');
    const project = { ...createClimateProject(), systems: [system] };
    expect(climateHasBillableWork(project)).toBe(true);
    expect(system.refrigerant).toBe('unknown');
    expect(system.routes[0]?.note).toBe('');
    expect(system.installationIncluded).toBe(true);
  });
});
