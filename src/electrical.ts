import type { Locale } from './types';

export type ElectricalRoomType = 'kitchen' | 'bathroom' | 'bedroom' | 'living' | 'hallway' | 'technical' | 'office' | 'other';
export type ElectricalDeviceType = 'socket' | 'switch' | 'light' | 'junction_box' | 'internet_tv' | 'cooktop' | 'oven' | 'boiler' | 'air_conditioner' | 'washing_machine' | 'dishwasher' | 'pump' | 'ev_charger' | 'other';
export type ElectricalDevice = { id: string; type: ElectricalDeviceType; count: number; includeInstallation: boolean; dedicatedLine: boolean; powerKw: number };
export type ElectricalRoom = { id: string; name: string; type: ElectricalRoomType; devices: ElectricalDevice[] };
export type ElectricalCircuit = { id: string; name: string; roomId: string; purpose: 'sockets' | 'lighting' | 'dedicated' | 'other'; phase: 'unknown' | 'l1' | 'l2' | 'l3' | 'three_phase'; cableType: string; cableCores: number; cableSectionMm2: number; lengthM: number; demolitionLengthM: number; chasingLengthM: number; wallMaterial: 'none' | 'brick' | 'concrete' | 'bca' | 'drywall' };
export type ElectricalProject = {
  version: 1; mode: 'simple' | 'professional'; objectType: 'apartment' | 'house' | 'commercial'; workType: 'new' | 'replacement' | 'repair'; scope: 'internal' | 'new_connection' | 'power_increase'; locality: string; outsideCityKm: number; supplyType: 'unknown' | 'single_phase' | 'three_phase'; contractedPowerKw: number;
  measuredCableLengthM: number; measuredChasingLengthM: number; demolitionLengthM: number; coreDrillingCount: number;
  panelCount: number; panelModules: number; stabilizerCount: number; groundingCount: number; includeTesting: boolean; includeDocumentation: boolean;
  rooms: ElectricalRoom[]; circuits: ElectricalCircuit[];
};

export function electricalId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `${prefix}-${crypto.randomUUID()}`;
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const ELECTRICAL_LABELS = {
  ru: {
    rooms: { kitchen: 'Кухня', bathroom: 'Ванная', bedroom: 'Спальня', living: 'Гостиная', hallway: 'Коридор', technical: 'Техническое помещение', office: 'Офис', other: 'Другое' },
    devices: { socket: 'Розетка', switch: 'Выключатель', light: 'Точка освещения', junction_box: 'Распредкоробка / подрозетник', internet_tv: 'Интернет / TV', cooktop: 'Варочная панель', oven: 'Духовой шкаф', boiler: 'Бойлер', air_conditioner: 'Кондиционер', washing_machine: 'Стиральная машина', dishwasher: 'Посудомоечная машина', pump: 'Насос', ev_charger: 'Зарядка электромобиля', other: 'Другое оборудование' },
  },
  ro: {
    rooms: { kitchen: 'Bucătărie', bathroom: 'Baie', bedroom: 'Dormitor', living: 'Living', hallway: 'Coridor', technical: 'Încăpere tehnică', office: 'Oficiu', other: 'Altă încăpere' },
    devices: { socket: 'Priză', switch: 'Întrerupător', light: 'Punct de lumină', junction_box: 'Doză de distribuție / montaj', internet_tv: 'Internet / TV', cooktop: 'Plită electrică', oven: 'Cuptor', boiler: 'Boiler', air_conditioner: 'Aer condiționat', washing_machine: 'Mașină de spălat rufe', dishwasher: 'Mașină de spălat vase', pump: 'Pompă', ev_charger: 'Încărcător auto electric', other: 'Alt echipament' },
  },
} as const;

export function createElectricalProject(locale: Locale): ElectricalProject {
  return {
    version: 1, mode: 'simple', objectType: 'apartment', workType: 'replacement', scope: 'internal', locality: 'Chișinău', outsideCityKm: 0, supplyType: 'unknown', contractedPowerKw: 0,
    measuredCableLengthM: 0, measuredChasingLengthM: 0, demolitionLengthM: 0, coreDrillingCount: 0, panelCount: 0, panelModules: 0, stabilizerCount: 0, groundingCount: 0,
    includeTesting: true, includeDocumentation: false,
    rooms: [{ id: electricalId('room'), name: locale === 'ru' ? 'Кухня' : 'Bucătărie', type: 'kitchen', devices: [] }], circuits: [],
  };
}

function legacyNumber(source: Record<string, unknown>, key: string): number {
  const value = source[key];
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;
}

