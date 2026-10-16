import type { Locale } from './types';

export type WindowsDoorsMode = 'lite' | 'pro';
export type WindowsDoorsWorkType = 'new' | 'replacement' | 'repair';
export type JoineryKind = 'window' | 'balcony_block' | 'exterior_door' | 'sliding_door' | 'interior_door' | 'service';
export type JoineryMaterial = 'pvc' | 'aluminium' | 'timber' | 'steel' | 'other';
export type InstallationType = 'standard' | 'warm' | 'service';
export type JoinerySubstrate = 'unknown' | 'concrete' | 'brick' | 'aac' | 'timber' | 'metal' | 'mixed';
export type DocumentStatus = 'unknown' | 'not_required' | 'required_missing' | 'available';
export type JoineryCurrency = 'MDL' | 'EUR' | 'USD' | 'RON';
export type JoineryExtraPhase = 'measurement' | 'protection' | 'logistics' | 'access' | 'quality_handover' | 'other';
export type JoineryResourceType = 'labor' | 'material' | 'equipment' | 'subcontract';
export type JoineryExtraUnit = 'm2' | 'm' | 'pcs' | 'hours' | 'days' | 'trip' | 'set' | 'lump';

export type JoineryProduct = {
  id: string;
  name: string;
  kind: JoineryKind;
  material: JoineryMaterial;
  installationType: InstallationType;
  supplyIncluded: boolean;
  installationIncluded: boolean;
  widthMm: number;
  heightMm: number;
  openingWidthMm: number;
  openingHeightMm: number;
  quantity: number;
  substrate: JoinerySubstrate;
  revealDepthMm: number;
  sillSideAllowanceMm: number;
  dripSideAllowanceMm: number;
  sealingLengthMOverride: number;
  warmInnerTapeLengthMOverride: number;
  warmOuterTapeLengthMOverride: number;
  interiorSillLengthMOverride: number;
  exteriorDripLengthMOverride: number;
  slopeAreaM2Override: number;
  foamTubes: number;
  fixingCount: number;
  fixingSpacingMm: number;
  dismantleExisting: boolean;
  disposalIncluded: boolean;
  interiorSill: boolean;
  exteriorDrip: boolean;
  slopesIncluded: boolean;
  mosquitoNet: boolean;
  mosquitoNetQuantity: number;
  highAccess: boolean;
  productUnitPriceMdl: number;
  installationUnitPriceMdl: number;
  dismantlingUnitPriceMdl: number;
  disposalUnitPriceMdl: number;
  sealingPriceMdlPerM: number;
  foamUnitPriceMdl: number;
  fixingUnitPriceMdl: number;
  warmInnerTapePriceMdlPerM: number;
  warmOuterTapePriceMdlPerM: number;
  interiorSillPriceMdlPerM: number;
  exteriorDripPriceMdlPerM: number;
  slopePriceMdlPerM2: number;
  mosquitoNetUnitPriceMdl: number;
  profileSystem: string;
  profileDepthMm: number;
  chambersCount: number;
  reinforcementSpec: string;
  glassSpec: string;
  openingSpec: string;
  hardwareBrand: string;
  colorInterior: string;
  colorExterior: string;
  uwWm2k: number;
  ugWm2k: number;
  solarFactor: number;
  acousticRwDb: number;
  airPermeabilityClass: string;
  watertightnessClass: string;
  windResistanceClass: string;
  safetyGlass: boolean;
  childSafetyIncluded: boolean;
  microVentilationIncluded: boolean;
  thresholdSpec: string;
  lockSpec: string;
  documentsConfirmed: boolean;
  supplier: string;
  quoteDate: string;
  priceSource: 'supplier_offer' | 'catalog' | 'contract' | 'estimator' | 'unknown';
  sourceCurrency: JoineryCurrency;
  sourceUnitPrice: number;
  sourceExchangeRate: number;
  acceptanceCriteria: string;
  notes: string;
};

export type JoineryExtraItem = {
  id: string;
  phase: JoineryExtraPhase;
  name: string;
  resourceType: JoineryResourceType;
  unit: JoineryExtraUnit;
  quantity: number;
  unitPriceMdl: number;
  acceptanceCriteria: string;
};

export type WindowsDoorsProject = {
  version: 1;
  mode: WindowsDoorsMode;
  title: string;
  location: string;
  workType: WindowsDoorsWorkType;
  quoteValidDays: number;
  warrantyMonths: number;
  totalDurationDays: number;
  measurementStatus: DocumentStatus;
  joinerySpecificationStatus: DocumentStatus;
  installationMethodStatus: DocumentStatus;
  materialCertificatesIncluded: boolean;
  hiddenWorksRecordsIncluded: boolean;
  photoRecordsIncluded: boolean;
  handoverIncluded: boolean;
  products: JoineryProduct[];
  extras: JoineryExtraItem[];
};

