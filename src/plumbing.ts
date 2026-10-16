import type { Locale } from './types';

export type PlumbingFixtureType =
  | 'toilet_floor' | 'toilet_wall' | 'bidet' | 'basin' | 'kitchen_sink'
  | 'bath' | 'shower_cabin' | 'shower_tray' | 'mixer' | 'washing_machine'
  | 'dishwasher' | 'boiler' | 'filter' | 'water_meter' | 'pump';
export type PlumbingZoneType = 'bathroom' | 'toilet' | 'kitchen' | 'technical' | 'other';
export type PlumbingRouteSystem = 'cold' | 'hot' | 'recirculation' | 'drain';
export type PlumbingPipeMaterial = 'ppr' | 'pex' | 'multilayer' | 'copper' | 'pvc' | 'pp' | 'other';
export type PlumbingWallMaterial = 'none' | 'brick' | 'concrete' | 'bca' | 'drywall';

export type PlumbingFixture = {
  id: string;
  type: PlumbingFixtureType;
  count: number;
  includeInstallation: boolean;
  includeConnections: boolean;
  includeMixer: boolean;
  complexity: 'standard' | 'complex';
};
export type PlumbingRoute = {
  id: string;
  system: PlumbingRouteSystem;
  material: PlumbingPipeMaterial;
  diameterMm: number;
  lengthM: number;
  demolitionLengthM: number;
  fittingsCount: number;
  installation: 'exposed' | 'concealed';
  wallMaterial: PlumbingWallMaterial;
};
export type PlumbingZone = {
  id: string;
  name: string;
  type: PlumbingZoneType;
  fixtures: PlumbingFixture[];
  routes: PlumbingRoute[];
};
export type PlumbingProject = {
  version: 1;
  mode: 'simple' | 'professional';
  objectType: 'apartment' | 'house' | 'commercial';
  workType: 'new' | 'replacement' | 'repair';
  locality: string;
  outsideCityKm: number;
  waterSource: 'central' | 'well';
  sewerType: 'central' | 'septic';
  hotWaterSource: 'central' | 'boiler' | 'gas_boiler';
  includeTesting: boolean;
  includeFlushing: boolean;
  zones: PlumbingZone[];
};

export const FIXTURE_CONNECTIONS: Record<PlumbingFixtureType, { water: number; drain: number; mixer: boolean }> = {
  toilet_floor: { water: 1, drain: 1, mixer: false }, toilet_wall: { water: 1, drain: 1, mixer: false },
  bidet: { water: 2, drain: 1, mixer: true }, basin: { water: 2, drain: 1, mixer: true },
  kitchen_sink: { water: 2, drain: 1, mixer: true }, bath: { water: 2, drain: 1, mixer: true },
  shower_cabin: { water: 2, drain: 1, mixer: true }, shower_tray: { water: 2, drain: 1, mixer: true },
  mixer: { water: 0, drain: 0, mixer: false }, washing_machine: { water: 1, drain: 1, mixer: false },
  dishwasher: { water: 1, drain: 1, mixer: false }, boiler: { water: 2, drain: 0, mixer: false },
  filter: { water: 1, drain: 0, mixer: false }, water_meter: { water: 1, drain: 0, mixer: false },
  pump: { water: 1, drain: 0, mixer: false },
};

export function plumbingId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `${prefix}-${crypto.randomUUID()}`;
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createPlumbingProject(locale: Locale): PlumbingProject {
  return {
    version: 1, mode: 'simple', objectType: 'apartment', workType: 'replacement', locality: 'Chișinău',
    outsideCityKm: 0, waterSource: 'central', sewerType: 'central', hotWaterSource: 'central',
    includeTesting: true, includeFlushing: false,
    zones: [{ id: plumbingId('zone'), name: locale === 'ru' ? 'Ванная' : 'Baie', type: 'bathroom', fixtures: [], routes: [] }],
  };
}

export function getPlumbingProject(value: unknown, locale: Locale): PlumbingProject {
  if (!value || typeof value !== 'object' || Array.isArray(value) || (value as { version?: number }).version !== 1) {
    return createPlumbingProject(locale);
  }
  return value as PlumbingProject;
}

export function plumbingFixtureCount(project: PlumbingProject): number {
  return project.zones.reduce((sum, zone) => sum + zone.fixtures.reduce((inner, item) => inner + item.count, 0), 0);
}

export function plumbingRouteLengthM(project: PlumbingProject): number {
  return project.zones.reduce((sum, zone) => sum + zone.routes.reduce((inner, item) => inner + item.lengthM, 0), 0);
}

export function plumbingDemolitionLengthM(project: PlumbingProject): number {
  return project.zones.reduce((sum, zone) => sum + zone.routes.reduce((inner, item) => inner + item.demolitionLengthM, 0), 0);
}

export function plumbingHasBillableWork(project: PlumbingProject): boolean {
  const fixtures = project.zones.flatMap((zone) => zone.fixtures);
  const routes = project.zones.flatMap((zone) => zone.routes);
  return fixtures.some((item) => item.count > 0 && (item.includeInstallation || item.includeConnections || item.includeMixer))
    || routes.some((item) => item.lengthM > 0 || item.demolitionLengthM > 0 || item.fittingsCount > 0);
}

export type PlumbingIssue = { level: 'critical' | 'warning'; step: 1 | 2 | 3 | 4 | 5; text: string };

