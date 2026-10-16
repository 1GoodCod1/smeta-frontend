import { COMPOSITION_SECTION_COUNT, parseCompositionSection, sectionReachBlock, type CompositionSection } from './composition';
import type { Locale } from './types';

export type FacadeZoneType = 'north' | 'south' | 'east' | 'west' | 'courtyard' | 'plinth' | 'other';
export type FacadeWorkType = 'scaffolding' | 'demolition' | 'preparation' | 'repairs' | 'insulation' | 'mesh' | 'slopes' | 'decorative_plaster' | 'painting' | 'plinth' | 'window_sills' | 'drip_edge';
export type FacadeLinearType = 'slopes' | 'window_sills' | 'drip_edge';
export type FacadeQuantityScope = 'zone' | 'project';
export type FacadeFastenerMode = 'zone' | 'rate' | 'project';
export type FacadeGeometryMode = 'dimensions' | 'manual';
export type FacadeOpening = { id: string; kind: 'window' | 'door'; widthM: number; heightM: number; quantity: number };
export type FacadeWork = { id: string; type: FacadeWorkType; quantity: number; note: string; scope?: FacadeQuantityScope; manual?: boolean; generated?: boolean };
export type FacadeZone = { id: string; name: string; type: FacadeZoneType; lengthM: number; heightM: number; openingsAreaM2: number; grossAreaM2: number; netAreaM2: number; insulationThicknessCm: number; dowelQty: number; geometryMode?: FacadeGeometryMode; openingsMode?: 'total' | 'detailed'; openings?: FacadeOpening[]; manualGrossAreaM2?: number; manualNetAreaM2?: number; manualOpeningsAreaM2?: number; works: FacadeWork[] };
export type FacadeProject = { version: 1; mode: 'simple' | 'professional'; objectType: 'house' | 'apartment_block' | 'commercial' | 'other'; workType: 'new' | 'renovation' | 'repair' | 'painting'; locality: string; outsideCityKm: number; handoverIncluded: boolean; title?: string; client?: string; description?: string; fastenerMode?: FacadeFastenerMode; fastenerRatePerM2?: number; projectDowelQty?: number; linearScope?: Partial<Record<FacadeLinearType, FacadeQuantityScope>>; projectLinear?: Partial<Record<FacadeLinearType, number>>; zones: FacadeZone[] };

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

export type FacadeWorkMeasure = {
  /** Canonical unit. Render with displayUnit — never store «м²» / «м» on the work. */
  unit: 'm2' | 'm';
  qtyKey: string;
  moduleKey: string;
  /** Flat diagnostic key from estimates saved before the zone project. Preparation and insulation used facadeArea. */
  legacyQtyKey?: string;
};

export const FACADE_WORK_CATALOG: Record<FacadeWorkType, FacadeWorkMeasure> = {
  scaffolding: { unit: 'm2', qtyKey: 'scaffoldingArea', moduleKey: 'scaffolding', legacyQtyKey: 'scaffoldingArea' },
  demolition: { unit: 'm2', qtyKey: 'oldPlasterArea', moduleKey: 'facade_demolition', legacyQtyKey: 'oldPlasterArea' },
  preparation: { unit: 'm2', qtyKey: 'preparationArea', moduleKey: 'preparation' },
  repairs: { unit: 'm2', qtyKey: 'repairArea', moduleKey: 'repairs', legacyQtyKey: 'repairArea' },
  insulation: { unit: 'm2', qtyKey: 'insulationArea', moduleKey: 'insulation' },
  mesh: { unit: 'm2', qtyKey: 'meshArea', moduleKey: 'mesh', legacyQtyKey: 'meshArea' },
  slopes: { unit: 'm', qtyKey: 'windowSlopeLengthM', moduleKey: 'slopes', legacyQtyKey: 'windowSlopeLengthM' },
  decorative_plaster: { unit: 'm2', qtyKey: 'decorativePlasterArea', moduleKey: 'decorative_plaster', legacyQtyKey: 'decorativePlasterArea' },
  painting: { unit: 'm2', qtyKey: 'paintingArea', moduleKey: 'painting', legacyQtyKey: 'paintingArea' },
  plinth: { unit: 'm2', qtyKey: 'basePlinthArea', moduleKey: 'plinth', legacyQtyKey: 'basePlinthArea' },
  window_sills: { unit: 'm', qtyKey: 'exteriorSillLengthM', moduleKey: 'window_sills', legacyQtyKey: 'exteriorSillLengthM' },
  drip_edge: { unit: 'm', qtyKey: 'facadeDripEdgeLengthM', moduleKey: 'facade_drip_edge', legacyQtyKey: 'facadeDripEdgeLengthM' },
};

