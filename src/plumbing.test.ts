import { describe, expect, it } from 'vitest';
import { createFixture, createPlumbingProject, createRoute, plumbingHasBillableWork, plumbingSectionAdvanceBlock } from './plumbing';

describe('plumbing composition', () => {
  it('keeps an empty default room and blocks the handover step until there is work', () => {
    const project = createPlumbingProject('ru');
    expect(project.zones).toHaveLength(1);
    expect(project.zones[0]?.fixtures).toEqual([]);
    expect(plumbingSectionAdvanceBlock(project, 2, true)).toBeUndefined();
    expect(plumbingSectionAdvanceBlock(project, 4, true)).toMatch(/прибор/i);
  });

  it('treats an existing fixture as billable without dropping its fields', () => {
    const project = createPlumbingProject('ru');
    const zone = project.zones[0];
    if (!zone) throw new Error('missing zone');
    const fixture = createFixture('basin');
    fixture.includeMixer = true;
    zone.fixtures = [fixture];
    zone.routes = [createRoute('cold')];
    expect(plumbingHasBillableWork(project)).toBe(true);
    expect(zone.routes[0]?.material).toBe('ppr');
    expect(zone.routes[0]?.diameterMm).toBe(20);
  });
});
