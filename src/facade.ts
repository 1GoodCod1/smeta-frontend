import type { Locale } from './types';

export type FacadeZoneType = 'north' | 'south' | 'east' | 'west' | 'courtyard' | 'plinth' | 'other';
export type FacadeWorkType = 'scaffolding' | 'demolition' | 'preparation' | 'repairs' | 'insulation' | 'mesh' | 'slopes' | 'decorative_plaster' | 'painting' | 'plinth' | 'window_sills' | 'drip_edge';
export type FacadeWork = { id: string; type: FacadeWorkType; quantity: number; note: string };
export type FacadeZone = { id: string; name: string; type: FacadeZoneType; lengthM: number; heightM: number; openingsAreaM2: number; grossAreaM2: number; netAreaM2: number; insulationThicknessCm: number; dowelQty: number; works: FacadeWork[] };
export type FacadeProject = { version: 1; mode: 'simple' | 'professional'; objectType: 'house' | 'apartment_block' | 'commercial'; workType: 'new' | 'renovation' | 'repair'; locality: string; outsideCityKm: number; handoverIncluded: boolean; zones: FacadeZone[] };

export const FACADE_LABELS = {
  ru: {
    zones: { north: 'Северный фасад', south: 'Южный фасад', east: 'Восточный фасад', west: 'Западный фасад', courtyard: 'Дворовый фасад', plinth: 'Цоколь', other: 'Другая зона' },
    works: { scaffolding: 'Монтаж и демонтаж лесов', demolition: 'Демонтаж старой штукатурки', preparation: 'Очистка и грунтование', repairs: 'Локальный ремонт основания', insulation: 'Монтаж теплоизоляции', mesh: 'Армирующий слой и сетка', slopes: 'Откосы и угловые профили', decorative_plaster: 'Декоративная штукатурка', painting: 'Фасадная покраска', plinth: 'Отделка цоколя', window_sills: 'Наружные отливы', drip_edge: 'Верхний капельник' },
  },
  ro: {
    zones: { north: 'Fațada nord', south: 'Fațada sud', east: 'Fațada est', west: 'Fațada vest', courtyard: 'Fațada din curte', plinth: 'Soclu', other: 'Altă zonă' },
    works: { scaffolding: 'Montaj și demontaj schelă', demolition: 'Demontare tencuială veche', preparation: 'Curățare și grunduire', repairs: 'Reparații locale ale suportului', insulation: 'Montaj termoizolație', mesh: 'Strat de armare și plasă', slopes: 'Glafuri verticale și colțare', decorative_plaster: 'Tencuială decorativă', painting: 'Vopsire fațadă', plinth: 'Finisare soclu', window_sills: 'Glafuri exterioare', drip_edge: 'Picurător superior' },
  },
} as const;

export const FACADE_MODULES: Record<FacadeWorkType, string> = {
  scaffolding: 'scaffolding', demolition: 'facade_demolition', preparation: 'preparation', repairs: 'repairs', insulation: 'insulation', mesh: 'mesh', slopes: 'slopes', decorative_plaster: 'decorative_plaster', painting: 'painting', plinth: 'plinth', window_sills: 'window_sills', drip_edge: 'facade_drip_edge',
};
export const FACADE_LEGACY_KEYS: Partial<Record<FacadeWorkType, string>> = {
  scaffolding: 'scaffoldingArea', demolition: 'oldPlasterArea', repairs: 'repairArea', mesh: 'meshArea', slopes: 'windowSlopeLengthM', decorative_plaster: 'decorativePlasterArea', painting: 'paintingArea', plinth: 'basePlinthArea', window_sills: 'exteriorSillLengthM', drip_edge: 'facadeDripEdgeLengthM',
};

export function facadeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `${prefix}-${crypto.randomUUID()}`;
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
export function facadeUnit(type: FacadeWorkType): 'м²' | 'м' {
  return ['slopes','window_sills','drip_edge'].includes(type) ? 'м' : 'м²';
}
export function createFacadeWork(type: FacadeWorkType, quantity = 0): FacadeWork {
  return { id: facadeId('work'), type, quantity: Math.max(0, quantity), note: '' };
}
export function createFacadeZone(type: FacadeZoneType, locale: Locale, name?: string): FacadeZone {
  return { id: facadeId('facade'), name: name ?? FACADE_LABELS[locale].zones[type], type, lengthM: 0, heightM: 0, openingsAreaM2: 0, grossAreaM2: 0, netAreaM2: 0, insulationThicknessCm: 0, dowelQty: 0, works: [] };
}
export function createFacadeProject(locale: Locale): FacadeProject {
  return { version: 1, mode: 'simple', objectType: 'house', workType: 'renovation', locality: 'Chișinău', outsideCityKm: 0, handoverIncluded: false, zones: [createFacadeZone('north', locale)] };
}
function legacyNumber(source: Record<string, unknown>, key: string): number {
  const value = source[key]; return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;
}
export function getFacadeProject(value: unknown, locale: Locale, legacy?: Record<string, unknown>): FacadeProject {
  if (value && typeof value === 'object' && !Array.isArray(value) && (value as { version?: number }).version === 1) {
    const source = value as Partial<FacadeProject>; const fallback = createFacadeProject(locale);
    const zones = Array.isArray(source.zones) ? source.zones.filter((zone): zone is FacadeZone => Boolean(zone && typeof zone === 'object')).map((zone, index) => {
      const base = createFacadeZone(zone.type ?? 'other', locale, zone.name || `${locale === 'ru' ? 'Фасад' : 'Fațadă'} ${index + 1}`);
      return { ...base, ...zone, works: Array.isArray(zone.works) ? zone.works.filter((work) => work && typeof work === 'object').map((work) => ({ ...createFacadeWork(work.type ?? 'preparation'), ...work })) : [] };
    }) : [];
    return { ...fallback, ...source, version: 1, zones };
  }
  const project = createFacadeProject(locale);
  if (!legacy) return project;
  const enabled = new Set(Array.isArray(legacy.enabledWorkModules) ? legacy.enabledWorkModules.filter((key): key is string => typeof key === 'string') : []);
  const area = legacyNumber(legacy, 'facadeArea');
  const works: FacadeWork[] = [];
  for (const type of Object.keys(FACADE_MODULES) as FacadeWorkType[]) {
    if (!enabled.has(FACADE_MODULES[type])) continue;
    const explicitKey = FACADE_LEGACY_KEYS[type];
    const quantity = explicitKey ? legacyNumber(legacy, explicitKey) : (type === 'preparation' || type === 'insulation' ? area : 0);
    works.push(createFacadeWork(type, quantity));
  }
  if (!area && !works.some((work) => work.quantity > 0)) return project;
  return { ...project, handoverIncluded: enabled.has('handover'), zones: [{ ...project.zones[0], name: locale === 'ru' ? 'Старые объёмы' : 'Cantități vechi', type: 'other', grossAreaM2: area, netAreaM2: area, insulationThicknessCm: legacyNumber(legacy, 'insulationThicknessCm'), dowelQty: legacyNumber(legacy, 'dowelQty'), works }] };
}
export function facadeModules(project: FacadeProject): string[] {
  const modules = project.zones.flatMap((zone) => zone.works).filter((work) => work.quantity > 0).map((work) => FACADE_MODULES[work.type]);
  if (project.handoverIncluded) modules.push('handover');
  return [...new Set(modules)];
}