export function collectPlumbingIssues(project: PlumbingProject, ru: boolean): PlumbingIssue[] {
  const issues: PlumbingIssue[] = [];
  if (!project.zones.length) {
    issues.push({ level: 'critical', step: 2, text: ru ? 'Добавьте хотя бы одно помещение.' : 'Adăugați cel puțin o încăpere.' });
  }
  const empty = project.zones.filter((zone) => zone.fixtures.length === 0 && zone.routes.length === 0);
  if (empty.length) {
    issues.push({
      level: 'warning',
      step: 2,
      text: ru
        ? `Помещения без приборов и трасс: ${empty.map((zone) => zone.name).join(', ')}.`
        : `Încăperi fără obiecte și trasee: ${empty.map((zone) => zone.name).join(', ')}.`,
    });
  }
  const points = project.zones.flatMap((zone) => zone.fixtures).some((item) => item.includeConnections && item.count > 0);
  if (points && plumbingRouteLengthM(project) <= 0) {
    issues.push({
      level: 'warning',
      step: 3,
      text: ru ? 'Есть приборы, а длина трасс всё ещё 0.' : 'Sunt obiecte, dar lungimea traseelor este încă 0.',
    });
  }
  const blank = project.zones.flatMap((zone) => zone.routes).filter((item) => item.lengthM <= 0).length;
  if (blank > 0) {
    issues.push({
      level: 'warning',
      step: 3,
      text: ru ? `Трассы без длины: ${blank}.` : `Trasee fără lungime: ${blank}.`,
    });
  }
  if (project.zones.length > 0 && !plumbingHasBillableWork(project)) {
    issues.push({
      level: 'warning',
      step: 4,
      text: ru ? 'Добавьте приборы или трассу с длиной больше нуля.' : 'Adăugați obiecte sau un traseu cu lungime mai mare decât zero.',
    });
  }
  return issues;
}

export function plumbingSectionAdvanceBlock(project: PlumbingProject, section: 1 | 2 | 3 | 4 | 5, ru: boolean): string | undefined {
  if (section === 2 && !project.zones.length) {
    return ru ? 'Добавьте хотя бы одно помещение.' : 'Adăugați cel puțin o încăpere.';
  }
  if (section === 4 && !plumbingHasBillableWork(project)) {
    return ru ? 'Добавьте приборы или трассу.' : 'Adăugați obiecte sau un traseu.';
  }
  return undefined;
}

export function plumbingModules(project: PlumbingProject): string[] {
  const fixtures = project.zones.flatMap((zone) => zone.fixtures);
  const routes = project.zones.flatMap((zone) => zone.routes);
  const modules = new Set<string>();
  if (routes.some((route) => route.system !== 'drain') || fixtures.some((item) => item.includeConnections && FIXTURE_CONNECTIONS[item.type].water > 0)) modules.add('water_pipes');
  if (routes.some((route) => route.system === 'drain') || fixtures.some((item) => item.includeConnections && FIXTURE_CONNECTIONS[item.type].drain > 0)) modules.add('drain');
  if (fixtures.some((item) => item.includeInstallation && item.type !== 'boiler')) modules.add('sanitary_objects');
  if (fixtures.some((item) => item.includeInstallation && item.type === 'boiler')) modules.add('boiler');
  if (routes.some((route) => route.installation === 'concealed' && route.wallMaterial !== 'none')) modules.add('wall_chasing');
  if (project.includeTesting) modules.add('testing');
  return [...modules];
}

export function createFixture(type: PlumbingFixtureType): PlumbingFixture {
  return {
    id: plumbingId('fixture'), type, count: 1, includeInstallation: true, includeConnections: true,
    includeMixer: FIXTURE_CONNECTIONS[type].mixer, complexity: 'standard',
  };
}

export function createRoute(system: PlumbingRouteSystem): PlumbingRoute {
  const drain = system === 'drain';
  return {
    id: plumbingId('route'), system, material: drain ? 'pvc' : 'ppr', diameterMm: drain ? 50 : 20,
    lengthM: 0, demolitionLengthM: 0, fittingsCount: 0, installation: 'exposed', wallMaterial: 'none',
  };
}

export const PLUMBING_LABELS = {
  ru: {
    fixtures: { toilet_floor: 'Напольный унитаз', toilet_wall: 'Подвесной WC с инсталляцией', bidet: 'Биде', basin: 'Умывальник', kitchen_sink: 'Кухонная мойка', bath: 'Ванна', shower_cabin: 'Душевая кабина', shower_tray: 'Поддон / walk-in душ', mixer: 'Отдельный смеситель', washing_machine: 'Стиральная машина', dishwasher: 'Посудомоечная машина', boiler: 'Электрический бойлер', filter: 'Система фильтрации', water_meter: 'Счётчик воды', pump: 'Насос / гидрофор' },
    zones: { bathroom: 'Ванная', toilet: 'Туалет', kitchen: 'Кухня', technical: 'Техническое помещение', other: 'Другое' },
    systems: { cold: 'Холодная вода', hot: 'Горячая вода', recirculation: 'Рециркуляция', drain: 'Канализация' },
  },
  ro: {
    fixtures: { toilet_floor: 'WC pe pardoseală', toilet_wall: 'WC suspendat cu instalație', bidet: 'Bideu', basin: 'Lavoar', kitchen_sink: 'Chiuvetă bucătărie', bath: 'Cadă', shower_cabin: 'Cabină de duș', shower_tray: 'Cădiță / duș walk-in', mixer: 'Baterie separată', washing_machine: 'Mașină de spălat rufe', dishwasher: 'Mașină de spălat vase', boiler: 'Boiler electric', filter: 'Sistem filtrare', water_meter: 'Contor de apă', pump: 'Pompă / hidrofor' },
    zones: { bathroom: 'Baie', toilet: 'Toaletă', kitchen: 'Bucătărie', technical: 'Încăpere tehnică', other: 'Altă zonă' },
    systems: { cold: 'Apă rece', hot: 'Apă caldă', recirculation: 'Recirculare', drain: 'Canalizare' },
  },
} as const;
