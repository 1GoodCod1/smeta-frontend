import { describe, expect, it } from 'vitest';
import { createWebPage, createWebProject, webHasBillableWork, webSectionAdvanceBlock } from './web-project';

describe('web project composition', () => {
  it('lets an empty project open the volume step and blocks an empty handover', () => {
    const project = createWebProject();
    expect(webSectionAdvanceBlock(project, 2, true)).toBeUndefined();
    expect(webSectionAdvanceBlock(project, 4, true)).toMatch(/объём/i);
  });

  it('keeps role hours on a new screen and counts them as work', () => {
    const page = createWebPage('landing', 'ru');
    page.effort.frontend = 8;
    const project = { ...createWebProject(), pages: [page] };
    expect(page.publicAccess).toBe(true);
    expect(page.pricingMode).toBe('hours');
    expect(webHasBillableWork(project)).toBe(true);
  });
});