export function facadeWorkMeasure(type: FacadeWorkType): FacadeWorkMeasure {
  return FACADE_WORK_CATALOG[type];
}

export function facadeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `${prefix}-${crypto.randomUUID()}`;
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
export function createFacadeWork(type: FacadeWorkType, quantity = 0): FacadeWork {
  return { id: facadeId('work'), type, quantity: Math.max(0, quantity), note: '' };
}
export function createFacadeZone(type: FacadeZoneType, locale: Locale, name?: string): FacadeZone {
  return { id: facadeId('facade'), name: name ?? FACADE_LABELS[locale].zones[type], type, lengthM: 0, heightM: 0, openingsAreaM2: 0, grossAreaM2: 0, netAreaM2: 0, insulationThicknessCm: 0, dowelQty: 0, geometryMode: 'dimensions', openingsMode: 'total', openings: [], works: [] };
}
export function createFacadeProject(locale: Locale): FacadeProject {
  return { version: 1, mode: 'simple', objectType: 'house', workType: 'renovation', locality: 'Chișinău', outsideCityKm: 0, handoverIncluded: false, zones: [createFacadeZone('north', locale)] };
}

/** Sections in the facade composition wizard (single footer in App). */
export const FACADE_SECTION_COUNT = COMPOSITION_SECTION_COUNT;
export type FacadeSection = CompositionSection;
function legacyNumber(source: Record<string, unknown>, key: string): number {
  const value = source[key]; return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;
}
export function getFacadeProject(value: unknown, locale: Locale, legacy?: Record<string, unknown>): FacadeProject {
  if (value && typeof value === 'object' && !Array.isArray(value) && (value as { version?: number }).version === 1) {
    const source = value as Partial<FacadeProject>; const fallback = createFacadeProject(locale);
    const zones = Array.isArray(source.zones) ? source.zones.filter((zone): zone is FacadeZone => Boolean(zone && typeof zone === 'object')).map((zone, index) => {
      const base = createFacadeZone(zone.type ?? 'other', locale, zone.name || `${locale === 'ru' ? 'Фасад' : 'Fațadă'} ${index + 1}`);
      return {
        ...base,
        ...zone,
        geometryMode: zone.geometryMode === 'manual' ? ('manual' as const) : ('dimensions' as const),
        openingsMode: zone.openingsMode === 'detailed' ? ('detailed' as const) : ('total' as const),
        openings: Array.isArray(zone.openings) ? zone.openings : [],
        works: Array.isArray(zone.works) ? zone.works.filter((work) => work && typeof work === 'object').map((work) => ({ ...createFacadeWork(work.type ?? 'preparation'), ...work })) : [],
      };
    }) : [];
    return { ...fallback, ...source, version: 1, zones };
  }
  const project = createFacadeProject(locale);
  if (!legacy) return project;
  const enabled = new Set(Array.isArray(legacy.enabledWorkModules) ? legacy.enabledWorkModules.filter((key): key is string => typeof key === 'string') : []);
  const area = legacyNumber(legacy, 'facadeArea');
  const works: FacadeWork[] = [];
  for (const type of Object.keys(FACADE_WORK_CATALOG) as FacadeWorkType[]) {
    const measure = FACADE_WORK_CATALOG[type];
    if (!enabled.has(measure.moduleKey)) continue;
    const quantity = measure.legacyQtyKey
      ? legacyNumber(legacy, measure.legacyQtyKey)
      : (type === 'preparation' || type === 'insulation' ? area : 0);
    works.push(createFacadeWork(type, quantity));
  }
  if (!area && !works.some((work) => work.quantity > 0)) return project;
  return { ...project, handoverIncluded: enabled.has('handover'), zones: [{ ...project.zones[0], name: locale === 'ru' ? 'Старые объёмы' : 'Cantități vechi', type: 'other', grossAreaM2: area, netAreaM2: area, insulationThicknessCm: legacyNumber(legacy, 'insulationThicknessCm'), dowelQty: legacyNumber(legacy, 'dowelQty'), works }] };
}
/** Lump-sum diagnostic keys → module required for supplier-cost pricing lines. */
export const FACADE_LUMP_SUM_MODULES = {
  facadeSystemQuoteCost: 'insulation',
  scaffoldingTransportCost: 'scaffolding',
  facadeDisposalCost: 'facade_demolition',
} as const satisfies Record<string, string>;

