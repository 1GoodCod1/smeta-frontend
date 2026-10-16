import type { Locale } from './types';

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
  strings: SolarString[]; routes: SolarRoute[]; protections: SolarProtection[];
  workItems: SolarWorkItem[]; milestones: SolarMilestone[];
};

export const solarId = (prefix: string) => typeof crypto !== 'undefined' && 'randomUUID' in crypto
  ? `${prefix}-${crypto.randomUUID()}` : `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function createSolarZone(locale: Locale = 'ru'): SolarZone {
  return { id: solarId('zone'), name: locale === 'ru' ? 'Зона 1' : 'Zona 1', mountingType: 'pitched_roof', usableAreaM2: 0, tiltDeg: 0, azimuthDeg: 180, shadingPct: 0, roofCovering: '', structureConfirmed: false, fireAccessConfirmed: false, waterproofingConfirmed: false, railLengthM: 0, anchorCount: 0, ballastKg: 0, notes: '' };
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
export function createSolarWorkItem(phase: SolarWorkPhase = 'other', locale: Locale = 'ru'): SolarWorkItem {
  const names: Record<SolarWorkPhase, [string, string]> = { survey: ['Обследование объекта', 'Inspectarea obiectului'], design: ['Проектирование', 'Proiectare'], permits: ['Документы и согласования', 'Documente și coordonări'], mounting: ['Монтажная конструкция', 'Structură de montaj'], grid: ['Работы по подключению', 'Lucrări de racordare'], monitoring: ['Мониторинг', 'Monitorizare'], commissioning: ['Испытания и пуск', 'Testare și punere în funcțiune'], handover: ['Документация и сдача', 'Documentație și predare'], logistics: ['Доставка и подъём', 'Livrare și ridicare'], other: ['Дополнительная позиция', 'Poziție suplimentară'] };
  return { id: solarId('work'), phase, name: names[phase][locale === 'ru' ? 0 : 1], resourceType: ['logistics', 'grid'].includes(phase) ? 'subcontract' : 'labor', unit: phase === 'survey' || phase === 'design' || phase === 'commissioning' ? 'hours' : 'lump', quantity: 1, unitPriceMdl: 0, supplier: '', quoteDate: '', acceptanceCriteria: '' };
}
export function createSolarMilestone(): SolarMilestone { return { id: solarId('milestone'), name: '', paymentPct: 0, durationDays: 0, acceptance: '' }; }

export function createSolarProject(): SolarProject {
  return { version: 1, mode: 'lite', title: '', location: '', consumerType: 'household', dso: 'premier', connectionMode: 'grid', architecture: 'string', phases: 'unknown', contractedPowerKw: 0, requestedExportKw: 0, annualConsumptionKwh: 0, targetPowerKwp: 0, quoteValidDays: 7, warrantyMonths: 0, totalDurationDays: 0, gridApplicationStatus: 'unknown', connectionNoticeStatus: 'unknown', electricalProjectStatus: 'unknown', coordinationStatus: 'unknown', structuralAssessmentStatus: 'unknown', supplierContractStatus: 'unknown', commissioningStatus: 'unknown', shadingReviewed: false, fireSafetyReviewed: false, fallProtectionIncluded: false, lightningProtectionReviewed: false, groundingMeasured: false, antiIslandingConfirmed: false, labelsIncluded: false, testReportIncluded: false, asBuiltIncluded: false, warrantiesIncluded: false, monitoringHandoverIncluded: false, zones: [], panels: [], inverters: [], batteries: [], strings: [], routes: [], protections: [], workItems: [], milestones: [] };
}

const list = <T>(value: unknown, factory: () => T): T[] => Array.isArray(value) ? value.filter((item) => item && typeof item === 'object' && !Array.isArray(item)).map((item) => ({ ...factory(), ...(item as Partial<T>) })) : [];
export function getSolarProject(value: unknown): SolarProject {
  const base = createSolarProject();
  if (!value || typeof value !== 'object' || Array.isArray(value) || (value as { version?: number }).version !== 1) return base;
  const source = value as Partial<SolarProject>;
  return { ...base, ...source, version: 1, zones: list(source.zones, () => createSolarZone()), panels: list(source.panels, () => createSolarPanel()), inverters: list(source.inverters, () => createSolarInverter()), batteries: list(source.batteries, createSolarBattery), strings: list(source.strings, () => createSolarString()), routes: list(source.routes, () => createSolarRoute()), protections: list(source.protections, () => createSolarProtection()), workItems: list(source.workItems, () => createSolarWorkItem()), milestones: list(source.milestones, createSolarMilestone) };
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
export function solarProjectCostBreakdown(project: SolarProject) {
  const panels = r2(project.panels.reduce((sum, item) => sum + item.count * (item.supplyUnitPriceMdl + item.installationUnitPriceMdl), 0));
  const inverters = r2(project.inverters.reduce((sum, item) => sum + item.count * (item.supplyUnitPriceMdl + item.installationUnitPriceMdl), 0));
  const batteries = r2(project.batteries.reduce((sum, item) => sum + item.count * (item.supplyUnitPriceMdl + item.installationUnitPriceMdl), 0));
  const routes = r2(project.routes.reduce((sum, item) => sum + item.lengthM * (item.materialUnitPriceMdl + item.laborUnitPriceMdl), 0));
  const protections = r2(project.protections.reduce((sum, item) => sum + item.count * (item.materialUnitPriceMdl + item.installationUnitPriceMdl), 0));
  const work = r2(project.workItems.reduce((sum, item) => sum + item.quantity * item.unitPriceMdl, 0));
  const equipment = r2(panels + inverters + batteries);
  const electrical = r2(routes + protections);
  return { panels, inverters, batteries, routes, protections, work, equipment, electrical, total: r2(equipment + electrical + work) };
}

export const solarProjectTotal = (project: SolarProject) => solarProjectCostBreakdown(project).total;

export function solarStringValues(project: SolarProject, string: SolarString) {
  const panel = project.panels.find((item) => item.id === string.panelId);
  const inverter = project.inverters.find((item) => item.id === string.inverterId);
  if (!panel) return { vocColdV: 0, vmpHotV: 0, currentA: 0, inverter };
  const vocColdV = panel.vocV * string.panelCount * (1 + Math.abs(panel.tempCoeffVocPctC) / 100 * (25 - string.minDesignTempC));
  const vmpHotV = panel.vmpV * string.panelCount * (1 - Math.abs(panel.tempCoeffVmpPctC) / 100 * (string.maxCellTempC - 25));
  return { vocColdV: r2(vocColdV), vmpHotV: r2(vmpHotV), currentA: r2(panel.iscA * Math.max(1, string.parallelStrings)), inverter };
}

export function solarHasBillableWork(project: SolarProject): boolean {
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
  if (project.architecture !== 'microinverter' && panelCount > 0 && project.mode === 'pro' && !project.strings.length) {
    issues.push({
      level: 'info',
      step: 4,
      text: ru ? 'Для string-архитектуры добавьте конфигурацию MPPT.' : 'Pentru arhitectura string adăugați configurația MPPT.',
    });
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

const SOLAR_PRESET_WORK: SolarWorkPhase[] = ['survey', 'design', 'permits', 'mounting', 'grid', 'commissioning', 'handover'];

export function applySolarPreset(project: SolarProject, key: SolarPresetKey, locale: Locale): SolarProject {
  const ru = locale === 'ru';
  let next: SolarProject = { ...project };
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
    next = { ...next, connectionMode: 'grid', architecture: 'string' };
    const panel = createSolarPanel(zoneId);
    panel.count = 12;
    panel.powerW = 550;
    const inverter = createSolarInverter('string');
    inverter.count = 1;
    inverter.acPowerKw = 6;
    next = { ...next, panels: [...next.panels, panel], inverters: [...next.inverters, inverter] };
    appendRoutesAndProtection();
    appendWorks();
    return next;
  }

  if (key === 'hybrid_storage') {
    next = { ...next, connectionMode: 'hybrid', architecture: 'string' };
    const panel = createSolarPanel(zoneId);
    panel.count = 16;
    panel.powerW = 550;
    const inverter = createSolarInverter('hybrid');
    inverter.count = 1;
    inverter.acPowerKw = 8;
    const battery = createSolarBattery();
    battery.count = 1;
    battery.usableCapacityKwh = 10;
    next = { ...next, panels: [...next.panels, panel], inverters: [...next.inverters, inverter], batteries: [...next.batteries, battery] };
    appendRoutesAndProtection();
    appendWorks();
    return next;
  }

  next = { ...next, connectionMode: 'grid', architecture: 'microinverter' };
  const panel = createSolarPanel(zoneId);
  panel.count = 8;
  panel.powerW = 450;
  const inverter = createSolarInverter('microinverter');
  inverter.count = 8;
  inverter.acPowerKw = 0.4;
  next = { ...next, panels: [...next.panels, panel], inverters: [...next.inverters, inverter] };
  appendRoutesAndProtection();
  appendWorks();
  return next;
}