export function getElectricalProject(value: unknown, locale: Locale, legacy?: Record<string, unknown>): ElectricalProject {
  if (!value || typeof value !== 'object' || Array.isArray(value) || (value as { version?: number }).version !== 1) {
    const project = createElectricalProject(locale);
    if (!legacy) return project;
    const legacyKeys = ['cableLengthM','wallChasingM','coreDrillingCount','socketCount','switchCount','lightPointCount','junctionBoxCount','dedicatedLinesCount','panelCount','panelModules','stabilizerCount','smartHomeCount','groundingCount'];
    if (!legacyKeys.some((key) => legacyNumber(legacy, key) > 0)) return project;
    const devices: ElectricalDevice[] = [];
    const add = (type: ElectricalDeviceType, key: string, dedicatedLine = false, includeInstallation = true) => {
      const count = Math.round(legacyNumber(legacy, key));
      if (count > 0) devices.push({ ...createElectricalDevice(type), count, dedicatedLine, includeInstallation });
    };
    add('socket', 'socketCount'); add('switch', 'switchCount'); add('light', 'lightPointCount'); add('junction_box', 'junctionBoxCount');
    add('internet_tv', 'smartHomeCount'); add('other', 'dedicatedLinesCount', true, false);
    const enabled = Array.isArray(legacy.enabledWorkModules) ? legacy.enabledWorkModules.filter((item): item is string => typeof item === 'string') : [];
    return {
      ...project,
      workType: legacy.isNewConstruction === true ? 'new' : legacy.cableReplace === true ? 'replacement' : 'repair',
      measuredCableLengthM: legacyNumber(legacy, 'cableLengthM'),
      measuredChasingLengthM: legacyNumber(legacy, 'wallChasingM'),
      demolitionLengthM: legacy.cableReplace === true ? legacyNumber(legacy, 'cableLengthM') : 0,
      coreDrillingCount: Math.round(legacyNumber(legacy, 'coreDrillingCount')),
      panelCount: Math.round(legacyNumber(legacy, 'panelCount')),
      panelModules: Math.round(legacyNumber(legacy, 'panelModules')),
      stabilizerCount: Math.round(legacyNumber(legacy, 'stabilizerCount')),
      groundingCount: Math.round(legacyNumber(legacy, 'groundingCount')),
      includeTesting: enabled.length === 0 || enabled.includes('testing'),
      includeDocumentation: enabled.includes('project'),
      rooms: [{ ...project.rooms[0], devices }],
    };
  }
  return value as ElectricalProject;
}

export function createElectricalDevice(type: ElectricalDeviceType): ElectricalDevice {
  return { id: electricalId('device'), type, count: 1, includeInstallation: true, dedicatedLine: !['socket', 'switch', 'light', 'junction_box', 'internet_tv'].includes(type), powerKw: 0 };
}

export function createElectricalCircuit(roomId = ''): ElectricalCircuit {
  return { id: electricalId('circuit'), name: 'Circuit', roomId, purpose: 'sockets', phase: 'unknown', cableType: '', cableCores: 3, cableSectionMm2: 0, lengthM: 0, demolitionLengthM: 0, chasingLengthM: 0, wallMaterial: 'none' };
}

/** Lines replace the room totals only after a length is entered on at least one line. */
export function electricalCircuitQuantitiesActive(project: ElectricalProject): boolean {
  return project.circuits.some((item) => item.lengthM > 0 || item.chasingLengthM > 0 || item.demolitionLengthM > 0);
}

export function electricalCableLengthM(project: ElectricalProject): number {
  if (electricalCircuitQuantitiesActive(project)) return project.circuits.reduce((sum, item) => sum + item.lengthM, 0);
  return project.measuredCableLengthM;
}

export function electricalChasingLengthM(project: ElectricalProject): number {
  if (electricalCircuitQuantitiesActive(project)) return project.circuits.reduce((sum, item) => sum + item.chasingLengthM, 0);
  return project.measuredChasingLengthM;
}

export function electricalDemolitionLengthM(project: ElectricalProject): number {
  if (electricalCircuitQuantitiesActive(project)) return project.circuits.reduce((sum, item) => sum + item.demolitionLengthM, 0);
  return project.demolitionLengthM;
}

export function electricalDedicatedCount(project: ElectricalProject): number {
  if (electricalCircuitQuantitiesActive(project)) {
    return project.circuits.filter((item) => item.purpose === 'dedicated').length;
  }
  return project.rooms.flatMap((room) => room.devices).filter((item) => item.dedicatedLine).reduce((sum, item) => sum + item.count, 0);
}