export type FacadeLumpSumKey = keyof typeof FACADE_LUMP_SUM_MODULES;

const LUMP_SUM_WORK_TYPES: Record<FacadeLumpSumKey, readonly FacadeWorkType[]> = {
  facadeSystemQuoteCost: ['insulation'],
  scaffoldingTransportCost: ['scaffolding'],
  facadeDisposalCost: ['demolition'],
};

export function facadeProjectHasWorkTypes(project: FacadeProject, types: readonly FacadeWorkType[]): boolean {
  return project.zones.some((zone) => zone.works.some((work) => types.includes(work.type) && work.quantity > 0));
}

export function facadeLumpSumRelevant(key: FacadeLumpSumKey, project: FacadeProject): boolean {
  return facadeProjectHasWorkTypes(project, LUMP_SUM_WORK_TYPES[key]);
}

/** Enable supplier-cost modules when a lump sum is entered so API lines activate. */
export function facadeModulesWithLumpSums(
  project: FacadeProject,
  diagnostic: Record<string, unknown>,
): string[] {
  const modules = new Set(facadeModules(project));
  for (const [key, moduleKey] of Object.entries(FACADE_LUMP_SUM_MODULES) as Array<[FacadeLumpSumKey, string]>) {
    const amount = diagnostic[key];
    if (typeof amount === 'number' && Number.isFinite(amount) && amount > 0) modules.add(moduleKey);
  }
  return [...modules];
}

export function facadeModules(project: FacadeProject): string[] {
  const modules = project.zones.flatMap((zone) => zone.works).filter((work) => work.quantity > 0).map((work) => FACADE_WORK_CATALOG[work.type].moduleKey);
  for (const type of ['slopes', 'window_sills', 'drip_edge'] as const) {
    if (project.linearScope?.[type] === 'project' && (project.projectLinear?.[type] ?? 0) > 0) modules.push(FACADE_WORK_CATALOG[type].moduleKey);
  }
  if ((project.projectDowelQty ?? 0) > 0 || (project.fastenerMode === 'rate' && (project.fastenerRatePerM2 ?? 0) > 0)) {
    if (project.zones.some((zone) => zone.works.some((work) => work.type === 'insulation' && work.quantity > 0))) modules.push(FACADE_WORK_CATALOG.insulation.moduleKey);
  }
  if (project.handoverIncluded) modules.push('handover');
  return [...new Set(modules)];
}

export function facadeRound(value: number): number {
  return Math.round(value * 100) / 100;
}

export function facadeAggregateAreas(project: FacadeProject): { gross: number; openings: number; net: number } {
  const parts = project.zones.map((zone) => facadeAreas(zone));
  return {
    gross: facadeRound(parts.reduce((sum, item) => sum + item.gross, 0)),
    openings: facadeRound(parts.reduce((sum, item) => sum + item.openings, 0)),
    net: facadeRound(parts.reduce((sum, item) => sum + item.net, 0)),
  };
}

/** Perimeter of detailed openings — rough guide for slopes length (m). */
export function suggestSlopesLengthM(zone: FacadeZone): number {
  if (zone.openingsMode !== 'detailed') return 0;
  return facadeRound(
    (zone.openings ?? []).reduce(
      (sum, opening) => sum + 2 * (opening.widthM + opening.heightM) * opening.quantity,
      0,
    ),
  );
}

export function applyManualNetFromGeometry(zone: FacadeZone): FacadeZone {
  const openings = facadeAreas(zone).openings;
  const net = facadeRound(Math.max(0, zone.grossAreaM2 - openings));
  return {
    ...zone,
    netAreaM2: net,
    manualNetAreaM2: net,
    manualOpeningsAreaM2: zone.openingsMode === 'detailed' ? openings : zone.openingsAreaM2,
  };
}

export function createFourFacadeZonesTemplate(locale: Locale): FacadeZone[] {
  return (['north', 'south', 'east', 'west'] as FacadeZoneType[]).map((type) => createFacadeZone(type, locale));
}

