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

export function electricalModules(project: ElectricalProject): string[] {
  const devices = project.rooms.flatMap((room) => room.devices);
  const modules = new Set<string>();
  const cable = project.mode === 'professional' ? project.circuits.some((item) => item.lengthM > 0 || item.demolitionLengthM > 0) : project.measuredCableLengthM > 0 || project.demolitionLengthM > 0;
  const chasing = project.mode === 'professional' ? project.circuits.some((item) => item.chasingLengthM > 0) : project.measuredChasingLengthM > 0;
  const hasWork = cable || chasing || project.coreDrillingCount > 0 || project.panelCount > 0 || project.panelModules > 0
    || project.stabilizerCount > 0 || project.groundingCount > 0 || devices.some((item) => item.count > 0)
    || project.circuits.length > 0;
  if (project.includeDocumentation || project.groundingCount > 0) modules.add('project');
  if (cable) modules.add('cabling');
  if (chasing || project.coreDrillingCount > 0) modules.add('chasing');
  if (project.panelCount > 0 || project.panelModules > 0 || project.stabilizerCount > 0) modules.add('panel');
  if (devices.some((item) => item.includeInstallation && ['socket','switch','light','junction_box'].includes(item.type))) modules.add('devices');
  if (devices.some((item) => item.type === 'internet_tv')) modules.add('smart_home');
  if (project.mode === 'professional' ? project.circuits.some((item) => item.purpose === 'dedicated') : devices.some((item) => item.dedicatedLine)) modules.add('low_voltage');
  if (project.includeTesting && hasWork) modules.add('testing');
  return [...modules];
}
