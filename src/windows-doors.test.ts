import { describe, expect, it } from 'vitest';
import {
  createJoineryProduct,
  createWindowsDoorsProject,
  windowsDoorsHasBillableWork,
  windowsDoorsSectionAdvanceBlock,
} from './windows-doors-project';

describe('windows and doors composition', () => {
  it('asks for a product before the later steps', () => {
    const project = createWindowsDoorsProject();
    expect(project.products).toEqual([]);
    expect(windowsDoorsSectionAdvanceBlock(project, 2, true)).toMatch(/издел/i);
  });

  it('keeps geometry and specification fields on a new window', () => {
    const item = createJoineryProduct('window', 'ru');
    const project = { ...createWindowsDoorsProject(), products: [item] };
    expect(windowsDoorsHasBillableWork(project)).toBe(true);
    expect(item.widthMm).toBe(1200);
    expect(item.sealingLengthMOverride).toBe(0);
    expect(item.profileSystem).toBe('');
    expect(item.installationType).toBe('standard');
  });
});