export function facadeAreas(zone: FacadeZone): { gross: number; openings: number; net: number } {
  const openings = zone.openingsMode === 'detailed'
    ? facadeRound((zone.openings ?? []).reduce((sum, opening) => sum + opening.widthM * opening.heightM * opening.quantity, 0))
    : zone.openingsAreaM2;
  if (zone.geometryMode !== 'dimensions') {
    return {
      gross: zone.grossAreaM2,
      openings,
      net: zone.netAreaM2,
    };
  }
  const gross = facadeRound(zone.lengthM * zone.heightM);
  return { gross, openings, net: facadeRound(Math.max(0, gross - openings)) };
}

export function syncZoneGeometry(zone: FacadeZone): FacadeZone {
  if (zone.geometryMode !== 'dimensions') return zone;
  const areas = facadeAreas(zone);
  return { ...zone, grossAreaM2: areas.gross, openingsAreaM2: areas.openings, netAreaM2: areas.net };
}

export function syncZoneWorkQuantities(zone: FacadeZone): FacadeZone {
  const next = syncZoneGeometry(zone);
  return {
    ...next,
    works: next.works.map((work) => {
      if (work.manual || !work.generated) return work;
      return { ...work, quantity: geometryQuantity(next, work.type) };
    }),
  };
}

export function syncFacadeProject(project: FacadeProject): FacadeProject {
  return { ...project, zones: project.zones.map((zone) => syncZoneWorkQuantities(zone)) };
}

export function facadeHasBillableWorks(project: FacadeProject): boolean {
  if (project.zones.some((zone) => zone.works.some((work) => work.quantity > 0))) return true;
  for (const type of ['slopes', 'window_sills', 'drip_edge'] as const) {
    if (project.linearScope?.[type] === 'project' && (project.projectLinear?.[type] ?? 0) > 0) return true;
  }
  if ((project.projectDowelQty ?? 0) > 0) return true;
  return (project.fastenerMode === 'rate' && (project.fastenerRatePerM2 ?? 0) > 0);
}

export function defaultFacadeSystemForWorkType(workType: FacadeProject['workType']): FacadeSystemKey {
  if (workType === 'painting') return 'paint';
  if (workType === 'repair') return 'repair';
  return 'etics';
}

export function parseFacadeSection(value: unknown): FacadeSection {
  return parseCompositionSection(value);
}

export type FacadeIssue = {
  level: 'critical' | 'warning' | 'info';
  text: string;
  step: FacadeSection;
  collapse?: string;
};

export function collectFacadeIssues(project: FacadeProject, ru: boolean): FacadeIssue[] {
  const issues: FacadeIssue[] = [];
  for (const zone of project.zones) {
    const areas = facadeAreas(zone);
    if (areas.gross > 0 && areas.openings > areas.gross) {
      issues.push({
        level: 'critical',
        step: 2,
        text: ru
          ? `${zone.name}: проёмы ${facadeRound(areas.openings)} м² больше валовой площади ${facadeRound(areas.gross)} м².`
          : `${zone.name}: golurile ${facadeRound(areas.openings)} m² depășesc suprafața brută ${facadeRound(areas.gross)} m².`,
      });
    }
    if (zone.geometryMode === 'dimensions' && (zone.lengthM <= 0 || zone.heightM <= 0) && zone.works.some((work) => work.quantity > 0)) {
      issues.push({
        level: 'warning',
        step: 2,
        text: ru
          ? `${zone.name}: есть работы, но длина или высота равна нулю.`
          : `${zone.name}: există lucrări, dar lungimea sau înălțimea este zero.`,
      });
    }
  }
  const dowels = project.zones.map((zone) => zone.dowelQty).filter((value) => value > 0);
  if ((project.fastenerMode ?? 'zone') === 'zone' && dowels.length > 1 && dowels.every((value) => value === dowels[0])) {
    issues.push({
      level: 'warning',
      step: 4,
      collapse: 'fasteners',
      text: ru
        ? `Дюбели ${dowels[0]} шт. записаны в ${dowels.length} зонах и сложатся в ${dowels[0] * dowels.length} шт.`
        : `Diblurile ${dowels[0]} buc. sunt în ${dowels.length} zone și se adună la ${dowels[0] * dowels.length} buc.`,
    });
  }
  for (const type of ['window_sills', 'drip_edge', 'slopes'] as const) {
    if (project.linearScope?.[type] === 'project') continue;
    const quantities = project.zones.flatMap((zone) =>
      zone.works.filter((work) => work.type === type && work.quantity > 0).map((work) => work.quantity),
    );
    if (quantities.length > 1 && quantities.every((value) => value === quantities[0])) {
      issues.push({
        level: 'warning',
        step: 4,
        collapse: type,
        text: ru
          ? `${FACADE_LABELS.ru.works[type]}: ${quantities[0]} м указаны в ${quantities.length} зонах и будут просуммированы.`
          : `${FACADE_LABELS.ro.works[type]}: ${quantities[0]} m în ${quantities.length} zone vor fi însumate.`,
      });
    }
  }
  if (project.zones.some((zone) => zone.works.some((work) => work.manual))) {
    issues.push({
      level: 'info',
      step: 4,
      text: ru
        ? 'Есть ручные объёмы. При изменении геометрии они не перезаписываются.'
        : 'Există cantități manuale. Modificarea geometriei nu le rescrie.',
    });
  }
  return issues;
}

