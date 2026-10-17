import type { Locale } from './types';

export type PavingWorkType = 'new' | 'replacement' | 'repair' | 'relaying';
export type PavingUsage = 'pedestrian' | 'car' | 'heavy' | 'mixed';
export type PavingAreaSource = 'measurement' | 'dimensions' | 'project';
export type PavingDocumentStatus = 'unknown' | 'not_required' | 'required_missing' | 'available';
export type PavingModuleKey = 'removal' | 'excavation' | 'geotextile' | 'gravel' | 'sand' | 'concrete_base' | 'borders' | 'paving' | 'steps' | 'drainage' | 'manholes' | 'compaction';

export const PAVING_MODULES: PavingModuleKey[] = ['removal','excavation','geotextile','gravel','sand','concrete_base','borders','paving','steps','drainage','manholes','compaction'];

export const PAVING_MODULE_FIELDS = {
  removal: ['oldPavingRemovalAreaM2','oldConcreteRemovalAreaM2','removalWasteM3'],
  excavation: ['mechanicalExcavationM3','manualExcavationM3','soilHaulageM3','subgradePreparationAreaM2'],
  geotextile: ['geotextileAreaM2'],
  gravel: ['gravelSupplyVolumeM3','gravelCompactionVolumeM3'],
  sand: ['beddingSandVolumeM3','sandScreedingAreaM2'],
  concrete_base: ['concreteBaseFormworkM2','concreteBaseConcreteM3','concreteBaseRebarKg'],
  borders: ['borderLengthM','borderConcreteM3'],
  paving: ['pavementAreaM2','paverSupplyAreaM2','paverCutLengthM'],
  steps: ['stepsLengthM','stepFoundationConcreteM3','stepCount'],
  drainage: ['drainageChannelLengthM','drainOutletCount','drainageConcreteM3'],
  manholes: ['manholeAdjustmentCount','manholeReplacementCount'],
  compaction: ['jointSandAreaM2','finalCompactionAreaM2','cleaningAreaM2','handoverHours'],
} as const satisfies Record<PavingModuleKey, readonly string[]>;

export type PavingQuantityKey = typeof PAVING_MODULE_FIELDS[PavingModuleKey][number];
export type PavingQuantities = Record<PavingQuantityKey, number>;

export type PavingZone = {
  id: string;
  name: string;
  usage: PavingUsage;
  areaSource: PavingAreaSource;
  lengthM: number;
  widthM: number;
  enabledModules: PavingModuleKey[];
  quantities: PavingQuantities;
  paverType: string;
  manufacturer: string;
  model: string;
  thicknessMm: number;
  layingPattern: string;
  confirmedWastePct: number;
  gravelThicknessCm: number;
  gravelSupplyFactor: number;
  sandThicknessCm: number;
  soilCondition: string;
  slopePct: number;
  slopeDirection: string;
  quantitySource: string;
  notes: string;
  /** Last preset clicked for this zone (UI highlight). */
  lastPresetKey?: PavingPresetKey;
  /** Presets applied in merge mode — keeps card highlight when several examples are combined. */
  mergedPresetKeys?: PavingPresetKey[];
};

export type PavingProject = {
  version: 1;
  title: string;
  location: string;
  workType: PavingWorkType;
  locality: string;
  outsideCityKm: number;
  measurementStatus: PavingDocumentStatus;
  specificationStatus: PavingDocumentStatus;
  drainagePlanStatus: PavingDocumentStatus;
  permitStatus: PavingDocumentStatus;
  materialCertificatesIncluded: boolean;
  hiddenWorksRecordsIncluded: boolean;
  photoRecordsIncluded: boolean;
  handoverIncluded: boolean;
  zones: PavingZone[];
};

