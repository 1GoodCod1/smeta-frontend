import type { Locale } from './types';

export type ClimateSystemType = 'split' | 'multi_split' | 'heat_pump' | 'other';
export type ClimateRefrigerant = 'unknown' | 'r32' | 'r410a' | 'r290' | 'other';
export type ClimateAccess = 'ground' | 'balcony' | 'ladder' | 'lift' | 'rope';
export type ClimateRoute = { id: string; name: string; refrigerantLengthM: number; drainLengthM: number; wallCoreDrillingCount: number; heightWorkHours: number; note: string };
export type ClimateSystem = { id: string; name: string; type: ClimateSystemType; capacityKw: number; refrigerant: ClimateRefrigerant; refrigerantChargeKg: number; additionalRefrigerantKg: number; indoorUnitCount: number; outdoorUnitCount: number; pumpCount: number; installationIncluded: boolean; commissioningCount: number; maintenanceCount: number; access: ClimateAccess; powerSupplyConfirmed: boolean; drainTestConfirmed: boolean; leakTestConfirmed: boolean; vacuumConfirmed: boolean; certifiedOperatorConfirmed: boolean; placementReviewed: boolean; routes: ClimateRoute[] };
export type ClimateProject = { version: 1; mode: 'simple' | 'professional'; objectType: 'apartment' | 'house' | 'commercial'; workType: 'new' | 'replacement' | 'service'; locality: string; outsideCityKm: number; inspectionHours: number; systems: ClimateSystem[] };

export const CLIMATE_LABELS = {
  ru: {
    systems: { split: 'Split-система', multi_split: 'Multi-split', heat_pump: 'Тепловой насос воздух–воздух', other: 'Другая система' },
    refrigerants: { unknown: 'Не указан', r32: 'R32', r410a: 'R410A', r290: 'R290', other: 'Другой' },
    access: { ground: 'С земли / площадки', balcony: 'С балкона', ladder: 'С лестницы', lift: 'Подъёмник', rope: 'Промальп' },
  },
  ro: {
    systems: { split: 'Sistem split', multi_split: 'Multi-split', heat_pump: 'Pompă de căldură aer–aer', other: 'Alt sistem' },
    refrigerants: { unknown: 'Neindicat', r32: 'R32', r410a: 'R410A', r290: 'R290', other: 'Altul' },
    access: { ground: 'De la sol / platformă', balcony: 'De la balcon', ladder: 'De pe scară', lift: 'Nacelă', rope: 'Alpinism utilitar' },
  },
} as const;