export function electricalDeviceCount(project: ElectricalProject): number {
  return project.rooms.reduce((sum, room) => sum + room.devices.reduce((inner, device) => inner + device.count, 0), 0);
}

export function electricalHasBillableWork(project: ElectricalProject): boolean {
  const devices = project.rooms.flatMap((room) => room.devices);
  return electricalCableLengthM(project) > 0
    || electricalChasingLengthM(project) > 0
    || electricalDemolitionLengthM(project) > 0
    || project.coreDrillingCount > 0
    || project.panelCount > 0
    || project.panelModules > 0
    || project.stabilizerCount > 0
    || project.groundingCount > 0
    || devices.some((item) => item.count > 0)
    || project.circuits.length > 0;
}

export type ElectricalIssue = { level: 'critical' | 'warning'; step: 1 | 2 | 3 | 4 | 5; text: string };

export function collectElectricalIssues(project: ElectricalProject, ru: boolean): ElectricalIssue[] {
  const issues: ElectricalIssue[] = [];
  if (!project.rooms.length) {
    issues.push({ level: 'critical', step: 2, text: ru ? 'Добавьте хотя бы одно помещение.' : 'Adăugați cel puțin o încăpere.' });
  }
  const empty = project.rooms.filter((room) => room.devices.length === 0);
  if (empty.length) {
    issues.push({
      level: 'warning',
      step: 2,
      text: ru
        ? `Помещения без точек: ${empty.map((room) => room.name).join(', ')}.`
        : `Încăperi fără puncte: ${empty.map((room) => room.name).join(', ')}.`,
    });
  }
  const points = project.rooms.flatMap((room) => room.devices).filter((item) => ['socket', 'switch', 'light'].includes(item.type) && item.includeInstallation).reduce((sum, item) => sum + item.count, 0);
  if (points > 0 && electricalCableLengthM(project) <= 0) {
    issues.push({
      level: 'warning',
      step: 3,
      text: ru ? 'Есть точки, а длина кабеля всё ещё 0.' : 'Sunt puncte, dar lungimea cablului este încă 0.',
    });
  }
  const incomplete = project.circuits.filter((item) => item.lengthM <= 0 || item.cableSectionMm2 <= 0 || !item.cableType.trim()).length;
  if (incomplete > 0) {
    issues.push({
      level: 'warning',
      step: 4,
      text: ru
        ? `Линии без длины, марки или сечения: ${incomplete}.`
        : `Circuite fără lungime, tip sau secțiune: ${incomplete}.`,
    });
  }
  if (project.rooms.length > 0 && !electricalHasBillableWork(project)) {
    issues.push({
      level: 'warning',
      step: 4,
      text: ru ? 'Добавьте точки, кабель или щит с количеством больше нуля.' : 'Adăugați puncte, cablu sau tablou cu cantitate mai mare decât zero.',
    });
  }
  return issues;
}

export function electricalSectionAdvanceBlock(project: ElectricalProject, section: 1 | 2 | 3 | 4 | 5, ru: boolean): string | undefined {
  if (section === 2 && !project.rooms.length) {
    return ru ? 'Добавьте хотя бы одно помещение.' : 'Adăugați cel puțin o încăpere.';
  }
  if (section === 4 && !electricalHasBillableWork(project)) {
    return ru ? 'Добавьте точки, кабель или щит.' : 'Adăugați puncte, cablu sau tablou.';
  }
  return undefined;
}

export function electricalModules(project: ElectricalProject): string[] {
  const devices = project.rooms.flatMap((room) => room.devices);
  const modules = new Set<string>();
  const cable = electricalCableLengthM(project) > 0 || electricalDemolitionLengthM(project) > 0;
  const chasing = electricalChasingLengthM(project) > 0;
  const hasWork = electricalHasBillableWork(project);
  if (project.includeDocumentation || project.groundingCount > 0) modules.add('project');
  if (cable) modules.add('cabling');
  if (chasing || project.coreDrillingCount > 0) modules.add('chasing');
  if (project.panelCount > 0 || project.panelModules > 0 || project.stabilizerCount > 0) modules.add('panel');
  if (devices.some((item) => item.includeInstallation && ['socket', 'switch', 'light', 'junction_box'].includes(item.type))) modules.add('devices');
  if (devices.some((item) => item.type === 'internet_tv')) modules.add('smart_home');
  if (electricalDedicatedCount(project) > 0) modules.add('low_voltage');
  if (project.includeTesting && hasWork) modules.add('testing');
  return [...modules];
}