export function pavingId(prefix = 'paving') {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? `${prefix}-${crypto.randomUUID()}`
    : `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function emptyPavingQuantities(): PavingQuantities {
  return Object.fromEntries(Object.values(PAVING_MODULE_FIELDS).flat().map((key) => [key, 0])) as PavingQuantities;
}

export function createPavingZone(locale: Locale = 'ru', usage: PavingUsage = 'pedestrian'): PavingZone {
  return {
    id: pavingId('paving-zone'),
    name: locale === 'ru' ? 'Новая зона' : 'Zonă nouă',
    usage,
    areaSource: 'measurement',
    lengthM: 0,
    widthM: 0,
    enabledModules: ['paving'],
    quantities: emptyPavingQuantities(),
    paverType: '',
    manufacturer: '',
    model: '',
    thicknessMm: 0,
    layingPattern: '',
    confirmedWastePct: 0,
    gravelThicknessCm: 0,
    gravelSupplyFactor: 0,
    sandThicknessCm: 0,
    soilCondition: '',
    slopePct: 0,
    slopeDirection: '',
    quantitySource: '',
    notes: '',
  };
}

export function createPavingProject(): PavingProject {
  return {
    version: 1,
    title: '',
    location: '',
    workType: 'new',
    locality: '',
    outsideCityKm: 0,
    measurementStatus: 'unknown',
    specificationStatus: 'unknown',
    drainagePlanStatus: 'unknown',
    permitStatus: 'unknown',
    materialCertificatesIncluded: false,
    hiddenWorksRecordsIncluded: false,
    photoRecordsIncluded: false,
    handoverIncluded: false,
    zones: [],
  };
}

function finite(value: unknown, max = 10_000_000): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(0, value)) : 0;
}

function text(value: unknown, max = 240): string {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

export function getPavingProject(value: unknown): PavingProject {
  const fallback = createPavingProject();
  if (!value || typeof value !== 'object' || Array.isArray(value) || (value as { version?: number }).version !== 1) return fallback;
  const source = value as Partial<PavingProject> & { mode?: unknown };
  const { mode: _legacyMode, ...sourceFields } = source;
  void _legacyMode;
  const zones = Array.isArray(sourceFields.zones) ? sourceFields.zones.slice(0, 100).flatMap((raw) => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return [];
    const item = raw as Partial<PavingZone>;
    const quantities = emptyPavingQuantities();
    for (const key of Object.keys(quantities) as PavingQuantityKey[]) quantities[key] = finite(item.quantities?.[key]);
    const usage: PavingUsage = ['pedestrian','car','heavy','mixed'].includes(String(item.usage)) ? item.usage as PavingUsage : 'pedestrian';
    const areaSource: PavingAreaSource = ['measurement','dimensions','project'].includes(String(item.areaSource)) ? item.areaSource as PavingAreaSource : 'measurement';
    const enabledModules = Array.isArray(item.enabledModules) ? item.enabledModules.filter((key): key is PavingModuleKey => PAVING_MODULES.includes(key as PavingModuleKey)) : [];
    return [{
      ...createPavingZone('ru', usage),
      ...item,
      id: text(item.id, 80) || pavingId('paving-zone'),
      name: text(item.name, 120),
      usage,
      areaSource,
      lengthM: finite(item.lengthM, 100_000),
      widthM: finite(item.widthM, 100_000),
      enabledModules,
      quantities,
      paverType: text(item.paverType, 120), manufacturer: text(item.manufacturer, 120), model: text(item.model, 120),
      thicknessMm: finite(item.thicknessMm, 1000), layingPattern: text(item.layingPattern, 120), confirmedWastePct: finite(item.confirmedWastePct, 100),
      gravelThicknessCm: finite(item.gravelThicknessCm, 500), gravelSupplyFactor: finite(item.gravelSupplyFactor, 10), sandThicknessCm: finite(item.sandThicknessCm, 500),
      soilCondition: text(item.soilCondition, 160), slopePct: finite(item.slopePct, 100), slopeDirection: text(item.slopeDirection, 160), quantitySource: text(item.quantitySource, 160), notes: text(item.notes, 240),
    }];
  }) : [];
  const workType: PavingWorkType = ['new','replacement','repair','relaying'].includes(String(sourceFields.workType)) ? sourceFields.workType as PavingWorkType : 'new';
  const status = (value: unknown): PavingDocumentStatus => ['unknown','not_required','required_missing','available'].includes(String(value)) ? value as PavingDocumentStatus : 'unknown';
  return {
    ...fallback,
    ...sourceFields,
    version: 1,
    workType,
    title: text(sourceFields.title, 160), location: text(sourceFields.location, 240), locality: text(sourceFields.locality, 120), outsideCityKm: finite(sourceFields.outsideCityKm, 10_000),
    measurementStatus: status(sourceFields.measurementStatus), specificationStatus: status(sourceFields.specificationStatus), drainagePlanStatus: status(sourceFields.drainagePlanStatus), permitStatus: status(sourceFields.permitStatus),
    materialCertificatesIncluded: sourceFields.materialCertificatesIncluded === true, hiddenWorksRecordsIncluded: sourceFields.hiddenWorksRecordsIncluded === true, photoRecordsIncluded: sourceFields.photoRecordsIncluded === true, handoverIncluded: sourceFields.handoverIncluded === true,
    zones,
  };
}

export function pavingProjectModules(project: PavingProject): PavingModuleKey[] {
  return [...new Set(project.zones.flatMap((zone) => zone.enabledModules))];
}

export function pavingProjectMeasurements(project: PavingProject): PavingQuantities {
  const totals = emptyPavingQuantities();
  for (const zone of project.zones) {
    for (const module of zone.enabledModules) {
      for (const key of PAVING_MODULE_FIELDS[module]) totals[key] = Math.round((totals[key] + zone.quantities[key]) * 100) / 100;
    }
  }
  return totals;
}

/** Keeps old saved estimates editable without introducing any new quantities. */
export type PavingPresetKey =
  | 'pedestrian_allee'
  | 'car_parking'
  | 'full_replacement'
  | 'resurface'
  | 'partial_repair'
  | 'with_drainage';

export const PAVING_PRESETS: Record<PavingPresetKey, readonly PavingModuleKey[]> = {
  pedestrian_allee: ['gravel', 'sand', 'paving', 'compaction'],
  car_parking: ['excavation', 'geotextile', 'gravel', 'sand', 'paving', 'borders', 'compaction'],
  full_replacement: ['removal', 'excavation', 'geotextile', 'gravel', 'sand', 'paving', 'borders', 'drainage', 'compaction'],
  resurface: ['removal', 'sand', 'paving', 'compaction'],
  partial_repair: ['paving', 'sand', 'compaction'],
  with_drainage: ['paving', 'drainage', 'manholes', 'compaction'],
};

export const PAVING_WORK_TYPE_PRESET: Record<PavingWorkType, PavingPresetKey> = {
  new: 'pedestrian_allee',
  replacement: 'full_replacement',
  repair: 'partial_repair',
  relaying: 'resurface',
};

export type PavingPresetApplyMode = 'merge' | 'replace';

export function applyPavingPreset(
  zone: PavingZone,
  key: PavingPresetKey,
  mode: PavingPresetApplyMode = 'merge',
): PavingZone {
  const presetModules = [...PAVING_PRESETS[key]];
  const enabledModules = mode === 'replace'
    ? presetModules
    : [...new Set([...zone.enabledModules, ...presetModules])];
  const mergedPresetKeys = mode === 'replace'
    ? [key]
    : [...new Set([...(zone.mergedPresetKeys ?? []), key])];
  return { ...zone, enabledModules, lastPresetKey: key, mergedPresetKeys };
}

export function clearPavingZonePresetHighlight(zone: PavingZone): PavingZone {
  const { lastPresetKey: _last, mergedPresetKeys: _merged, ...rest } = zone;
  return { ...rest, enabledModules: ['paving'] };
}

export function repeatedPavingQuantities(project: PavingProject): PavingQuantityKey[] {
  const repeated: PavingQuantityKey[] = [];
  const keys = [...new Set(Object.values(PAVING_MODULE_FIELDS).flat())] as PavingQuantityKey[];
  for (const key of keys) {
    const values: number[] = [];
    for (const zone of project.zones) {
      const active = zone.enabledModules.some((module) =>
        (PAVING_MODULE_FIELDS[module] as readonly PavingQuantityKey[]).includes(key),
      );
      if (!active) continue;
      if (zone.quantities[key] > 0) values.push(zone.quantities[key]);
    }
    if (values.length > 1 && values.every((value) => value === values[0])) repeated.push(key);
  }
  return repeated;
}

export function zoneHasConflictingBaseLayers(zone: PavingZone): boolean {
  return zone.enabledModules.includes('concrete_base')
    && (zone.enabledModules.includes('gravel') || zone.enabledModules.includes('sand'));
}

/** Area-based quantity keys that can be copied from confirmed pavement area. */
export const PAVING_AREA_DERIVED_KEYS: Partial<Record<PavingModuleKey, PavingQuantityKey[]>> = {
  geotextile: ['geotextileAreaM2'],
  excavation: ['subgradePreparationAreaM2'],
  compaction: ['jointSandAreaM2', 'finalCompactionAreaM2', 'cleaningAreaM2'],
};

export function pavingHasBillableWork(project: PavingProject): boolean {
  for (const zone of project.zones) {
    for (const module of zone.enabledModules) {
      for (const key of PAVING_MODULE_FIELDS[module]) {
        if (zone.quantities[key] > 0) return true;
      }
    }
  }
  return false;
}

export type PavingIssue = { level: 'critical' | 'warning'; step: 1 | 2 | 3 | 4 | 5; text: string };

export function collectPavingIssues(project: PavingProject, ru: boolean): PavingIssue[] {
  const issues: PavingIssue[] = [];
  if (!project.zones.length) {
    issues.push({ level: 'critical', step: 2, text: ru ? 'Добавьте зону мощения.' : 'Adăugați o zonă de pavaj.' });
  }
  const missingArea = project.zones.filter(
    (zone) => zone.enabledModules.includes('paving') && zone.quantities.pavementAreaM2 <= 0,
  );
  if (missingArea.length) {
    issues.push({
      level: 'warning',
      step: 2,
      text: ru
        ? `Укажите площадь укладки: ${missingArea.map((zone) => zone.name).join(', ')}.`
        : `Indicați suprafața de montaj: ${missingArea.map((zone) => zone.name).join(', ')}.`,
    });
  }
  const noModules = project.zones.filter((zone) => zone.enabledModules.length === 0);
  if (noModules.length) {
    issues.push({
      level: 'warning',
      step: 3,
      text: ru
        ? `Выберите этапы работ или пример: ${noModules.map((zone) => zone.name).join(', ')}.`
        : `Alegeți etapele sau un exemplu: ${noModules.map((zone) => zone.name).join(', ')}.`,
    });
  }
  if (project.zones.length > 0 && !pavingHasBillableWork(project)) {
    issues.push({
      level: 'critical',
      step: 4,
      text: ru ? 'Введите измеренные объёмы хотя бы по одной позиции.' : 'Introduceți cantități măsurate pentru cel puțin o poziție.',
    });
  }
  const conflicting = project.zones.filter(zoneHasConflictingBaseLayers);
  if (conflicting.length) {
    issues.push({
      level: 'warning',
      step: 2,
      text: ru
        ? `Бетонное основание вместе со щебнем/песком: ${conflicting.map((z) => z.name).join(', ')}.`
        : `Pat de beton împreună cu piatră/nisip: ${conflicting.map((z) => z.name).join(', ')}.`,
    });
  }
  const repeated = repeatedPavingQuantities(project);
  if (repeated.length) {
    issues.push({
      level: 'warning',
      step: 4,
      text: ru
        ? `Одинаковые объёмы в нескольких зонах будут суммироваться: ${repeated.join(', ')}.`
        : `Aceleași cantități în mai multe zone se vor însuma: ${repeated.join(', ')}.`,
    });
  }
  if (project.workType === 'new' && project.zones.some((z) => z.enabledModules.includes('removal'))) {
    issues.push({
      level: 'warning',
      step: 1,
      text: ru
        ? 'Сценарий «новое мощение», но включён демонтаж — проверьте или смените сценарий.'
        : 'Scenariu „pavaj nou”, dar demontarea este activă — verificați scenariul.',
    });
  }
  return issues;
}

export function pavingSectionAdvanceBlock(project: PavingProject, section: 1 | 2 | 3 | 4 | 5, ru: boolean): string | undefined {
  if (section === 4 && !pavingHasBillableWork(project)) {
    return ru ? 'Заполните объёмы на шаге «Объёмы и сдача».' : 'Completați cantitățile la pasul „Cantități și predare”.';
  }
  return undefined;
}

export function migrateLegacyPavingProject(diagnostic: Record<string, unknown>, locale: Locale): PavingProject {
  const project = createPavingProject();
  const enabled = Array.isArray(diagnostic.enabledWorkModules)
    ? diagnostic.enabledWorkModules.filter((key): key is PavingModuleKey => typeof key === 'string' && PAVING_MODULES.includes(key as PavingModuleKey))
    : [];
  const hasLegacy = enabled.length > 0 || Object.values(PAVING_MODULE_FIELDS).flat().some((key) => finite(diagnostic[key]) > 0);
  if (!hasLegacy) return project;
  const zone = createPavingZone(locale);
  zone.name = locale === 'ru' ? 'Зона из прежней сметы' : 'Zonă din devizul anterior';
  zone.enabledModules = enabled;
  for (const key of Object.keys(zone.quantities) as PavingQuantityKey[]) zone.quantities[key] = finite(diagnostic[key]);
  project.zones = [zone];
  return project;
}