export function climateId(prefix: string): string { if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `${prefix}-${crypto.randomUUID()}`; return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`; }
export function createClimateRoute(locale: Locale, name?: string): ClimateRoute { return { id: climateId('route'), name: name ?? (locale === 'ru' ? 'Маршрут 1' : 'Traseu 1'), refrigerantLengthM: 0, drainLengthM: 0, wallCoreDrillingCount: 0, heightWorkHours: 0, note: '' }; }
export function createClimateSystem(type: ClimateSystemType, locale: Locale, name?: string): ClimateSystem {
  const counts = type === 'multi_split' ? [2, 1] : type === 'other' ? [0, 0] : [1, 1];
  return { id: climateId('system'), name: name ?? CLIMATE_LABELS[locale].systems[type], type, capacityKw: 0, refrigerant: 'unknown', refrigerantChargeKg: 0, additionalRefrigerantKg: 0, indoorUnitCount: counts[0], outdoorUnitCount: counts[1], pumpCount: 0, installationIncluded: true, commissioningCount: type === 'other' ? 0 : 1, maintenanceCount: 0, access: 'ground', powerSupplyConfirmed: false, drainTestConfirmed: false, leakTestConfirmed: false, vacuumConfirmed: false, certifiedOperatorConfirmed: false, placementReviewed: false, routes: [createClimateRoute(locale)] };
}
export function createClimateProject(): ClimateProject { return { version: 1, mode: 'simple', objectType: 'apartment', workType: 'new', locality: 'Chișinău', outsideCityKm: 0, inspectionHours: 0, systems: [] }; }
function legacyNumber(source: Record<string, unknown>, key: string): number { const value = source[key]; return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0; }
export function getClimateProject(value: unknown, locale: Locale, legacy?: Record<string, unknown>): ClimateProject {
  if (value && typeof value === 'object' && !Array.isArray(value) && (value as { version?: number }).version === 1) {
    const source = value as Partial<ClimateProject>; const fallback = createClimateProject();
    const systems = Array.isArray(source.systems) ? source.systems.filter((system): system is ClimateSystem => Boolean(system && typeof system === 'object')).map((system, index) => {
      const base = createClimateSystem(system.type ?? 'split', locale, system.name || `${locale === 'ru' ? 'Система' : 'Sistem'} ${index + 1}`);
      const routes = Array.isArray(system.routes) ? system.routes.filter((route) => route && typeof route === 'object').map((route, routeIndex) => ({ ...createClimateRoute(locale, route.name || `${locale === 'ru' ? 'Маршрут' : 'Traseu'} ${routeIndex + 1}`), ...route })) : [];
      return { ...base, ...system, routes };
    }) : [];
    return { ...fallback, ...source, version: 1, systems };
  }
  const project = createClimateProject(); if (!legacy) return project;
  const enabled = new Set(Array.isArray(legacy.enabledWorkModules) ? legacy.enabledWorkModules.filter((key): key is string => typeof key === 'string') : []);
  const quantities = ['routeLengthM','wallCoreDrillingCount','indoorUnitCount','outdoorUnitCount','drainLengthM','pumpCount','heightWorkHours','commissioningCount','maintenanceCount'];
  if (!quantities.some((key) => legacyNumber(legacy, key) > 0) && legacyNumber(legacy, 'inspectionHours') <= 0) return project;
  const system = createClimateSystem('other', locale, locale === 'ru' ? 'Старые объёмы' : 'Cantități vechi');
  return { ...project, inspectionHours: legacyNumber(legacy, 'inspectionHours'), systems: [{ ...system, installationIncluded: enabled.has('indoor_outdoor_units'), indoorUnitCount: legacyNumber(legacy, 'indoorUnitCount'), outdoorUnitCount: legacyNumber(legacy, 'outdoorUnitCount'), pumpCount: legacyNumber(legacy, 'pumpCount'), commissioningCount: legacyNumber(legacy, 'commissioningCount'), maintenanceCount: legacyNumber(legacy, 'maintenanceCount'), routes: [{ ...system.routes[0], refrigerantLengthM: legacyNumber(legacy, 'routeLengthM'), drainLengthM: legacyNumber(legacy, 'drainLengthM'), wallCoreDrillingCount: legacyNumber(legacy, 'wallCoreDrillingCount'), heightWorkHours: legacyNumber(legacy, 'heightWorkHours') }] }] };
}
export function climateUnitCount(project: ClimateProject): number {
  return project.systems.reduce((sum, system) => sum + system.indoorUnitCount + system.outdoorUnitCount, 0);
}

export function climateRouteLengthM(project: ClimateProject): number {
  return project.systems.flatMap((system) => system.routes).reduce((sum, route) => sum + route.refrigerantLengthM, 0);
}

export function climateHasBillableWork(project: ClimateProject): boolean {
  if (project.inspectionHours > 0) return true;
  return project.systems.some((system) =>
    (system.installationIncluded && (system.indoorUnitCount > 0 || system.outdoorUnitCount > 0))
    || system.additionalRefrigerantKg > 0
    || system.pumpCount > 0
    || system.commissioningCount > 0
    || system.maintenanceCount > 0
    || system.routes.some((route) => route.refrigerantLengthM > 0 || route.drainLengthM > 0 || route.wallCoreDrillingCount > 0 || route.heightWorkHours > 0),
  );
}

export type ClimateIssue = { level: 'critical' | 'warning'; step: 1 | 2 | 3 | 4 | 5; text: string };

export function collectClimateIssues(project: ClimateProject, ru: boolean): ClimateIssue[] {
  const issues: ClimateIssue[] = [];
  if (!project.systems.length) {
    issues.push({ level: 'critical', step: 2, text: ru ? 'Добавьте хотя бы одну систему.' : 'Adăugați cel puțin un sistem.' });
  }
  const empty = project.systems.filter((system) => system.indoorUnitCount + system.outdoorUnitCount <= 0 && system.routes.every((route) => route.refrigerantLengthM <= 0 && route.drainLengthM <= 0));
  if (empty.length) {
    issues.push({
      level: 'warning',
      step: 2,
      text: ru
        ? `Системы без блоков и трасс: ${empty.map((system) => system.name).join(', ')}.`
        : `Sisteme fără unități și trasee: ${empty.map((system) => system.name).join(', ')}.`,
    });
  }
  const blank = project.systems.flatMap((system) => system.routes).filter((route) => route.refrigerantLengthM <= 0 && route.drainLengthM <= 0).length;
  if (blank > 0) {
    issues.push({
      level: 'warning',
      step: 3,
      text: ru ? `Маршруты без длины трассы и дренажа: ${blank}.` : `Trasee fără lungime și drenaj: ${blank}.`,
    });
  }
  if (project.systems.length > 0 && !climateHasBillableWork(project)) {
    issues.push({
      level: 'warning',
      step: 4,
      text: ru ? 'Добавьте блоки, трассу или работы с количеством больше нуля.' : 'Adăugați unități, un traseu sau lucrări cu cantitate mai mare decât zero.',
    });
  }
  return issues;
}

export function climateSectionAdvanceBlock(project: ClimateProject, section: 1 | 2 | 3 | 4 | 5, ru: boolean): string | undefined {
  if (section === 2 && !project.systems.length) {
    return ru ? 'Добавьте хотя бы одну систему.' : 'Adăugați cel puțin un sistem.';
  }
  if (section === 4 && !climateHasBillableWork(project)) {
    return ru ? 'Добавьте блоки или трассу.' : 'Adăugați unități sau un traseu.';
  }
  return undefined;
}

export function climateModules(project: ClimateProject): string[] {
  const modules: string[] = [];
  if (project.inspectionHours > 0 || project.outsideCityKm > 0) modules.push('survey');
  const systems = project.systems;
  if (systems.some((system) => system.routes.some((route) => route.refrigerantLengthM > 0 || route.wallCoreDrillingCount > 0) || system.additionalRefrigerantKg > 0)) modules.push('route');
  if (systems.some((system) => system.installationIncluded && (system.indoorUnitCount > 0 || system.outdoorUnitCount > 0))) modules.push('indoor_outdoor_units');
  if (systems.some((system) => system.routes.some((route) => route.drainLengthM > 0))) modules.push('drain');
  if (systems.some((system) => system.pumpCount > 0)) modules.push('pump');
  if (systems.some((system) => system.routes.some((route) => route.heightWorkHours > 0))) modules.push('height_work');
  if (systems.some((system) => system.commissioningCount > 0)) modules.push('commissioning');
  if (systems.some((system) => system.maintenanceCount > 0)) modules.push('maintenance');
  return modules;
}