const kinds: JoineryKind[] = ['window', 'balcony_block', 'exterior_door', 'sliding_door', 'interior_door', 'service'];
const materials: JoineryMaterial[] = ['pvc', 'aluminium', 'timber', 'steel', 'other'];
const installations: InstallationType[] = ['standard', 'warm', 'service'];
const substrates: JoinerySubstrate[] = ['unknown', 'concrete', 'brick', 'aac', 'timber', 'metal', 'mixed'];
const currencies: JoineryCurrency[] = ['MDL', 'EUR', 'USD', 'RON'];

export function joineryId(prefix = 'joinery') {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? `${prefix}-${crypto.randomUUID()}`
    : `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createJoineryProduct(kind: JoineryKind = 'window', locale: Locale = 'ru'): JoineryProduct {
  const service = kind === 'service';
  const labels: Record<JoineryKind, string> = locale === 'ru'
    ? { window: 'Окно', balcony_block: 'Балконный блок', exterior_door: 'Входная дверь', sliding_door: 'Раздвижная дверь', interior_door: 'Межкомнатная дверь', service: 'Сервис / ремонт' }
    : { window: 'Fereastră', balcony_block: 'Bloc balcon', exterior_door: 'Ușă exterioară', sliding_door: 'Ușă culisantă', interior_door: 'Ușă interioară', service: 'Service / reparație' };
  return {
    id: joineryId(), name: labels[kind], kind, material: 'pvc', installationType: service ? 'service' : 'standard',
    supplyIncluded: true, installationIncluded: true,
    widthMm: service ? 0 : 1200, heightMm: service ? 0 : 1400,
    openingWidthMm: service ? 0 : 1230, openingHeightMm: service ? 0 : 1430, quantity: 1,
    substrate: 'unknown', revealDepthMm: 0, sillSideAllowanceMm: 0, dripSideAllowanceMm: 0,
    sealingLengthMOverride: 0, warmInnerTapeLengthMOverride: 0, warmOuterTapeLengthMOverride: 0,
    interiorSillLengthMOverride: 0, exteriorDripLengthMOverride: 0, slopeAreaM2Override: 0,
    foamTubes: 0, fixingCount: 0, fixingSpacingMm: 0,
    dismantleExisting: false, disposalIncluded: false, interiorSill: false, exteriorDrip: false,
    slopesIncluded: false, mosquitoNet: false, mosquitoNetQuantity: 0, highAccess: false,
    productUnitPriceMdl: 0, installationUnitPriceMdl: 0, dismantlingUnitPriceMdl: 0, disposalUnitPriceMdl: 0,
    sealingPriceMdlPerM: 0, foamUnitPriceMdl: 0, fixingUnitPriceMdl: 0,
    warmInnerTapePriceMdlPerM: 0, warmOuterTapePriceMdlPerM: 0,
    interiorSillPriceMdlPerM: 0, exteriorDripPriceMdlPerM: 0, slopePriceMdlPerM2: 0, mosquitoNetUnitPriceMdl: 0,
    profileSystem: '', profileDepthMm: 0, chambersCount: 0, reinforcementSpec: '', glassSpec: '', openingSpec: '',
    hardwareBrand: '', colorInterior: '', colorExterior: '', uwWm2k: 0, ugWm2k: 0, solarFactor: 0, acousticRwDb: 0,
    airPermeabilityClass: '', watertightnessClass: '', windResistanceClass: '', safetyGlass: false,
    childSafetyIncluded: false, microVentilationIncluded: false, thresholdSpec: '', lockSpec: '', documentsConfirmed: false,
    supplier: '', quoteDate: '', priceSource: 'unknown', sourceCurrency: 'MDL', sourceUnitPrice: 0, sourceExchangeRate: 1,
    acceptanceCriteria: '', notes: '',
  };
}

export function createJoineryExtra(phase: JoineryExtraPhase = 'other', locale: Locale = 'ru'): JoineryExtraItem {
  const names: Record<JoineryExtraPhase, [string, string]> = {
    measurement: ['Контрольный замер', 'Măsurare de control'], protection: ['Защита помещения', 'Protecția încăperii'],
    logistics: ['Доставка и логистика', 'Livrare și logistică'], access: ['Подъём / сложный доступ', 'Ridicare / acces dificil'],
    quality_handover: ['Контроль и сдача', 'Control și predare'], other: ['Дополнительная работа', 'Lucrare suplimentară'],
  };
  return { id: joineryId('joinery-extra'), phase, name: names[phase][locale === 'ru' ? 0 : 1], resourceType: phase === 'logistics' || phase === 'access' ? 'subcontract' : 'labor', unit: phase === 'logistics' ? 'trip' : 'lump', quantity: 1, unitPriceMdl: 0, acceptanceCriteria: '' };
}

export function createWindowsDoorsProject(): WindowsDoorsProject {
  return { version: 1, mode: 'lite', title: '', location: '', workType: 'replacement', quoteValidDays: 7, warrantyMonths: 0, totalDurationDays: 0, measurementStatus: 'unknown', joinerySpecificationStatus: 'unknown', installationMethodStatus: 'unknown', materialCertificatesIncluded: false, hiddenWorksRecordsIncluded: false, photoRecordsIncluded: false, handoverIncluded: false, products: [], extras: [] };
}

export function getWindowsDoorsProject(value: unknown, locale: Locale = 'ru'): WindowsDoorsProject {
  const fallback = createWindowsDoorsProject();
  if (!value || typeof value !== 'object' || Array.isArray(value) || (value as { version?: number }).version !== 1) return fallback;
  const source = value as Partial<WindowsDoorsProject>;
  const products = Array.isArray(source.products) ? source.products.filter((item): item is JoineryProduct => Boolean(item && typeof item === 'object')).map((item) => {
    const kind = kinds.includes(item.kind) ? item.kind : 'window';
    const base = createJoineryProduct(kind, locale);
    return { ...base, ...item, id: typeof item.id === 'string' ? item.id : base.id, kind, material: materials.includes(item.material) ? item.material : 'pvc', installationType: installations.includes(item.installationType) ? item.installationType : (kind === 'service' ? 'service' : 'standard'), substrate: substrates.includes(item.substrate) ? item.substrate : 'unknown', sourceCurrency: currencies.includes(item.sourceCurrency) ? item.sourceCurrency : 'MDL' };
  }) : [];
  const extras = Array.isArray(source.extras) ? source.extras.filter((item): item is JoineryExtraItem => Boolean(item && typeof item === 'object')).map((item) => ({ ...createJoineryExtra(item.phase, locale), ...item, id: typeof item.id === 'string' ? item.id : joineryId('joinery-extra') })) : [];
  return { ...fallback, ...source, version: 1, products, extras };
}

function diagnosticNumber(diagnostic: Record<string, unknown>, key: string): number {
  const value = diagnostic[key];
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;
}

/** Converts the former category questionnaire into editable product lines without inventing dimensions or prices. */
export function migrateLegacyWindowsDoorsProject(diagnostic: Record<string, unknown>, locale: Locale): WindowsDoorsProject {
  const project = createWindowsDoorsProject();
  const products: JoineryProduct[] = [];
  const addLegacy = (kind: JoineryKind, count: number, labelRu: string, labelRo: string) => {
    if (count <= 0) return;
    const item = createJoineryProduct(kind, locale);
    item.name = locale === 'ru' ? labelRu : labelRo;
    item.widthMm = 0; item.heightMm = 0; item.openingWidthMm = 0; item.openingHeightMm = 0; item.quantity = count;
    products.push(item);
  };
  addLegacy('window', diagnosticNumber(diagnostic, 'windowCount'), 'Окна из прежнего расчёта', 'Ferestre din calculul anterior');
  addLegacy('exterior_door', diagnosticNumber(diagnostic, 'doorCount'), 'Двери из прежнего расчёта', 'Uși din calculul anterior');
  if (products[0] && diagnosticNumber(diagnostic, 'windowSupplyCost') > 0) products[0].productUnitPriceMdl = diagnosticNumber(diagnostic, 'windowSupplyCost') / products[0].quantity;
  const legacyDoor = products.find((item) => item.kind === 'exterior_door');
  if (legacyDoor && diagnosticNumber(diagnostic, 'doorSupplyCost') > 0) legacyDoor.productUnitPriceMdl = diagnosticNumber(diagnostic, 'doorSupplyCost') / legacyDoor.quantity;
  const addRemoval = (count: number, nameRu: string, nameRo: string, disposal = false) => {
    if (count <= 0) return;
    const item = createJoineryProduct('service', locale);
    item.name = locale === 'ru' ? nameRu : nameRo; item.quantity = count; item.supplyIncluded = false; item.installationIncluded = false;
    item.dismantleExisting = !disposal; item.disposalIncluded = disposal; products.push(item);
  };
  addRemoval(diagnosticNumber(diagnostic, 'oldWindowCount'), 'Демонтаж старых окон', 'Demontarea ferestrelor vechi');
  addRemoval(diagnosticNumber(diagnostic, 'oldDoorCount'), 'Демонтаж старых дверей', 'Demontarea ușilor vechi');
  addRemoval(diagnosticNumber(diagnostic, 'disposalQty'), 'Вывоз старых изделий', 'Evacuarea tâmplăriei vechi', true);
  const first = products.find((item) => item.kind !== 'service');
  if (first) {
    if (diagnosticNumber(diagnostic, 'warmTapeLengthM') > 0) first.installationType = 'warm';
    first.sealingLengthMOverride = diagnosticNumber(diagnostic, 'sealingLengthM');
    first.warmInnerTapeLengthMOverride = diagnosticNumber(diagnostic, 'warmTapeLengthM') / 2;
    first.warmOuterTapeLengthMOverride = diagnosticNumber(diagnostic, 'warmTapeLengthM') / 2;
    first.interiorSill = diagnosticNumber(diagnostic, 'interiorSillLengthM') > 0;
    first.interiorSillLengthMOverride = diagnosticNumber(diagnostic, 'interiorSillLengthM');
    first.exteriorDrip = diagnosticNumber(diagnostic, 'exteriorSillLengthM') > 0;
    first.exteriorDripLengthMOverride = diagnosticNumber(diagnostic, 'exteriorSillLengthM');
    first.slopesIncluded = diagnosticNumber(diagnostic, 'interiorSlopeArea') > 0;
    first.slopeAreaM2Override = diagnosticNumber(diagnostic, 'interiorSlopeArea');
    first.mosquitoNet = diagnosticNumber(diagnostic, 'mosquitoNetCount') > 0;
    first.mosquitoNetQuantity = diagnosticNumber(diagnostic, 'mosquitoNetCount');
    first.foamTubes = diagnosticNumber(diagnostic, 'foamTubes');
  }
  const extras: JoineryExtraItem[] = [];
  if (diagnosticNumber(diagnostic, 'measurementQty') > 0) { const extra = createJoineryExtra('measurement', locale); extra.quantity = diagnosticNumber(diagnostic, 'measurementQty'); extras.push(extra); }
  if (diagnosticNumber(diagnostic, 'joineryTransportCost') > 0) { const extra = createJoineryExtra('logistics', locale); extra.unitPriceMdl = diagnosticNumber(diagnostic, 'joineryTransportCost'); extras.push(extra); }
  if (diagnosticNumber(diagnostic, 'adjustmentUnits') > 0) { const extra = createJoineryExtra('quality_handover', locale); extra.name = locale === 'ru' ? 'Регулировка изделий' : 'Reglarea produselor'; extra.unit = 'pcs'; extra.quantity = diagnosticNumber(diagnostic, 'adjustmentUnits'); extras.push(extra); }
  return { ...project, products, extras };
}

const rounded = (value: number) => Math.round(value * 100) / 100;
export function joineryArea(item: JoineryProduct) { return rounded(item.widthMm * item.heightMm * item.quantity / 1_000_000); }
export function joineryOpeningArea(item: JoineryProduct) { return rounded(item.openingWidthMm * item.openingHeightMm * item.quantity / 1_000_000); }
export function joineryPerimeter(item: JoineryProduct) { return rounded((item.widthMm + item.heightMm) * 2 * item.quantity / 1000); }
export function joinerySealingLength(item: JoineryProduct) { return item.sealingLengthMOverride > 0 ? item.sealingLengthMOverride : joineryPerimeter(item); }
export function joineryInnerTapeLength(item: JoineryProduct) { return item.warmInnerTapeLengthMOverride > 0 ? item.warmInnerTapeLengthMOverride : joineryPerimeter(item); }
export function joineryOuterTapeLength(item: JoineryProduct) { return item.warmOuterTapeLengthMOverride > 0 ? item.warmOuterTapeLengthMOverride : joineryPerimeter(item); }
export function joinerySillLength(item: JoineryProduct) { return item.interiorSillLengthMOverride > 0 ? item.interiorSillLengthMOverride : rounded((item.widthMm + item.sillSideAllowanceMm * 2) * item.quantity / 1000); }
export function joineryDripLength(item: JoineryProduct) { return item.exteriorDripLengthMOverride > 0 ? item.exteriorDripLengthMOverride : rounded((item.widthMm + item.dripSideAllowanceMm * 2) * item.quantity / 1000); }
export function joinerySlopeArea(item: JoineryProduct) { if (item.slopeAreaM2Override > 0) return item.slopeAreaM2Override; const width = item.openingWidthMm || item.widthMm; const height = item.openingHeightMm || item.heightMm; return rounded((width + height * 2) * item.revealDepthMm * item.quantity / 1_000_000); }
export function joineryTotal(item: JoineryProduct) {
  let total = 0;
  if (item.supplyIncluded) total += item.quantity * item.productUnitPriceMdl;
  if (item.installationIncluded) total += item.quantity * item.installationUnitPriceMdl;
  if (item.dismantleExisting) total += item.quantity * item.dismantlingUnitPriceMdl;
  if (item.disposalIncluded) total += item.quantity * item.disposalUnitPriceMdl;
  if (item.installationIncluded && item.installationType !== 'service') total += joinerySealingLength(item) * item.sealingPriceMdlPerM + item.foamTubes * item.foamUnitPriceMdl + item.fixingCount * item.fixingUnitPriceMdl;
  if (item.installationIncluded && item.installationType === 'warm') total += joineryInnerTapeLength(item) * item.warmInnerTapePriceMdlPerM + joineryOuterTapeLength(item) * item.warmOuterTapePriceMdlPerM;
  if (item.interiorSill) total += joinerySillLength(item) * item.interiorSillPriceMdlPerM;
  if (item.exteriorDrip) total += joineryDripLength(item) * item.exteriorDripPriceMdlPerM;
  if (item.slopesIncluded) total += joinerySlopeArea(item) * item.slopePriceMdlPerM2;
  if (item.mosquitoNet) total += (item.mosquitoNetQuantity > 0 ? item.mosquitoNetQuantity : item.quantity) * item.mosquitoNetUnitPriceMdl;
  return rounded(total);
}
export function joineryExtraTotal(item: JoineryExtraItem) { return rounded(item.quantity * item.unitPriceMdl); }
export function windowsDoorsProjectTotal(project: WindowsDoorsProject) { return rounded(project.products.reduce((sum, item) => sum + joineryTotal(item), 0) + project.extras.reduce((sum, item) => sum + joineryExtraTotal(item), 0)); }

export function windowsDoorsAreaM2(project: WindowsDoorsProject): number {
  return rounded(project.products.reduce((sum, item) => sum + joineryArea(item), 0));
}

export function windowsDoorsHasBillableWork(project: WindowsDoorsProject): boolean {
  const product = project.products.some((item) => item.quantity > 0 && (
    item.supplyIncluded || item.installationIncluded || item.dismantleExisting || item.disposalIncluded
    || item.interiorSill || item.exteriorDrip || item.slopesIncluded || item.mosquitoNet
  ));
  return product || project.extras.some((item) => item.quantity > 0);
}

export type WindowsDoorsIssue = { level: 'critical' | 'warning'; step: 1 | 2 | 3 | 4 | 5; text: string };

export function collectWindowsDoorsIssues(project: WindowsDoorsProject, ru: boolean): WindowsDoorsIssue[] {
  const issues: WindowsDoorsIssue[] = [];
  if (!project.products.length && !project.extras.length) {
    issues.push({ level: 'critical', step: 2, text: ru ? 'Добавьте хотя бы одно изделие.' : 'Adăugați cel puțin un produs.' });
  }
  const blank = project.products.filter((item) => item.kind !== 'service' && item.widthMm <= 0 && item.heightMm <= 0);
  if (blank.length) {
    issues.push({
      level: 'warning',
      step: 2,
      text: ru
        ? `Изделия без размеров: ${blank.map((item) => item.name).join(', ')}.`
        : `Produse fără dimensiuni: ${blank.map((item) => item.name).join(', ')}.`,
    });
  }
  if ((project.products.length > 0 || project.extras.length > 0) && !windowsDoorsHasBillableWork(project)) {
    issues.push({
      level: 'warning',
      step: 4,
      text: ru ? 'Отметьте поставку, монтаж или работу с количеством больше нуля.' : 'Marcați furnizarea, montajul sau o lucrare cu cantitate mai mare decât zero.',
    });
  }
  return issues;
}

export function windowsDoorsSectionAdvanceBlock(project: WindowsDoorsProject, section: 1 | 2 | 3 | 4 | 5, ru: boolean): string | undefined {
  if (section === 2 && !project.products.length && !project.extras.length) {
    return ru ? 'Добавьте хотя бы одно изделие.' : 'Adăugați cel puțin un produs.';
  }
  if (section === 4 && !windowsDoorsHasBillableWork(project)) {
    return ru ? 'Добавьте изделие или работу.' : 'Adăugați un produs sau o lucrare.';
  }
  return undefined;
}
