import { describe, expect, it } from 'vitest';
import { constructionHasBillableWork, createConstructionItem, createConstructionPhase, createConstructionProject, packagePhases, constructionSectionAdvanceBlock } from './construction-project';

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
});
