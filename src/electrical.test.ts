import { describe, expect, it } from 'vitest';
import {
  electricalCableLengthM,
  electricalDedicatedCount,
  electricalSectionAdvanceBlock,
  type ElectricalProject,
} from './electrical';

function project(patch: Partial<ElectricalProject>): ElectricalProject {
  return {
    version: 1,
    mode: 'simple',
    objectType: 'apartment',
    workType: 'replacement',
    scope: 'internal',
    locality: 'Chișinău',
    outsideCityKm: 0,
    supplyType: 'unknown',
    contractedPowerKw: 0,
    measuredCableLengthM: 0,
    measuredChasingLengthM: 0,
    demolitionLengthM: 0,
    coreDrillingCount: 0,
    panelCount: 0,
    panelModules: 0,
    stabilizerCount: 0,
    groundingCount: 0,
    includeTesting: true,
    includeDocumentation: false,
    rooms: [],
    circuits: [],
    ...patch,
  };
}

describe('electrical quantities', () => {
  it('uses the measured cable until a line has a length', () => {
    const measured = project({ measuredCableLengthM: 40, circuits: [] });
    expect(electricalCableLengthM(measured)).toBe(40);
    const lined = project({
      measuredCableLengthM: 40,
      circuits: [{ id: '1', name: 'Линия', roomId: '', purpose: 'sockets', phase: 'l1', cableType: 'NYM', cableCores: 3, cableSectionMm2: 2.5, lengthM: 12, demolitionLengthM: 0, chasingLengthM: 0, wallMaterial: 'none' }],
    });
    expect(electricalCableLengthM(lined)).toBe(12);
  });

  it('counts a dedicated point until lines take over', () => {
    const points = project({
      rooms: [{ id: 'kitchen', name: 'Кухня', type: 'kitchen', devices: [{ id: 'cooktop', type: 'cooktop', count: 1, includeInstallation: true, dedicatedLine: true, powerKw: 6 }] }],
    });
    expect(electricalDedicatedCount(points)).toBe(1);
  });

  it('asks for a room before the cable step', () => {
    expect(electricalSectionAdvanceBlock(project({ rooms: [] }), 2, true)).toMatch(/помещен/i);
  });
});
