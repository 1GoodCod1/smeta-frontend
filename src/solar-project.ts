import type { EstimateResult, Locale } from './types';

export type SolarMode = 'lite' | 'pro';
export type SolarConnectionMode = 'grid' | 'hybrid' | 'off_grid';
export type SolarArchitecture = 'string' | 'string_optimizers' | 'microinverter';
export type SolarConsumerType = 'household' | 'business' | 'public';
export type SolarDso = 'premier' | 'red_nord' | 'other';
export type SolarPhase = 'unknown' | 'single' | 'three';
export type SolarMountingType = 'pitched_roof' | 'flat_roof' | 'ground' | 'carport' | 'bipv' | 'floating';
export type SolarDocumentStatus = 'unknown' | 'not_required' | 'required_missing' | 'submitted' | 'available';
export type SolarCurrency = 'MDL' | 'EUR' | 'USD' | 'RON';
export type SolarRouteKind = 'dc' | 'ac' | 'grounding' | 'communication';
export type SolarProtectionSide = 'dc' | 'ac' | 'grounding' | 'fire';
export type SolarResourceType = 'labor' | 'material' | 'equipment' | 'subcontract';
export type SolarWorkPhase = 'survey' | 'design' | 'permits' | 'mounting' | 'grid' | 'monitoring' | 'commissioning' | 'handover' | 'logistics' | 'other';
export type SolarUnit = 'pcs' | 'm' | 'm2' | 'kg' | 'hours' | 'days' | 'trip' | 'set' | 'lump';

export type SolarZone = {
  id: string; name: string; mountingType: SolarMountingType; usableAreaM2: number;
  tiltDeg: number; azimuthDeg: number; shadingPct: number; roofCovering: string;
  structureConfirmed: boolean; fireAccessConfirmed: boolean; waterproofingConfirmed: boolean;
  railLengthM: number; anchorCount: number; ballastKg: number; notes: string;
  railMaterialUnitPriceMdl: number; railLaborUnitPriceMdl: number;
  anchorMaterialUnitPriceMdl: number; anchorLaborUnitPriceMdl: number;
  ballastMaterialUnitPriceMdl: number;
};

export type SolarPanel = {
  id: string; zoneId: string; manufacturer: string; model: string; count: number; powerW: number;
  vocV: number; vmpV: number; iscA: number; impA: number; tempCoeffVocPctC: number; tempCoeffVmpPctC: number;
  bifacial: boolean; supplyUnitPriceMdl: number; installationUnitPriceMdl: number;
  supplier: string; quoteDate: string; priceSource: string; sourceCurrency: SolarCurrency;
  sourceUnitPrice: number; sourceExchangeRate: number; warrantyYears: number; documentsConfirmed: boolean;
};

export type SolarInverter = {
  id: string; kind: 'string' | 'hybrid' | 'microinverter'; manufacturer: string; model: string; count: number;
  acPowerKw: number; maxDcVoltageV: number; mpptMinV: number; mpptMaxV: number;
  maxInputCurrentA: number; mpptCount: number; inputsPerMppt: number; phases: SolarPhase;
  supplyUnitPriceMdl: number; installationUnitPriceMdl: number; supplier: string; quoteDate: string;
  priceSource: string; sourceCurrency: SolarCurrency; sourceUnitPrice: number; sourceExchangeRate: number;
  warrantyYears: number; gridCodeConfirmed: boolean; documentsConfirmed: boolean;
};

export type SolarBattery = {
  id: string; manufacturer: string; model: string; chemistry: string; count: number;
  nominalCapacityKwh: number; usableCapacityKwh: number; chargePowerKw: number; dischargePowerKw: number;
  bmsIncluded: boolean; backupIncluded: boolean; indoor: boolean; ipRating: string;
  supplyUnitPriceMdl: number; installationUnitPriceMdl: number; supplier: string; quoteDate: string;
  priceSource: string; warrantyYears: number; compatibleWithInverter: boolean;
};

export type SolarString = {
  id: string; name: string; panelId: string; inverterId: string; zoneId: string;
  panelCount: number; mpptNumber: number; parallelStrings: number; minDesignTempC: number; maxCellTempC: number;
};

export type SolarRoute = {
  id: string; name: string; kind: SolarRouteKind; lengthM: number; conductorMaterial: 'copper' | 'aluminium';
  sectionMm2: number; cores: number; designCurrentA: number; voltageDropPct: number; installationMethod: string;
  materialUnitPriceMdl: number; laborUnitPriceMdl: number;
};

export type SolarProtection = {
  id: string; name: string; side: SolarProtectionSide; protectionType: string; rating: string;
  count: number; materialUnitPriceMdl: number; installationUnitPriceMdl: number;
};

export type SolarOptimizer = {
  id: string; panelId: string; zoneId: string; manufacturer: string; model: string; count: number;
  supplyUnitPriceMdl: number; installationUnitPriceMdl: number;
};

export type SolarWorkItem = {
  id: string; phase: SolarWorkPhase; name: string; resourceType: SolarResourceType; unit: SolarUnit;
  quantity: number; unitPriceMdl: number; supplier: string; quoteDate: string; acceptanceCriteria: string;
};

export type SolarMilestone = { id: string; name: string; paymentPct: number; durationDays: number; acceptance: string };

export type SolarProject = {
  version: 1; mode: SolarMode; title: string; location: string; consumerType: SolarConsumerType;
  dso: SolarDso; connectionMode: SolarConnectionMode; architecture: SolarArchitecture; phases: SolarPhase;
  contractedPowerKw: number; requestedExportKw: number; annualConsumptionKwh: number; targetPowerKwp: number;
  quoteValidDays: number; warrantyMonths: number; totalDurationDays: number;
  gridApplicationStatus: SolarDocumentStatus; connectionNoticeStatus: SolarDocumentStatus;
  electricalProjectStatus: SolarDocumentStatus; coordinationStatus: SolarDocumentStatus;
  structuralAssessmentStatus: SolarDocumentStatus; supplierContractStatus: SolarDocumentStatus;
  commissioningStatus: SolarDocumentStatus;
  shadingReviewed: boolean; fireSafetyReviewed: boolean; fallProtectionIncluded: boolean;
  lightningProtectionReviewed: boolean; groundingMeasured: boolean; antiIslandingConfirmed: boolean;
  labelsIncluded: boolean; testReportIncluded: boolean; asBuiltIncluded: boolean;
  warrantiesIncluded: boolean; monitoringHandoverIncluded: boolean;
  zones: SolarZone[]; panels: SolarPanel[]; inverters: SolarInverter[]; batteries: SolarBattery[];
  optimizers: SolarOptimizer[]; strings: SolarString[]; routes: SolarRoute[]; protections: SolarProtection[];
  workItems: SolarWorkItem[]; milestones: SolarMilestone[];
};

