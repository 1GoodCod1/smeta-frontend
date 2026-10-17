import { describe, expect, it } from 'vitest';
import {
  createItDevice, createItEquipment, createItProject, createItService, createItServiceWithGuide, hasLegacyItHardwareDiagnostic,
  itBarTotals, itCompositionEstimateMismatch, itHasBillableWork, itSectionAdvanceBlock, IT_SERVICE_GUIDE_MDL,
  migrateLegacyItHardwareProject, patchItDeviceIdentity, resolveItProject, stripItHardwareLegacyDiagnostic,
} from './it-hardware';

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

  it('migrates legacy module quantities into a structured device and clears stale keys', () => {
    const diagnostic = { enabledWorkModules: ['core_components'], cpuCount: 2, ramModuleCount: 4, osInstallCount: 1, softwareLicensesCost: 900 };
    expect(hasLegacyItHardwareDiagnostic(diagnostic)).toBe(true);
    const migrated = migrateLegacyItHardwareProject(diagnostic, 'ru');
    expect(migrated.devices[0]?.equipment.some((item) => item.type === 'cpu' && item.quantity === 2)).toBe(true);
    expect(migrated.devices[0]?.services.some((service) => service.type === 'os_install')).toBe(true);
    expect(migrated.devices[0]?.equipment.some((item) => item.type === 'license')).toBe(true);
    const stripped = stripItHardwareLegacyDiagnostic(diagnostic);
    expect(stripped.cpuCount).toBeUndefined();
    expect(stripped.enabledWorkModules).toEqual([]);
    expect(resolveItProject({ ...stripped, itProject: migrated }, 'ru').devices.length).toBe(1);
  });

  it('applies guide prices and syncs device identity to the first equipment row', () => {
    const service = createItServiceWithGuide('assembly');
    expect(service.unitPriceMdl).toBe(IT_SERVICE_GUIDE_MDL.assembly);
    const project = createItProject();
    const device = createItDevice('desktop', 'ru');
    device.equipment = [createItEquipment('whole_device', project)];
    expect(patchItDeviceIdentity({ ...device, brand: 'ASUS', model: 'TUF' }, { brand: 'MSI' }).equipment[0]?.brand).toBe('MSI');
  });

  it('detects mismatch between composition preview and API subtotal', () => {
    const project = createItProject();
    const device = createItDevice('laptop', 'ru');
    device.services = [{ ...createItService('diagnostic'), unitPriceMdl: 300, quantity: 1 }];
    const partialResult = { totals: { materialTotal: 0, laborTotal: 500, grandTotal: 500, grandTotalWithVat: 600, marginAmount: 0, riskReserveAmount: 0, vatAmount: 100 } } as import('./types').EstimateResult;
    expect(itBarTotals({ ...project, devices: [device] }, partialResult).source).toBe('estimate');
    expect(itCompositionEstimateMismatch({ ...project, devices: [device] }, partialResult)).toBe(-200);
  });
});