export function facadeHasMeasurableArea(project: FacadeProject): boolean {
  return project.zones.some((zone) => {
    const areas = facadeAreas(zone);
    return areas.gross > 0 || areas.net > 0;
  });
}

export function facadeHasAnyWorks(project: FacadeProject): boolean {
  return project.zones.some((zone) => zone.works.length > 0);
}

/** First blocking message when moving from `from` to a higher section `to` (tabs / review jumps). */
export function facadeSectionReachBlock(
  project: FacadeProject,
  from: FacadeSection,
  to: FacadeSection,
  ru: boolean,
): string | undefined {
  return sectionReachBlock(from, to, (section) => facadeSectionAdvanceBlock(project, section, ru));
}

export function facadeCanReachSection(
  project: FacadeProject,
  from: FacadeSection,
  to: FacadeSection,
  ru: boolean,
): boolean {
  return facadeSectionReachBlock(project, from, to, ru) === undefined;
}

/** User-visible reason when «Далее» cannot leave the current facade section. */
export function facadeSectionAdvanceBlock(project: FacadeProject, section: FacadeSection, ru: boolean): string | undefined {
  const issues = collectFacadeIssues(project, ru);
  if (section === 2) {
    const critical = issues.find((issue) => issue.level === 'critical' && issue.step === 2);
    if (critical) return critical.text;
    if (!facadeHasMeasurableArea(project)) {
      return ru
        ? 'Укажите длину и высоту или обмер вручную хотя бы для одной зоны.'
        : 'Indicați lungimea și înălțimea sau măsurarea manuală pentru cel puțin o zonă.';
    }
  }
  if (section === 3 && !facadeHasAnyWorks(project)) {
    return ru
      ? 'Нажмите «Применить систему», чтобы добавить работы по зонам.'
      : 'Apăsați «Aplică sistemul» pentru a adăuga lucrările pe zone.';
  }
  return undefined;
}

export function geometryQuantity(zone: FacadeZone, type: FacadeWorkType): number {
  const areas = facadeAreas(zone);
  return facadeWorkMeasure(type).unit === 'm' ? 0 : type === 'scaffolding' ? areas.gross : areas.net;
}

export function generatedWorkId(zoneId: string, type: FacadeWorkType): string {
  return `generated:${zoneId}:${type}`;
}

export const FACADE_SYSTEMS = {
  etics: ['preparation', 'insulation', 'mesh', 'decorative_plaster'],
  paint: ['preparation', 'painting'],
  reinforce: ['preparation', 'mesh', 'decorative_plaster'],
  repair: ['repairs'],
  scaffolding: ['scaffolding'],
} as const satisfies Record<string, readonly FacadeWorkType[]>;

export type FacadeSystemKey = keyof typeof FACADE_SYSTEMS;

export function applyFacadeSystem(zone: FacadeZone, types: readonly FacadeWorkType[], mode: 'replace' | 'keep'): FacadeZone {
  const next = syncZoneGeometry(zone);
  const works = [...next.works];
  for (const type of types) {
    const quantity = geometryQuantity(next, type);
    const generatedIndex = works.findIndex((work) => work.id === generatedWorkId(next.id, type) || (work.generated && work.type === type));
    const existingIndex = works.findIndex((work) => work.type === type);
    if (generatedIndex >= 0) {
      const current = works[generatedIndex];
      if (mode === 'keep' || current.manual) continue;
      works[generatedIndex] = { ...current, quantity, generated: true };
      continue;
    }
    if (existingIndex >= 0) continue;
    works.push({ id: generatedWorkId(next.id, type), type, quantity, note: '', generated: true, manual: false, scope: 'zone' });
  }
  return { ...next, works };
}