export type SolarOsdChecklistStep = {
  order: number;
  field: keyof Pick<SolarProject,
    'gridApplicationStatus' | 'connectionNoticeStatus' | 'electricalProjectStatus'
    | 'coordinationStatus' | 'structuralAssessmentStatus' | 'supplierContractStatus' | 'commissioningStatus'>;
  ru: string;
  ro: string;
};

export const SOLAR_OSD_CHECKLIST: SolarOsdChecklistStep[] = [
  { order: 1, field: 'gridApplicationStatus', ru: 'Заявление / cerere către OSD', ro: 'Cerere către operatorul de rețea (OSD)' },
  { order: 2, field: 'electricalProjectStatus', ru: 'Проект электроустановки', ro: 'Proiect al instalației electrice' },
  { order: 3, field: 'coordinationStatus', ru: 'Согласование проекта', ro: 'Coordonarea proiectului' },
  { order: 4, field: 'connectionNoticeStatus', ru: 'Aviz de racordare', ro: 'Aviz de racordare' },
  { order: 5, field: 'structuralAssessmentStatus', ru: 'Оценка несущей конструкции', ro: 'Evaluarea structurii portante' },
  { order: 6, field: 'supplierContractStatus', ru: 'Договор prosumator / furnizor', ro: 'Contract prosumator / furnizor energie' },
  { order: 7, field: 'commissioningStatus', ru: 'PVRT / ввод в эксплуатацию', ro: 'PVRT / punere în funcțiune' },
];

