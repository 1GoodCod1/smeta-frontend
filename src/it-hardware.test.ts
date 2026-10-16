import { describe, expect, it } from 'vitest';
import { createItDevice, createItEquipment, createItProject, createItService, itHasBillableWork, itSectionAdvanceBlock } from './it-hardware';

describe('it hardware composition', () => {
  it('lets an empty project open devices and blocks an empty handover', () => {
    const project = createItProject();
    expect(itSectionAdvanceBlock(project, 2, true)).toBeUndefined();
    expect(itSectionAdvanceBlock(project, 4, true)).toMatch(/поставк|услуг/i);
    expect(itHasBillableWork(project)).toBe(false);
  });

  it('counts provider equipment and a general service as work', () => {
    const project = createItProject();
    const device = createItDevice('laptop', 'ru');
    device.equipment = [createItEquipment('whole_device', project)];
    expect(device.licenseStatus).toBe('not_applicable');
    expect(device.equipment[0]?.pricingMode).toBe('markup');
    expect(itHasBillableWork({ ...project, devices: [device] })).toBe(true);
    const service = createItService('onsite');
    expect(service.unit).toBe('ore');
    expect(itHasBillableWork({ ...project, generalServices: [service] })).toBe(true);
  });
});