export const solarId = (prefix: string) => typeof crypto !== 'undefined' && 'randomUUID' in crypto
  ? `${prefix}-${crypto.randomUUID()}` : `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function createSolarZone(locale: Locale = 'ru'): SolarZone {
  return {
    id: solarId('zone'), name: locale === 'ru' ? 'Зона 1' : 'Zona 1', mountingType: 'pitched_roof', usableAreaM2: 0,
    tiltDeg: 0, azimuthDeg: 180, shadingPct: 0, roofCovering: '', structureConfirmed: false, fireAccessConfirmed: false,
    waterproofingConfirmed: false, railLengthM: 0, anchorCount: 0, ballastKg: 0, notes: '',
    railMaterialUnitPriceMdl: 0, railLaborUnitPriceMdl: 0, anchorMaterialUnitPriceMdl: 0, anchorLaborUnitPriceMdl: 0,
    ballastMaterialUnitPriceMdl: 0,
  };
}
export function createSolarPanel(zoneId = ''): SolarPanel {
  return { id: solarId('panel'), zoneId, manufacturer: '', model: '', count: 0, powerW: 0, vocV: 0, vmpV: 0, iscA: 0, impA: 0, tempCoeffVocPctC: 0, tempCoeffVmpPctC: 0, bifacial: false, supplyUnitPriceMdl: 0, installationUnitPriceMdl: 0, supplier: '', quoteDate: '', priceSource: 'unknown', sourceCurrency: 'MDL', sourceUnitPrice: 0, sourceExchangeRate: 1, warrantyYears: 0, documentsConfirmed: false };
}
export function createSolarInverter(kind: SolarInverter['kind'] = 'string'): SolarInverter {
  return { id: solarId('inverter'), kind, manufacturer: '', model: '', count: 1, acPowerKw: 0, maxDcVoltageV: 0, mpptMinV: 0, mpptMaxV: 0, maxInputCurrentA: 0, mpptCount: 0, inputsPerMppt: 0, phases: 'unknown', supplyUnitPriceMdl: 0, installationUnitPriceMdl: 0, supplier: '', quoteDate: '', priceSource: 'unknown', sourceCurrency: 'MDL', sourceUnitPrice: 0, sourceExchangeRate: 1, warrantyYears: 0, gridCodeConfirmed: false, documentsConfirmed: false };
}
export function createSolarBattery(): SolarBattery {
  return { id: solarId('battery'), manufacturer: '', model: '', chemistry: 'LFP', count: 1, nominalCapacityKwh: 0, usableCapacityKwh: 0, chargePowerKw: 0, dischargePowerKw: 0, bmsIncluded: false, backupIncluded: false, indoor: true, ipRating: '', supplyUnitPriceMdl: 0, installationUnitPriceMdl: 0, supplier: '', quoteDate: '', priceSource: 'unknown', warrantyYears: 0, compatibleWithInverter: false };
}
export function createSolarString(panelId = '', inverterId = '', zoneId = '', locale: Locale = 'ru'): SolarString {
  return { id: solarId('string'), name: locale === 'ru' ? 'Строка DC' : 'String DC', panelId, inverterId, zoneId, panelCount: 0, mpptNumber: 1, parallelStrings: 1, minDesignTempC: -20, maxCellTempC: 70 };
}
export function createSolarRoute(kind: SolarRouteKind = 'dc', locale: Locale = 'ru'): SolarRoute {
  const labels = locale === 'ru' ? { dc: 'Трасса DC', ac: 'Трасса AC', grounding: 'Заземление', communication: 'Связь / мониторинг' } : { dc: 'Traseu DC', ac: 'Traseu AC', grounding: 'Împământare', communication: 'Comunicație / monitorizare' };
  return { id: solarId('route'), name: labels[kind], kind, lengthM: 0, conductorMaterial: 'copper', sectionMm2: 0, cores: kind === 'ac' ? 3 : 2, designCurrentA: 0, voltageDropPct: 0, installationMethod: '', materialUnitPriceMdl: 0, laborUnitPriceMdl: 0 };
}
export function createSolarProtection(side: SolarProtectionSide = 'dc', locale: Locale = 'ru'): SolarProtection {
  return { id: solarId('protection'), name: locale === 'ru' ? 'Устройство защиты' : 'Dispozitiv de protecție', side, protectionType: '', rating: '', count: 1, materialUnitPriceMdl: 0, installationUnitPriceMdl: 0 };
}
export function createSolarOptimizer(panelId = '', zoneId = '', locale: Locale = 'ru'): SolarOptimizer {
  return {
    id: solarId('optimizer'), panelId, zoneId,
    manufacturer: '', model: '', count: 0,
    supplyUnitPriceMdl: 0, installationUnitPriceMdl: 0,
  };
}
export function createSolarWorkItem(phase: SolarWorkPhase = 'other', locale: Locale = 'ru'): SolarWorkItem {
  const names: Record<SolarWorkPhase, [string, string]> = { survey: ['Обследование объекта', 'Inspectarea obiectului'], design: ['Проектирование', 'Proiectare'], permits: ['Документы и согласования', 'Documente și coordonări'], mounting: ['Монтажная конструкция', 'Structură de montaj'], grid: ['Работы по подключению', 'Lucrări de racordare'], monitoring: ['Мониторинг', 'Monitorizare'], commissioning: ['Испытания и пуск', 'Testare și punere în funcțiune'], handover: ['Документация и сдача', 'Documentație și predare'], logistics: ['Доставка и подъём', 'Livrare și ridicare'], other: ['Дополнительная позиция', 'Poziție suplimentară'] };
  return { id: solarId('work'), phase, name: names[phase][locale === 'ru' ? 0 : 1], resourceType: ['logistics', 'grid'].includes(phase) ? 'subcontract' : 'labor', unit: phase === 'survey' || phase === 'design' || phase === 'commissioning' ? 'hours' : 'lump', quantity: 1, unitPriceMdl: 0, supplier: '', quoteDate: '', acceptanceCriteria: '' };
}
export function createSolarMilestone(): SolarMilestone { return { id: solarId('milestone'), name: '', paymentPct: 0, durationDays: 0, acceptance: '' }; }

export function createSolarProject(): SolarProject {
  return { version: 1, mode: 'lite', title: '', location: '', consumerType: 'household', dso: 'premier', connectionMode: 'grid', architecture: 'string', phases: 'unknown', contractedPowerKw: 0, requestedExportKw: 0, annualConsumptionKwh: 0, targetPowerKwp: 0, quoteValidDays: 7, warrantyMonths: 0, totalDurationDays: 0, gridApplicationStatus: 'unknown', connectionNoticeStatus: 'unknown', electricalProjectStatus: 'unknown', coordinationStatus: 'unknown', structuralAssessmentStatus: 'unknown', supplierContractStatus: 'unknown', commissioningStatus: 'unknown', shadingReviewed: false, fireSafetyReviewed: false, fallProtectionIncluded: false, lightningProtectionReviewed: false, groundingMeasured: false, antiIslandingConfirmed: false, labelsIncluded: false, testReportIncluded: false, asBuiltIncluded: false, warrantiesIncluded: false, monitoringHandoverIncluded: false, zones: [], panels: [], inverters: [], batteries: [], optimizers: [], strings: [], routes: [], protections: [], workItems: [], milestones: [] };
}

const list = <T>(value: unknown, factory: () => T): T[] => Array.isArray(value) ? value.filter((item) => item && typeof item === 'object' && !Array.isArray(item)).map((item) => ({ ...factory(), ...(item as Partial<T>) })) : [];
export function getSolarProject(value: unknown): SolarProject {
  const base = createSolarProject();
  if (!value || typeof value !== 'object' || Array.isArray(value) || (value as { version?: number }).version !== 1) return base;
  const source = value as Partial<SolarProject>;
  return {
    ...base, ...source, version: 1,
    zones: list(source.zones, () => createSolarZone()),
    panels: list(source.panels, () => createSolarPanel()),
    inverters: list(source.inverters, () => createSolarInverter()),
    batteries: list(source.batteries, createSolarBattery),
    optimizers: list(source.optimizers, () => createSolarOptimizer()),
    strings: list(source.strings, () => createSolarString()),
    routes: list(source.routes, () => createSolarRoute()),
    protections: list(source.protections, () => createSolarProtection()),
    workItems: list(source.workItems, () => createSolarWorkItem()),
    milestones: list(source.milestones, createSolarMilestone),
  };
}

const n = (diagnostic: Record<string, unknown>, key: string) => typeof diagnostic[key] === 'number' && Number.isFinite(diagnostic[key]) ? Math.max(0, diagnostic[key] as number) : 0;
export function migrateLegacySolarProject(diagnostic: Record<string, unknown>, locale: Locale): SolarProject {
  const project = createSolarProject();
  const zone = createSolarZone(locale); zone.railLengthM = n(diagnostic, 'mountingRailLengthM'); zone.anchorCount = n(diagnostic, 'roofAnchorCount');
  if (zone.railLengthM || zone.anchorCount || n(diagnostic, 'ballastSupportCount')) project.zones.push(zone);
  const panelCount = n(diagnostic, 'panelCount');
  if (panelCount || n(diagnostic, 'solarPanelSupplyCost')) { const item = createSolarPanel(zone.id); item.count = panelCount; item.supplyUnitPriceMdl = panelCount ? n(diagnostic, 'solarPanelSupplyCost') / panelCount : 0; project.panels.push(item); }
  const inverterCount = n(diagnostic, 'stringInverterCount') + n(diagnostic, 'hybridInverterCount') + n(diagnostic, 'microinverterCount');
  if (inverterCount || n(diagnostic, 'inverterSupplyCost')) { const kind: SolarInverter['kind'] = n(diagnostic, 'microinverterCount') ? 'microinverter' : n(diagnostic, 'hybridInverterCount') ? 'hybrid' : 'string'; const item = createSolarInverter(kind); item.count = inverterCount || 1; item.supplyUnitPriceMdl = item.count ? n(diagnostic, 'inverterSupplyCost') / item.count : 0; project.inverters.push(item); project.architecture = kind === 'microinverter' ? 'microinverter' : 'string'; project.connectionMode = kind === 'hybrid' ? 'hybrid' : 'grid'; }
  const batteryCount = n(diagnostic, 'batteryModuleCount');
  if (batteryCount || n(diagnostic, 'batterySupplyCost')) { const item = createSolarBattery(); item.count = batteryCount || 1; item.usableCapacityKwh = n(diagnostic, 'batteryCapacityKwh') / item.count; item.supplyUnitPriceMdl = n(diagnostic, 'batterySupplyCost') / item.count; project.batteries.push(item); project.connectionMode = 'hybrid'; }
  if (n(diagnostic, 'dcCableLengthM')) { const item = createSolarRoute('dc', locale); item.lengthM = n(diagnostic, 'dcCableLengthM'); project.routes.push(item); }
  if (n(diagnostic, 'acCableLengthM')) { const item = createSolarRoute('ac', locale); item.lengthM = n(diagnostic, 'acCableLengthM'); project.routes.push(item); }
  const legacyWorks: Array<[SolarWorkPhase, string, string]> = [['survey','surveyHours','roofInspectionHours'],['design','designHours','singleLineDiagramCount'],['permits','permitApplicationCount','gridFileCount'],['commissioning','electricalTestHours','commissioningHours'],['handover','documentationSetCount','trainingHours'],['logistics','transportTripCount','craneHours']];
  for (const [phase, a, b] of legacyWorks) { const quantity = n(diagnostic, a) + n(diagnostic, b); if (quantity > 0) { const item = createSolarWorkItem(phase, locale); item.quantity = quantity; item.unit = 'hours'; project.workItems.push(item); } }
  project.totalDurationDays = n(diagnostic, 'customDurationDays');
  return project;
}

const r2 = (value: number) => Math.round(value * 100) / 100;
export const solarDcPowerKwp = (project: SolarProject) => r2(project.panels.reduce((sum, item) => sum + item.count * item.powerW / 1000, 0));
export const solarAcPowerKw = (project: SolarProject) => r2(project.inverters.reduce((sum, item) => sum + item.count * item.acPowerKw, 0));
export const solarBatteryUsableKwh = (project: SolarProject) => r2(project.batteries.reduce((sum, item) => sum + item.count * item.usableCapacityKwh, 0));
export function solarZoneMountingTotals(project: SolarProject) {
  let labor = 0;
  let material = 0;
  for (const zone of project.zones) {
    if (zone.railLengthM > 0) {
      material += zone.railLengthM * zone.railMaterialUnitPriceMdl;
      labor += zone.railLengthM * zone.railLaborUnitPriceMdl;
    }
    if (zone.anchorCount > 0) {
      material += zone.anchorCount * zone.anchorMaterialUnitPriceMdl;
      labor += zone.anchorCount * zone.anchorLaborUnitPriceMdl;
    }
    if (zone.ballastKg > 0) material += zone.ballastKg * zone.ballastMaterialUnitPriceMdl;
  }
  return { labor: r2(labor), material: r2(material), total: r2(labor + material) };
}

export function solarProjectCostBreakdown(project: SolarProject) {
  const panels = r2(project.panels.reduce((sum, item) => sum + item.count * (item.supplyUnitPriceMdl + item.installationUnitPriceMdl), 0));
  const inverters = r2(project.inverters.reduce((sum, item) => sum + item.count * (item.supplyUnitPriceMdl + item.installationUnitPriceMdl), 0));
  const batteries = r2(project.batteries.reduce((sum, item) => sum + item.count * (item.supplyUnitPriceMdl + item.installationUnitPriceMdl), 0));
  const optimizers = r2(project.optimizers.reduce((sum, item) => sum + item.count * (item.supplyUnitPriceMdl + item.installationUnitPriceMdl), 0));
  const routes = r2(project.routes.reduce((sum, item) => sum + item.lengthM * (item.materialUnitPriceMdl + item.laborUnitPriceMdl), 0));
  const protections = r2(project.protections.reduce((sum, item) => sum + item.count * (item.materialUnitPriceMdl + item.installationUnitPriceMdl), 0));
  const work = r2(project.workItems.reduce((sum, item) => sum + item.quantity * item.unitPriceMdl, 0));
  const mounting = solarZoneMountingTotals(project).total;
  const equipment = r2(panels + inverters + batteries + optimizers);
  const electrical = r2(routes + protections);
  return { panels, inverters, batteries, optimizers, routes, protections, work, mounting, equipment, electrical, total: r2(equipment + electrical + work + mounting) };
}

export const solarProjectTotal = (project: SolarProject) => solarProjectCostBreakdown(project).total;

const LEGACY_SOLAR_DIAGNOSTIC_KEYS = [
  'panelCount', 'solarPanelSupplyCost', 'stringInverterCount', 'hybridInverterCount', 'microinverterCount',
  'inverterSupplyCost', 'batteryModuleCount', 'batteryCapacityKwh', 'batterySupplyCost', 'dcCableLengthM',
  'acCableLengthM', 'mountingRailLengthM', 'roofAnchorCount', 'ballastSupportCount', 'surveyHours',
  'roofInspectionHours', 'designHours', 'singleLineDiagramCount', 'permitApplicationCount', 'gridFileCount',
  'electricalTestHours', 'commissioningHours', 'documentationSetCount', 'trainingHours', 'transportTripCount',
  'craneHours', 'customDurationDays',
] as const;

function legacySolarDiagnosticNumber(diagnostic: Record<string, unknown>, key: string): number {
  const value = diagnostic[key];
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
}

export function hasLegacySolarDiagnostic(diagnostic: Record<string, unknown>): boolean {
  if (diagnostic.solarProject) return false;
  const enabled = diagnostic.enabledWorkModules;
  if (Array.isArray(enabled) && enabled.some((item) => typeof item === 'string' && item.length > 0)) return true;
  return LEGACY_SOLAR_DIAGNOSTIC_KEYS.some((key) => legacySolarDiagnosticNumber(diagnostic, key) > 0);
}

export function resolveSolarProject(diagnostic: Record<string, unknown>, locale: Locale): SolarProject {
  if (diagnostic.solarProject) return getSolarProject(diagnostic.solarProject);
  if (hasLegacySolarDiagnostic(diagnostic)) return migrateLegacySolarProject(diagnostic, locale);
  return createSolarProject();
}

/** Composition row count (equipment + routes + works). */
export function solarCompositionRowCount(project: SolarProject): number {
  return (
    project.panels.length
    + project.inverters.length
    + project.batteries.length
    + project.optimizers.length
    + project.routes.length
    + project.protections.length
    + project.workItems.length
  );
}

export function solarResourceLineCounts(project: SolarProject) {
  const workLabor = project.workItems.filter((item) => item.resourceType === 'labor').length;
  const workMaterial = project.workItems.filter((item) => item.resourceType === 'material' || item.resourceType === 'equipment').length;
  const workSub = project.workItems.filter((item) => item.resourceType === 'subcontract').length;
  return {
    equipment: project.panels.length + project.inverters.length + project.batteries.length + project.optimizers.length,
    routes: project.routes.length,
    protections: project.protections.length,
    workLabor,
    workMaterial,
    workSubcontract: workSub,
  };
}

export function solarTotals(project: SolarProject) {
  let labor = 0;
  let material = 0;
  let items = 0;
  const addEquipment = (count: number, supply: number, install: number) => {
    if (count <= 0) return;
    items += 1;
    material += count * supply;
    labor += count * install;
  };
  project.panels.forEach((item) => addEquipment(item.count, item.supplyUnitPriceMdl, item.installationUnitPriceMdl));
  project.inverters.forEach((item) => addEquipment(item.count, item.supplyUnitPriceMdl, item.installationUnitPriceMdl));
  project.batteries.forEach((item) => addEquipment(item.count, item.supplyUnitPriceMdl, item.installationUnitPriceMdl));
  project.optimizers.forEach((item) => addEquipment(item.count, item.supplyUnitPriceMdl, item.installationUnitPriceMdl));
  project.routes.forEach((item) => {
    if (item.lengthM <= 0) return;
    items += 1;
    material += item.lengthM * item.materialUnitPriceMdl;
    labor += item.lengthM * item.laborUnitPriceMdl;
  });
  project.protections.forEach((item) => addEquipment(item.count, item.materialUnitPriceMdl, item.installationUnitPriceMdl));
  project.workItems.forEach((item) => {
    if (item.quantity <= 0) return;
    items += 1;
    const sum = item.quantity * item.unitPriceMdl;
    if (item.resourceType === 'material' || item.resourceType === 'equipment') material += sum;
    else labor += sum;
  });
  const zoneMount = solarZoneMountingTotals(project);
  labor += zoneMount.labor;
  material += zoneMount.material;
  if (zoneMount.total > 0) items += 1;
  return { labor: r2(labor), material: r2(material), total: r2(labor + material), items };
}

export function solarTotalsFromResult(result: EstimateResult | null | undefined) {
  if (!result?.totals) return null;
  const split = result.resourceTotals;
  const hasSplit = Boolean(split && ((split.equipment ?? 0) > 0 || (split.subcontract ?? 0) > 0));
  if (hasSplit && split) {
    return {
      labor: split.labor ?? result.totals.laborTotal,
      material: (split.material ?? result.totals.materialTotal) + (split.equipment ?? 0),
      equipment: split.equipment ?? 0,
      subcontract: split.subcontract ?? 0,
      total: result.totals.grandTotalWithVat,
    };
  }
  return {
    labor: result.totals.laborTotal,
    material: result.totals.materialTotal,
    equipment: 0,
    subcontract: 0,
    total: result.totals.grandTotalWithVat,
  };
}

/** Totals strip: prefer last API calculation when available. */
export function solarBarTotals(project: SolarProject, result?: EstimateResult | null) {
  const local = solarTotals(project);
  const fromResult = solarTotalsFromResult(result);
  if (fromResult) {
    const hasEstimateMoney = fromResult.total > 0 || fromResult.labor > 0 || fromResult.material > 0;
    if (hasEstimateMoney) {
      return { ...local, ...fromResult, source: 'estimate' as const };
    }
  }
  return { ...local, source: 'composition' as const };
}

export type SolarCompleteness = {
  itemsTotal: number;
  withQuantity: number;
  withPrice: number;
  priceReadyPct: number;
  quantityReadyPct: number;
};

function solarRowHasQuantity(project: SolarProject, kind: 'panel' | 'inverter' | 'battery' | 'optimizer' | 'route' | 'protection' | 'work', id: string): boolean {
  if (kind === 'panel') return (project.panels.find((item) => item.id === id)?.count ?? 0) > 0;
  if (kind === 'inverter') return (project.inverters.find((item) => item.id === id)?.count ?? 0) > 0;
  if (kind === 'battery') return (project.batteries.find((item) => item.id === id)?.count ?? 0) > 0;
  if (kind === 'optimizer') return (project.optimizers.find((item) => item.id === id)?.count ?? 0) > 0;
  if (kind === 'route') return (project.routes.find((item) => item.id === id)?.lengthM ?? 0) > 0;
  if (kind === 'protection') return (project.protections.find((item) => item.id === id)?.count ?? 0) > 0;
  return (project.workItems.find((item) => item.id === id)?.quantity ?? 0) > 0;
}

function solarRowHasPrice(project: SolarProject, kind: 'panel' | 'inverter' | 'battery' | 'optimizer' | 'route' | 'protection' | 'work', id: string): boolean {
  const panel = project.panels.find((item) => item.id === id);
  if (kind === 'panel' && panel && panel.count > 0) {
    return panel.supplyUnitPriceMdl > 0 || panel.installationUnitPriceMdl > 0;
  }
  const inverter = project.inverters.find((item) => item.id === id);
  if (kind === 'inverter' && inverter && inverter.count > 0) {
    return inverter.supplyUnitPriceMdl > 0 || inverter.installationUnitPriceMdl > 0;
  }
  const battery = project.batteries.find((item) => item.id === id);
  if (kind === 'battery' && battery && battery.count > 0) {
    return battery.supplyUnitPriceMdl > 0 || battery.installationUnitPriceMdl > 0;
  }
  const optimizer = project.optimizers.find((item) => item.id === id);
  if (kind === 'optimizer' && optimizer && optimizer.count > 0) {
    return optimizer.supplyUnitPriceMdl > 0 || optimizer.installationUnitPriceMdl > 0;
  }
  const route = project.routes.find((item) => item.id === id);
  if (kind === 'route' && route && route.lengthM > 0) {
    return route.materialUnitPriceMdl > 0 || route.laborUnitPriceMdl > 0;
  }
  const protection = project.protections.find((item) => item.id === id);
  if (kind === 'protection' && protection && protection.count > 0) {
    return protection.materialUnitPriceMdl > 0 || protection.installationUnitPriceMdl > 0;
  }
  const work = project.workItems.find((item) => item.id === id);
  if (kind === 'work' && work && work.quantity > 0) return work.unitPriceMdl > 0;
  return false;
}

export function solarCompleteness(project: SolarProject): SolarCompleteness {
  const rows: Array<{ kind: 'panel' | 'inverter' | 'battery' | 'optimizer' | 'route' | 'protection' | 'work'; id: string }> = [
    ...project.panels.map((item) => ({ kind: 'panel' as const, id: item.id })),
    ...project.inverters.map((item) => ({ kind: 'inverter' as const, id: item.id })),
    ...project.batteries.map((item) => ({ kind: 'battery' as const, id: item.id })),
    ...project.optimizers.map((item) => ({ kind: 'optimizer' as const, id: item.id })),
    ...project.routes.map((item) => ({ kind: 'route' as const, id: item.id })),
    ...project.protections.map((item) => ({ kind: 'protection' as const, id: item.id })),
    ...project.workItems.map((item) => ({ kind: 'work' as const, id: item.id })),
  ];
  const withQuantity = rows.filter((row) => solarRowHasQuantity(project, row.kind, row.id));
  const withPrice = withQuantity.filter((row) => solarRowHasPrice(project, row.kind, row.id));
  return {
    itemsTotal: rows.length,
    withQuantity: withQuantity.length,
    withPrice: withPrice.length,
    quantityReadyPct: rows.length ? Math.round((withQuantity.length / rows.length) * 100) : 0,
    priceReadyPct: withQuantity.length ? Math.round((withPrice.length / withQuantity.length) * 100) : 0,
  };
}

export type SolarMilestonePreset = { id: string; ru: string; ro: string; milestones: Omit<SolarMilestone, 'id'>[] };

export const SOLAR_MILESTONE_PRESETS: SolarMilestonePreset[] = [
  {
    id: 'avans-40-40-20',
    ru: 'Аванс 40% · монтаж 40% · сдача 20%',
    ro: 'Avans 40% · montaj 40% · predare 20%',
    milestones: [
      { name: 'Avans contract / echipamente', paymentPct: 40, durationDays: 0, acceptance: 'Contract semnat' },
      { name: 'Montaj și racordare', paymentPct: 40, durationDays: 0, acceptance: 'Proces-verbal montaj' },
      { name: 'Punere în funcțiune', paymentPct: 20, durationDays: 0, acceptance: 'PVRT / recepție' },
    ],
  },
  {
    id: '30-50-20',
    ru: '30% · 50% · 20%',
    ro: '30% · 50% · 20%',
    milestones: [
      { name: 'Avans proiect + avize', paymentPct: 30, durationDays: 0, acceptance: 'Proiect coordonat' },
      { name: 'Echipamente livrate + montaj', paymentPct: 50, durationDays: 0, acceptance: 'Montaj finalizat' },
      { name: 'Predare documentație', paymentPct: 20, durationDays: 0, acceptance: 'Monitorizare predată' },
    ],
  },
];

export function applySolarMilestonePreset(project: SolarProject, presetId: string): SolarProject {
  const preset = SOLAR_MILESTONE_PRESETS.find((item) => item.id === presetId);
  if (!preset) return project;
  return {
    ...project,
    milestones: preset.milestones.map((item) => ({ ...item, id: solarId('milestone') })),
  };
}

export function solarStringValues(project: SolarProject, string: SolarString) {
  const panel = project.panels.find((item) => item.id === string.panelId);
  const inverter = project.inverters.find((item) => item.id === string.inverterId);
  if (!panel) return { vocColdV: 0, vmpHotV: 0, currentA: 0, inverter };
  const vocColdV = panel.vocV * string.panelCount * (1 + Math.abs(panel.tempCoeffVocPctC) / 100 * (25 - string.minDesignTempC));
  const vmpHotV = panel.vmpV * string.panelCount * (1 - Math.abs(panel.tempCoeffVmpPctC) / 100 * (string.maxCellTempC - 25));
  return { vocColdV: r2(vocColdV), vmpHotV: r2(vmpHotV), currentA: r2(panel.iscA * Math.max(1, string.parallelStrings)), inverter };
}

export function solarExportPowerHint(project: SolarProject, ru: boolean): string | undefined {
  if (project.connectionMode === 'off_grid') return undefined;
  if (project.contractedPowerKw <= 0 || project.requestedExportKw <= 0) return undefined;
  if (project.requestedExportKw <= project.contractedPowerKw) return undefined;
  return ru
    ? `Запрошенный export ${project.requestedExportKw} kW выше договорной ${project.contractedPowerKw} kW — проверьте aviz OSD и лимит prosumator.`
    : `Exportul solicitat ${project.requestedExportKw} kW depășește puterea contractată ${project.contractedPowerKw} kW — verificați avizul OSD.`;
}

export function solarHasBillableWork(project: SolarProject): boolean {
  if (project.zones.some((zone) => zone.railLengthM > 0 || zone.anchorCount > 0 || zone.ballastKg > 0)) return true;
  if (project.optimizers.some((item) => item.count > 0)) return true;
  if (project.panels.some((item) => item.count > 0)) return true;
  if (project.inverters.some((item) => item.count > 0)) return true;
  if (project.batteries.some((item) => item.count > 0)) return true;
  if (project.routes.some((item) => item.lengthM > 0)) return true;
  if (project.protections.some((item) => item.count > 0)) return true;
  if (project.workItems.some((item) => item.quantity > 0)) return true;
  return false;
}

export type SolarIssue = { level: 'critical' | 'warning' | 'info'; step: 1 | 2 | 3 | 4 | 5; text: string };

export function collectSolarIssues(project: SolarProject, ru: boolean): SolarIssue[] {
  const issues: SolarIssue[] = [];
  const panelCount = project.panels.reduce((sum, item) => sum + item.count, 0);
  const inverterCount = project.inverters.reduce((sum, item) => sum + item.count, 0);
  const zoneIds = new Set(project.zones.map((zone) => zone.id));

  if (panelCount > 0 && !project.zones.length) {
    issues.push({
      level: 'warning',
      step: 2,
      text: ru ? 'Добавьте зону размещения для панелей.' : 'Adăugați o zonă de amplasare pentru panouri.',
    });
  }
  if (!project.zones.length && panelCount === 0 && inverterCount === 0 && !project.workItems.some((item) => item.quantity > 0)) {
    issues.push({
      level: 'critical',
      step: 2,
      text: ru ? 'Добавьте зону или выберите пример на шаге «Примеры».' : 'Adăugați o zonă sau alegeți un exemplu la pasul „Exemple”.',
    });
  }
  const orphanPanels = project.panels.filter((item) => item.count > 0 && item.zoneId && !zoneIds.has(item.zoneId)).length;
  if (orphanPanels > 0) {
    issues.push({
      level: 'warning',
      step: 4,
      text: ru ? `Панели без зоны: ${orphanPanels}.` : `Panouri fără zonă: ${orphanPanels}.`,
    });
  }
  if (panelCount > 0 && inverterCount === 0) {
    issues.push({
      level: 'warning',
      step: 4,
      text: ru ? 'Укажите инвертор или микроинвертор.' : 'Indicați invertorul sau microinvertorul.',
    });
  }
  const micro = project.inverters.some((item) => item.kind === 'microinverter' && item.count > 0);
  const central = project.inverters.some((item) => item.kind !== 'microinverter' && item.count > 0);
  if ((project.architecture === 'microinverter' && central) || (project.architecture !== 'microinverter' && micro) || (micro && central)) {
    issues.push({
      level: 'warning',
      step: 4,
      text: ru ? 'Архитектура не совпадает с типами инверторов.' : 'Arhitectura nu corespunde tipurilor de invertoare.',
    });
  }
  if (project.architecture !== 'microinverter' && panelCount > 0 && !project.strings.length) {
    issues.push({
      level: 'info',
      step: 4,
      text: ru ? 'Для string-архитектуры добавьте конфигурацию MPPT или нажмите «Синхронизировать string».' : 'Pentru arhitectura string adăugați MPPT sau folosiți „Sincronizează string”.',
    });
  }
  if (project.architecture === 'string_optimizers' && panelCount > 0) {
    const optimizerUnits = project.optimizers.reduce((sum, item) => sum + item.count, 0);
    if (optimizerUnits <= 0) {
      issues.push({
        level: 'warning',
        step: 4,
        text: ru ? 'Для архитектуры с оптимизаторами добавьте optimizatoare.' : 'Pentru arhitectura cu optimizatoare adăugați optimizatoarele.',
      });
    } else if (optimizerUnits !== panelCount) {
      issues.push({
        level: 'info',
        step: 4,
        text: ru
          ? `Optimizatoare: ${optimizerUnits} шт., panouri: ${panelCount} — проверьте соответствие.`
          : `Optimizatoare: ${optimizerUnits} buc., panouri: ${panelCount} — verificați corespondența.`,
      });
    }
  }
  const exportHint = solarExportPowerHint(project, ru);
  if (exportHint) {
    issues.push({ level: 'warning', step: 1, text: exportHint });
  }
  const paymentPct = r2(project.milestones.reduce((sum, item) => sum + item.paymentPct, 0));
  if (project.milestones.length > 0 && paymentPct !== 100) {
    issues.push({
      level: 'warning',
      step: 4,
      text: ru ? `Этапы оплаты: ${paymentPct}%, нужно 100%.` : `Etape de plată: ${paymentPct}%, trebuie 100%.`,
    });
  }
  if (!solarHasBillableWork(project)) {
    issues.push({
      level: 'critical',
      step: 4,
      text: ru
        ? 'Добавьте оборудование, трассы или работы с ненулевым количеством.'
        : 'Adăugați echipamente, trasee sau lucrări cu cantitate mai mare decât zero.',
    });
  }
  return issues;
}

export function solarSectionAdvanceBlock(project: SolarProject, section: 1 | 2 | 3 | 4 | 5, ru: boolean): string | undefined {
  if (section === 4 && !solarHasBillableWork(project)) {
    return ru
      ? 'Добавьте состав системы на шаге «Позиции и сдача».'
      : 'Completați componența sistemului la pasul „Poziții și predare”.';
  }
  return undefined;
}

export type SolarPresetKey = 'grid_prosumer' | 'hybrid_storage' | 'micro_roof';
export type SolarPresetApplyMode = 'append' | 'replace';

const SOLAR_PRESET_WORK: SolarWorkPhase[] = ['survey', 'design', 'permits', 'mounting', 'grid', 'commissioning', 'handover'];

/** Clears billable lines but keeps object, zones (geometry), milestones and compliance flags. */
export function clearSolarBillableComposition(project: SolarProject): SolarProject {
  return {
    ...project,
    panels: [],
    inverters: [],
    batteries: [],
    optimizers: [],
    strings: [],
    routes: [],
    protections: [],
    workItems: [],
  };
}

export function syncSolarStringsFromEquipment(project: SolarProject, locale: Locale): SolarProject {
  if (project.architecture === 'microinverter') {
    return project.strings.length ? { ...project, strings: [] } : project;
  }
  const centralInverters = project.inverters.filter((item) => item.kind !== 'microinverter' && item.count > 0);
  const activePanels = project.panels.filter((item) => item.count > 0);
  if (!centralInverters.length || !activePanels.length) return project;

  const installed = activePanels.reduce((sum, item) => sum + item.count, 0);
  const configured = project.strings.reduce((sum, item) => sum + item.panelCount * Math.max(1, item.parallelStrings), 0);
  if (project.strings.length > 0 && configured === installed) return project;

  const panel = activePanels[0];
  const inverter = centralInverters[0];
  const stringItem = createSolarString(panel.id, inverter.id, panel.zoneId || project.zones[0]?.id || '', locale);
  stringItem.panelCount = installed;
  return { ...project, strings: [stringItem] };
}

export function syncSolarOptimizersFromArchitecture(project: SolarProject, locale: Locale): SolarProject {
  if (project.architecture !== 'string_optimizers') {
    return project.optimizers.length ? { ...project, optimizers: [] } : project;
  }
  const panelCount = project.panels.reduce((sum, item) => sum + item.count, 0);
  if (panelCount <= 0) {
    return project.optimizers.length ? { ...project, optimizers: [] } : project;
  }
  const optimizerUnits = project.optimizers.reduce((sum, item) => sum + item.count, 0);
  if (project.optimizers.length > 0 && optimizerUnits === panelCount) return project;

  const panel = project.panels.find((item) => item.count > 0);
  const optimizer = createSolarOptimizer(panel?.id ?? '', panel?.zoneId ?? project.zones[0]?.id ?? '', locale);
  optimizer.count = panelCount;
  optimizer.manufacturer = locale === 'ru' ? 'Optimizator DC' : 'Optimizator DC';
  return { ...project, optimizers: [optimizer] };
}

/** Keeps strings/optimizers aligned with architecture and equipment after edits. */
export function syncSolarProject(project: SolarProject, locale: Locale): SolarProject {
  let next = syncSolarStringsFromEquipment(project, locale);
  next = syncSolarOptimizersFromArchitecture(next, locale);
  return next;
}

function appendSolarWorkTemplates(
  project: SolarProject,
  locale: Locale,
  templates: Array<[SolarWorkPhase, string, SolarUnit, SolarResourceType]>,
): SolarProject {
  const signatures = new Set(project.workItems.map((item) => `${item.phase}:${item.name}`));
  const additions = templates
    .filter(([phase, name]) => !signatures.has(`${phase}:${name}`))
    .map(([phase, name, unit, resourceType]) => {
      const item = createSolarWorkItem(phase, locale);
      item.name = name;
      item.unit = unit;
      item.quantity = 1;
      item.resourceType = resourceType;
      return item;
    });
  if (!additions.length) return project;
  return { ...project, workItems: [...project.workItems, ...additions] };
}

export function appendSolarGridConnectionTemplates(project: SolarProject, locale: Locale): SolarProject {
  const ru = locale === 'ru';
  return appendSolarWorkTemplates(project, locale, [
    ['grid', ru ? 'Contor bidirecțional — furnizare și montaj' : 'Contor bidirecțional — furnizare și montaj', 'pcs', 'subcontract'],
    ['grid', ru ? 'Racordare la rețea (OSD)' : 'Racordare la rețea (OSD)', 'lump', 'subcontract'],
  ]);
}

export function appendSolarMonitoringTemplates(project: SolarProject, locale: Locale): SolarProject {
  const ru = locale === 'ru';
  return appendSolarWorkTemplates(project, locale, [
    ['monitoring', ru ? 'Gateway monitorizare — furnizare și configurare' : 'Gateway monitorizare — furnizare și configurare', 'pcs', 'equipment'],
    ['monitoring', ru ? 'Abonament / acces platformă monitorizare (1 an)' : 'Abonament / acces platformă monitorizare (1 an)', 'lump', 'subcontract'],
  ]);
}

export function appendSolarEvChargerTemplates(project: SolarProject, locale: Locale): SolarProject {
  const ru = locale === 'ru';
  return appendSolarWorkTemplates(project, locale, [
    ['other', ru ? 'Stație încărcare EV — echipament' : 'Stație încărcare EV — echipament', 'pcs', 'equipment'],
    ['other', ru ? 'Traseu cablu stație EV' : 'Traseu cablu stație EV', 'm', 'material'],
    ['other', ru ? 'Montaj stație încărcare EV' : 'Montaj stație încărcare EV', 'lump', 'labor'],
  ]);
}

export function applySolarPreset(
  project: SolarProject,
  key: SolarPresetKey,
  locale: Locale,
  applyMode: SolarPresetApplyMode = 'replace',
): SolarProject {
  const ru = locale === 'ru';
  let next: SolarProject = applyMode === 'replace' ? clearSolarBillableComposition(project) : { ...project };
  const ensureZoneId = (): string => {
    const existing = next.zones[0];
    if (existing) return existing.id;
    const zone = createSolarZone(locale);
    zone.name = ru ? 'Крыша 1' : 'Acoperiș 1';
    zone.mountingType = 'pitched_roof';
    zone.usableAreaM2 = 40;
    next = { ...next, zones: [...next.zones, zone] };
    return zone.id;
  };
  const zoneId = ensureZoneId();
  const tuneZoneMounting = (panelCount: number, flatRoof: boolean) => {
    next = {
      ...next,
      zones: next.zones.map((zone) => zone.id === zoneId ? {
        ...zone,
        railLengthM: zone.railLengthM > 0 ? zone.railLengthM : Math.max(12, panelCount * 2),
        anchorCount: zone.anchorCount > 0 ? zone.anchorCount : (flatRoof ? 0 : panelCount * 2),
        ballastKg: zone.ballastKg > 0 ? zone.ballastKg : (flatRoof ? panelCount * 40 : 0),
      } : zone),
    };
  };
  const appendStringConfig = (panelId: string, inverterId: string, panelCount: number) => {
    if (next.architecture === 'microinverter') return;
    if (next.strings.some((item) => item.panelId === panelId && item.inverterId === inverterId)) return;
    const stringItem = createSolarString(panelId, inverterId, zoneId, locale);
    stringItem.panelCount = panelCount;
    next = { ...next, strings: [...next.strings, stringItem] };
  };
  const appendWorks = () => {
    const signatures = new Set(next.workItems.map((item) => item.phase));
    const additions = SOLAR_PRESET_WORK.filter((phase) => !signatures.has(phase)).map((phase) => createSolarWorkItem(phase, locale));
    if (additions.length) next = { ...next, workItems: [...next.workItems, ...additions] };
  };
  const appendRoutesAndProtection = () => {
    if (!next.routes.some((item) => item.kind === 'dc' && item.lengthM > 0)) {
      const dc = createSolarRoute('dc', locale);
      dc.lengthM = 25;
      next = { ...next, routes: [...next.routes, dc] };
    }
    if (!next.routes.some((item) => item.kind === 'ac' && item.lengthM > 0)) {
      const ac = createSolarRoute('ac', locale);
      ac.lengthM = 15;
      next = { ...next, routes: [...next.routes, ac] };
    }
    if (!next.protections.some((item) => item.side === 'dc' && item.count > 0)) {
      next = { ...next, protections: [...next.protections, createSolarProtection('dc', locale)] };
    }
    if (!next.protections.some((item) => item.side === 'ac' && item.count > 0)) {
      next = { ...next, protections: [...next.protections, createSolarProtection('ac', locale)] };
    }
  };

  if (key === 'grid_prosumer') {
    next = {
      ...next,
      connectionMode: 'grid',
      architecture: 'string',
      requestedExportKw: next.requestedExportKw || 5,
      totalDurationDays: next.totalDurationDays || 14,
    };
    const panel = createSolarPanel(zoneId);
    panel.count = 12;
    panel.powerW = 550;
    const inverter = createSolarInverter('string');
    inverter.count = 1;
    inverter.acPowerKw = 6;
    inverter.mpptCount = 2;
    inverter.maxDcVoltageV = 600;
    inverter.mpptMinV = 120;
    inverter.mpptMaxV = 550;
    next = { ...next, panels: [...next.panels, panel], inverters: [...next.inverters, inverter] };
    tuneZoneMounting(12, false);
    appendStringConfig(panel.id, inverter.id, 12);
    appendRoutesAndProtection();
    appendWorks();
    return syncSolarProject(appendSolarGridConnectionTemplates(next, locale), locale);
  }

  if (key === 'hybrid_storage') {
    next = {
      ...next,
      connectionMode: 'hybrid',
      architecture: 'string',
      requestedExportKw: next.requestedExportKw || 6,
      totalDurationDays: next.totalDurationDays || 18,
    };
    const panel = createSolarPanel(zoneId);
    panel.count = 16;
    panel.powerW = 550;
    const inverter = createSolarInverter('hybrid');
    inverter.count = 1;
    inverter.acPowerKw = 8;
    inverter.mpptCount = 2;
    const battery = createSolarBattery();
    battery.count = 1;
    battery.usableCapacityKwh = 10;
    battery.bmsIncluded = true;
    battery.compatibleWithInverter = true;
    next = { ...next, panels: [...next.panels, panel], inverters: [...next.inverters, inverter], batteries: [...next.batteries, battery] };
    tuneZoneMounting(16, false);
    appendStringConfig(panel.id, inverter.id, 16);
    appendRoutesAndProtection();
    appendWorks();
    return syncSolarProject(appendSolarGridConnectionTemplates(next, locale), locale);
  }

  next = {
    ...next,
    connectionMode: 'grid',
    architecture: 'microinverter',
    totalDurationDays: next.totalDurationDays || 12,
  };
  const panel = createSolarPanel(zoneId);
  panel.count = 8;
  panel.powerW = 450;
  const inverter = createSolarInverter('microinverter');
  inverter.count = 8;
  inverter.acPowerKw = 0.4;
  next = { ...next, panels: [...next.panels, panel], inverters: [...next.inverters, inverter] };
  tuneZoneMounting(8, false);
  appendRoutesAndProtection();
  appendWorks();
  return syncSolarProject(appendSolarGridConnectionTemplates(next, locale), locale);
}
