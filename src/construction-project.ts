import type { EstimateResult, Locale } from './types';

export type ConstructionWorkType = 'new' | 'extension' | 'reconstruction' | 'repair';
export type ConstructionObjectType = 'house' | 'multi_residential' | 'commercial' | 'industrial' | 'civil_works' | 'other';
export type ConstructionPhaseType = 'engineering' | 'site_setup' | 'demolition' | 'site_clearance' | 'excavation' | 'subbase' | 'foundations' | 'piles' | 'basement' | 'waterproofing' | 'drainage' | 'ground_floor' | 'concrete_frame' | 'slabs' | 'precast' | 'masonry' | 'stairs' | 'retaining_walls' | 'roof_structure' | 'rough_utilities' | 'quality_control' | 'equipment' | 'logistics' | 'handover' | 'other';
export type ConstructionResourceType = 'labor' | 'material' | 'equipment' | 'subcontract';
export type ConstructionUnit = 'm2' | 'm3' | 'm' | 'kg' | 'pcs' | 'hours' | 'days' | 'trip' | 'set' | 'lump';
export type ConstructionItem = { id:string; name:string; resourceType:ConstructionResourceType; unit:ConstructionUnit; quantity:number; reservePct:number; unitPriceMdl:number; description:string; acceptanceCriteria:string; quantitySource:'drawings'|'takeoff'|'site_measurement'|'supplier'|'estimate'|'unknown'; priceSource:'supplier_offer'|'catalog'|'contract'|'estimator'|'unknown'; supplier:string; quoteDate:string; sourceCurrency:'MDL'|'EUR'|'USD'|'RON'; sourceUnitPrice:number; sourceExchangeRate:number };
export type ConstructionPhase = { id:string; type:ConstructionPhaseType; name:string; notes:string; durationDays:number; items:ConstructionItem[] };
export type ConstructionMilestone = { id:string; name:string; paymentPct:number; durationDays:number; acceptance:string };
export type ConstructionDocumentStatus = 'unknown'|'not_required'|'required_missing'|'available';
export type ConstructionProject = { version:1; title:string; location:string; objectType:ConstructionObjectType; workType:ConstructionWorkType; customerType:'private'|'business'|'public'; grossAreaM2:number; floors:number; quoteValidDays:number; totalDurationDays:number; projectStatus:'missing'|'concept'|'execution'|'verified'; geotechnicalStatus:ConstructionDocumentStatus; topographicStatus:ConstructionDocumentStatus; urbanismCertificateStatus:ConstructionDocumentStatus; buildingPermitStatus:ConstructionDocumentStatus; landRightsConfirmed:boolean; technicalSupervisorAssigned:boolean; responsibleTechnicalExecutorAssigned:boolean; authorSupervisionIncluded:boolean; healthSafetyPlanIncluded:boolean; technicalBookIncluded:boolean; hiddenWorksRecordsIncluded:boolean; materialCertificatesIncluded:boolean; receptionAtCompletionIncluded:boolean; finalReceptionIncluded:boolean; phases:ConstructionPhase[]; milestones:ConstructionMilestone[] };

// The order is the normal construction sequence. Stable sorting keeps duplicate
// phases next to each other without changing their order inside the same type.
export const CONSTRUCTION_PHASE_TYPES: ConstructionPhaseType[] = ['engineering','site_setup','demolition','site_clearance','excavation','piles','subbase','foundations','basement','waterproofing','drainage','ground_floor','concrete_frame','slabs','precast','masonry','stairs','retaining_walls','roof_structure','rough_utilities','equipment','logistics','quality_control','handover','other'];
const CONSTRUCTION_PHASE_ORDER = new Map(CONSTRUCTION_PHASE_TYPES.map((type,index)=>[type,index]));
export function sortConstructionPhases(phases:ConstructionPhase[]):ConstructionPhase[]{
  return phases.map((phase,index)=>({phase,index})).sort((a,b)=>(CONSTRUCTION_PHASE_ORDER.get(a.phase.type)??999)-(CONSTRUCTION_PHASE_ORDER.get(b.phase.type)??999)||a.index-b.index).map(({phase})=>phase);
}
export const CONSTRUCTION_UNITS: ConstructionUnit[] = ['m2','m3','m','kg','pcs','hours','days','trip','set','lump'];
export const CONSTRUCTION_LABELS = {
  ru:{ phases:{engineering:'Проектирование и разбивка',site_setup:'Организация стройплощадки',demolition:'Демонтаж',site_clearance:'Подготовка участка',excavation:'Земляные работы',subbase:'Основания и подготовка',foundations:'Фундаменты',piles:'Сваи',basement:'Подвал',waterproofing:'Гидроизоляция',drainage:'Дренаж',ground_floor:'Плита по грунту',concrete_frame:'Железобетонный каркас',slabs:'Перекрытия',precast:'Сборные конструкции',masonry:'Кладка',stairs:'Лестницы',retaining_walls:'Подпорные стены',roof_structure:'Несущая конструкция кровли',rough_utilities:'Наружные сети',quality_control:'Испытания и контроль качества',equipment:'Техника и механизмы',logistics:'Логистика и отходы',handover:'Документы и сдача',other:'Другой этап'}, resources:{labor:'Работа',material:'Материал',equipment:'Техника',subcontract:'Субподряд'}, units:{m2:'м²',m3:'м³',m:'м',kg:'кг',pcs:'шт.',hours:'ч',days:'дн.',trip:'рейс',set:'компл.',lump:'лот'} },
  ro:{ phases:{engineering:'Proiectare și trasare',site_setup:'Organizare de șantier',demolition:'Demolări',site_clearance:'Pregătirea terenului',excavation:'Terasamente',subbase:'Straturi de bază',foundations:'Fundații',piles:'Piloți',basement:'Subsol',waterproofing:'Hidroizolații',drainage:'Drenaj',ground_floor:'Placă pe sol',concrete_frame:'Cadru din beton armat',slabs:'Planșee',precast:'Prefabricate',masonry:'Zidărie',stairs:'Scări',retaining_walls:'Ziduri de sprijin',roof_structure:'Structura portantă a acoperișului',rough_utilities:'Rețele exterioare',quality_control:'Încercări și controlul calității',equipment:'Utilaje și mecanisme',logistics:'Logistică și deșeuri',handover:'Documente și predare',other:'Altă etapă'}, resources:{labor:'Manoperă',material:'Material',equipment:'Utilaj',subcontract:'Subcontract'}, units:{m2:'m²',m3:'m³',m:'m',kg:'kg',pcs:'buc.',hours:'ore',days:'zile',trip:'cursă',set:'set',lump:'lot'} },
} as const;

export const CONSTRUCTION_PACKAGES: Record<'house'|'frame'|'reconstruction',ConstructionPhaseType[]> = {
  house:['engineering','site_setup','site_clearance','excavation','subbase','foundations','waterproofing','drainage','ground_floor','masonry','roof_structure','rough_utilities','quality_control','equipment','logistics','handover'],
  frame:['engineering','site_setup','excavation','subbase','foundations','piles','basement','waterproofing','ground_floor','concrete_frame','slabs','stairs','quality_control','equipment','logistics','handover'],
  reconstruction:['engineering','site_setup','demolition','foundations','concrete_frame','slabs','masonry','quality_control','equipment','logistics','handover'],
};

type Starter = [ConstructionResourceType,ConstructionUnit,string,string];
const STARTERS: Record<ConstructionPhaseType, Starter[]> = {
  engineering:[['labor','hours','Ridicare / verificare amplasament','Обследование площадки'],['labor','hours','Trasare axe și cote','Разбивка осей и отметок'],['subcontract','set','Documentație tehnică verificată','Проверенная проектная документация']],
  site_setup:[['labor','hours','Mobilizare și organizare','Мобилизация и организация'],['material','m','Împrejmuire provizorie','Временное ограждение']],
  demolition:[['labor','m3','Demolare controlată','Контролируемый демонтаж']], site_clearance:[['labor','m2','Curățarea terenului','Расчистка участка']],
  excavation:[['equipment','m3','Excavație mecanizată','Механизированная выемка'],['labor','m3','Excavație manuală','Ручная выемка'],['equipment','m3','Transportul pământului','Вывоз грунта'],['labor','m3','Umplutură și compactare','Обратная засыпка и уплотнение']],
  subbase:[['material','m2','Geotextil','Геотекстиль'],['material','m3','Strat granular','Щебёночное основание'],['labor','m3','Așternere și compactare','Укладка и уплотнение']],
  foundations:[['material','m2','Cofraj fundații','Опалубка фундаментов'],['material','m3','Beton fundații','Бетон фундаментов'],['material','kg','Armătură fundații','Арматура фундаментов'],['labor','m3','Turnare și vibrare beton','Бетонирование и вибрирование']],
  piles:[['subcontract','m','Execuție piloți','Устройство свай']], basement:[['material','m3','Beton pereți subsol','Бетон стен подвала'],['material','kg','Armătură pereți subsol','Арматура стен подвала'],['labor','m3','Execuție pereți subsol','Устройство стен подвала']],
  waterproofing:[['material','m2','Hidroizolație','Гидроизоляция'],['labor','m2','Aplicare hidroizolație','Монтаж гидроизоляции']], drainage:[['material','m','Țeavă de drenaj','Дренажная труба'],['labor','m','Montaj drenaj','Монтаж дренажа']],
  ground_floor:[['material','m2','Termoizolație sub placă','Утеплитель под плитой'],['material','m3','Beton placă pe sol','Бетон плиты по грунту'],['material','kg','Armătură placă pe sol','Арматура плиты'],['labor','m3','Turnare placă pe sol','Бетонирование плиты']],
  concrete_frame:[['material','m2','Cofraj cadru','Опалубка каркаса'],['material','m3','Beton cadru','Бетон каркаса'],['material','kg','Armătură cadru','Арматура каркаса'],['labor','m3','Execuție cadru','Устройство каркаса']],
  slabs:[['material','m2','Cofraj planșeu','Опалубка перекрытия'],['material','m3','Beton planșeu','Бетон перекрытия'],['material','kg','Armătură planșeu','Арматура перекрытия'],['labor','m3','Turnare planșeu','Бетонирование перекрытия']],
  precast:[['material','pcs','Element prefabricat','Сборный элемент'],['equipment','hours','Macara pentru montaj','Кран для монтажа'],['labor','pcs','Montaj prefabricate','Монтаж сборных элементов']],
  masonry:[['material','m3','Blocuri pentru zidărie','Блоки для кладки'],['labor','m3','Execuție zidărie','Кладочные работы']], stairs:[['material','m3','Beton scări','Бетон лестниц'],['material','kg','Armătură scări','Арматура лестниц'],['labor','m3','Execuție scări','Устройство лестниц']],
  retaining_walls:[['material','m3','Beton zid de sprijin','Бетон подпорной стены'],['material','kg','Armătură zid de sprijin','Арматура подпорной стены'],['labor','m3','Execuție zid de sprijin','Устройство подпорной стены']],
  roof_structure:[['material','m3','Lemn structural','Конструкционная древесина'],['material','kg','Oțel structural','Конструкционная сталь'],['labor','m2','Montaj structură acoperiș','Монтаж конструкции кровли']],
  rough_utilities:[['material','m','Conducte / tubulaturi exterioare','Наружные трубы / каналы'],['labor','m','Montaj rețele exterioare','Монтаж наружных сетей']],
  quality_control:[['subcontract','pcs','Probe beton','Испытания бетона'],['subcontract','pcs','Încercări compactare','Испытания уплотнения']], equipment:[['equipment','hours','Excavator','Экскаватор'],['equipment','hours','Pompă de beton','Бетононасос'],['equipment','hours','Macara','Кран']],
  logistics:[['equipment','trip','Transport materiale','Доставка материалов'],['subcontract','m3','Evacuarea deșeurilor','Вывоз строительного мусора']], handover:[['labor','set','Documentație as-built','Исполнительная документация'],['labor','hours','Recepție și predare','Приёмка и сдача']], other:[],
};

export function constructionId(prefix:string):string { return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? `${prefix}-${crypto.randomUUID()}` : `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2,8)}`; }
export function createConstructionProject():ConstructionProject { return {version:1,title:'',location:'',objectType:'house',workType:'new',customerType:'private',grossAreaM2:0,floors:0,quoteValidDays:7,totalDurationDays:0,projectStatus:'missing',geotechnicalStatus:'unknown',topographicStatus:'unknown',urbanismCertificateStatus:'unknown',buildingPermitStatus:'unknown',landRightsConfirmed:false,technicalSupervisorAssigned:false,responsibleTechnicalExecutorAssigned:false,authorSupervisionIncluded:false,healthSafetyPlanIncluded:false,technicalBookIncluded:false,hiddenWorksRecordsIncluded:false,materialCertificatesIncluded:false,receptionAtCompletionIncluded:false,finalReceptionIncluded:false,phases:[],milestones:[]}; }
export function createConstructionItem(resourceType:ConstructionResourceType='labor', name='', unit:ConstructionUnit='pcs'):ConstructionItem { return {id:constructionId('item'),name,resourceType,unit,quantity:0,reservePct:0,unitPriceMdl:0,description:'',acceptanceCriteria:'',quantitySource:'unknown',priceSource:'unknown',supplier:'',quoteDate:'',sourceCurrency:'MDL',sourceUnitPrice:0,sourceExchangeRate:1}; }
export function createConstructionPhase(type:ConstructionPhaseType,locale:Locale,withStarters=false):ConstructionPhase { const labels=CONSTRUCTION_LABELS[locale]; return {id:constructionId('phase'),type,name:labels.phases[type],notes:'',durationDays:0,items:withStarters?STARTERS[type].map(([resource,unit,ro,ru])=>createConstructionItem(resource,locale==='ru'?ru:ro,unit)):[]}; }
export function createConstructionMilestone():ConstructionMilestone { return {id:constructionId('milestone'),name:'',paymentPct:0,durationDays:0,acceptance:''}; }
export function constructionItemQuantity(item:ConstructionItem):number { return item.quantity*(item.resourceType==='material'?1+item.reservePct/100:1); }
export function constructionItemTotal(item:ConstructionItem):number { return constructionItemQuantity(item)*item.unitPriceMdl; }
export function constructionTotals(project: ConstructionProject) {
  const items = project.phases.flatMap((phase) => phase.items);
  const labor = items.filter((item) => item.resourceType === 'labor').reduce((sum, item) => sum + constructionItemTotal(item), 0);
  const material = items.filter((item) => item.resourceType === 'material').reduce((sum, item) => sum + constructionItemTotal(item), 0);
  const equipment = items.filter((item) => item.resourceType === 'equipment').reduce((sum, item) => sum + constructionItemTotal(item), 0);
  const subcontract = items.filter((item) => item.resourceType === 'subcontract').reduce((sum, item) => sum + constructionItemTotal(item), 0);
  const total = labor + material + equipment + subcontract;
  return { labor, material, equipment, subcontract, total, items: items.length };
}

/** Line counts by resource type (composition step — not MDL). */
export function constructionResourceLineCounts(project: ConstructionProject) {
  const items = project.phases.flatMap((phase) => phase.items);
  return {
    labor: items.filter((item) => item.resourceType === 'labor').length,
    material: items.filter((item) => item.resourceType === 'material').length,
    equipment: items.filter((item) => item.resourceType === 'equipment').length,
    subcontract: items.filter((item) => item.resourceType === 'subcontract').length,
  };
}

/** Money breakdown from the last API calculation (wizard prices + conditions). */
export function constructionTotalsFromResult(result: EstimateResult | null | undefined) {
  if (!result?.totals) return null;
  const split = result.resourceTotals;
  const hasSplit = Boolean(split && ((split.equipment ?? 0) > 0 || (split.subcontract ?? 0) > 0));
  if (hasSplit && split) {
    return {
      labor: split.labor ?? result.totals.laborTotal,
      material: split.material ?? result.totals.materialTotal,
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

/** Totals strip in composition: prefer calculated estimate when available. */
export function constructionBarTotals(project: ConstructionProject, result?: EstimateResult | null) {
  const local = constructionTotals(project);
  const fromResult = constructionTotalsFromResult(result);
  if (fromResult) {
    const hasEstimateMoney = fromResult.total > 0 || fromResult.labor > 0 || fromResult.material > 0;
    const hasLocalMoney = local.total > 0 || local.labor > 0 || local.material > 0;
    if (hasEstimateMoney || (!hasLocalMoney && fromResult.total >= 0)) {
      return { ...local, ...fromResult, source: 'estimate' as const };
    }
  }
  return { ...local, source: 'composition' as const };
}

export type ConstructionPackageKey = keyof typeof CONSTRUCTION_PACKAGES;

export const CONSTRUCTION_WORK_TYPE_PACKAGE: Record<ConstructionWorkType, ConstructionPackageKey | null> = {
  new: 'house',
  extension: 'house',
  reconstruction: 'reconstruction',
  repair: null,
};

export type ConstructionMilestonePreset = { id: string; ru: string; ro: string; milestones: Omit<ConstructionMilestone, 'id'>[] };

export const CONSTRUCTION_MILESTONE_PRESETS: ConstructionMilestonePreset[] = [
  {
    id: 'avans-40-40-20',
    ru: 'Аванс 40% · 40% · 20%',
    ro: 'Avans 40% · 40% · 20%',
    milestones: [
      { name: 'Avans organizare șantier', paymentPct: 40, durationDays: 0, acceptance: 'Contract semnat' },
      { name: 'Lucrări structurale', paymentPct: 40, durationDays: 0, acceptance: 'Proces-verbal etapă' },
      { name: 'Predare finală', paymentPct: 20, durationDays: 0, acceptance: 'Recepție finală' },
    ],
  },
  {
    id: '30-30-30-10',
    ru: '30% · 30% · 30% · 10%',
    ro: '30% · 30% · 30% · 10%',
    milestones: [
      { name: 'Avans', paymentPct: 30, durationDays: 0, acceptance: 'Semnare contract' },
      { name: 'Fundații', paymentPct: 30, durationDays: 0, acceptance: 'Recepție fundații' },
      { name: 'Corp construcție', paymentPct: 30, durationDays: 0, acceptance: 'Recepție la terminare' },
      { name: 'Predare', paymentPct: 10, durationDays: 0, acceptance: 'Recepție finală' },
    ],
  },
];

/** Legacy blueprint field keys grouped by module (mirrors API constructii-measurements). */
const LEGACY_CONSTRUCTII_FIELDS: Partial<Record<ConstructionPhaseType, readonly string[]>> = {
  engineering: ['siteSurveyHours', 'settingOutHours', 'structuralDesignHours', 'technicalDocumentationSetCount'],
  site_setup: ['siteSetupHours', 'temporaryFenceLengthM', 'temporaryUtilityPointCount', 'siteLogisticsCost'],
  demolition: ['concreteDemolitionM3', 'masonryDemolitionM3', 'demolitionWasteM3'],
  site_clearance: ['siteClearanceAreaM2', 'topsoilStripM3', 'vegetationWasteM3'],
  excavation: ['mechanicalExcavationM3', 'manualExcavationM3', 'soilHaulageM3', 'backfillM3', 'compactionM3'],
  subbase: ['geotextileAreaM2', 'aggregateSubbaseM3', 'blindingConcreteM3'],
  foundations: ['foundationFormworkAreaM2', 'foundationConcreteM3', 'foundationRebarKg', 'foundationAnchorCount'],
  piles: ['pileLengthM', 'pileCount', 'pileHeadCount'],
  basement: ['basementWallFormworkM2', 'basementWallConcreteM3', 'basementWallRebarKg'],
  waterproofing: ['horizontalWaterproofingM2', 'verticalWaterproofingM2', 'protectionMembraneM2'],
  drainage: ['perimeterDrainLengthM', 'drainageAggregateM3', 'inspectionChamberCount'],
  ground_floor: ['groundFloorInsulationM2', 'vaporBarrierAreaM2', 'groundFloorConcreteM3', 'groundFloorRebarKg'],
  concrete_frame: ['frameFormworkM2', 'frameConcreteM3', 'frameRebarKg', 'structuralEmbeddedPartCount'],
  slabs: ['slabFormworkM2', 'slabConcreteM3', 'slabRebarKg'],
  precast: ['precastSlabAreaM2', 'precastBeamCount', 'precastColumnCount', 'precastJointCount'],
  masonry: ['exteriorMasonryM3', 'interiorMasonryM3', 'lintelLengthM', 'masonryReinforcementKg'],
  stairs: ['stairFormworkM2', 'stairConcreteM3', 'stairRebarKg', 'precastStairFlightCount'],
  retaining_walls: ['retainingWallFormworkM2', 'retainingWallConcreteM3', 'retainingWallRebarKg', 'weepHoleCount'],
  roof_structure: ['roofStructuralTimberM3', 'roofStructuralSteelKg', 'roofDeckAreaM2'],
  rough_utilities: ['siteWaterPipeLengthM', 'siteSewerPipeLengthM', 'electricalDuctLengthM', 'utilityChamberCount'],
  quality_control: ['concreteTestCount', 'compactionTestCount', 'weldTestCount', 'asBuiltSurveyHours', 'specialistSubcontractCost'],
  equipment: ['excavatorHours', 'concretePumpHours', 'craneHours', 'liftingEquipmentHours', 'constructionEquipmentCost'],
  logistics: ['materialDeliveryTripCount', 'constructionWasteM3', 'materialHandlingHours'],
  handover: ['punchListHours', 'asBuiltDocumentationSetCount', 'handoverHours'],
};

function legacyDiagnosticNumber(diagnostic: Record<string, unknown>, key: string): number {
  const value = diagnostic[key];
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
}

export function hasLegacyConstructiiDiagnostic(diagnostic: Record<string, unknown>): boolean {
  const enabled = Array.isArray(diagnostic.enabledWorkModules)
    ? diagnostic.enabledWorkModules.filter((item): item is string => typeof item === 'string')
    : [];
  if (enabled.length > 0) return true;
  for (const fields of Object.values(LEGACY_CONSTRUCTII_FIELDS)) {
    if (!fields) continue;
    for (const key of fields) {
      if (legacyDiagnosticNumber(diagnostic, key) > 0) return true;
    }
  }
  return false;
}

function legacyFieldItem(fieldKey: string, quantity: number, locale: Locale): ConstructionItem {
  const ru = locale === 'ru';
  const name = fieldKey.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
  let resourceType: ConstructionResourceType = 'labor';
  let unit: ConstructionUnit = 'pcs';
  if (fieldKey.endsWith('Cost')) {
    resourceType = 'subcontract';
    unit = 'lump';
  } else if (fieldKey.endsWith('M3') || fieldKey.includes('Concrete') || fieldKey.includes('Rebar') || fieldKey.includes('Masonry') || fieldKey.includes('Aggregate')) {
    resourceType = fieldKey.includes('Rebar') || fieldKey.includes('Kg') ? 'material' : 'material';
    unit = fieldKey.endsWith('Kg') ? 'kg' : 'm3';
  } else if (fieldKey.endsWith('M2') || fieldKey.includes('Area')) {
    resourceType = 'material';
    unit = 'm2';
  } else if (fieldKey.endsWith('Hours')) {
    resourceType = fieldKey.includes('excavator') || fieldKey.includes('Pump') || fieldKey.includes('crane') ? 'equipment' : 'labor';
    unit = 'hours';
  } else if (fieldKey.endsWith('LengthM') || fieldKey.endsWith('Length')) {
    resourceType = 'material';
    unit = 'm';
  } else if (fieldKey.endsWith('Count') || fieldKey.endsWith('TripCount')) {
    unit = 'pcs';
  }
  const item = createConstructionItem(resourceType, ru ? `Перенос: ${name}` : `Import: ${name}`, unit);
  item.quantity = quantity;
  item.quantitySource = 'estimate';
  return item;
}

export function migrateLegacyConstructionProject(diagnostic: Record<string, unknown>, locale: Locale): ConstructionProject {
  const base = getConstructionProject(diagnostic.constructionProject, locale);
  if (constructionHasBillableWork(base) || base.phases.some((phase) => phase.items.length > 0)) return base;
  if (!hasLegacyConstructiiDiagnostic(diagnostic)) return base;

  const enabled = new Set(
    Array.isArray(diagnostic.enabledWorkModules)
      ? diagnostic.enabledWorkModules.filter((item): item is string => typeof item === 'string')
      : [],
  );
  const phases: ConstructionPhase[] = [];
  for (const [moduleKey, fields] of Object.entries(LEGACY_CONSTRUCTII_FIELDS)) {
    const type = moduleKey as ConstructionPhaseType;
    if (enabled.size > 0 && !enabled.has(moduleKey)) continue;
    const items: ConstructionItem[] = [];
    for (const fieldKey of fields ?? []) {
      const quantity = legacyDiagnosticNumber(diagnostic, fieldKey);
      if (quantity <= 0) continue;
      items.push(legacyFieldItem(fieldKey, quantity, locale));
    }
    if (items.length > 0) {
      phases.push({ ...createConstructionPhase(type, locale), items });
    }
  }
  if (!phases.length) return base;
  return {
    ...base,
    title: base.title || (locale === 'ru' ? 'Объект из прежней сметы' : 'Obiect din devizul anterior'),
    phases: sortConstructionPhases(phases),
  };
}

export function resolveConstructionProject(diagnostic: Record<string, unknown>, locale: Locale): ConstructionProject {
  if (diagnostic.constructionProject) return getConstructionProject(diagnostic.constructionProject, locale);
  return migrateLegacyConstructionProject(diagnostic, locale);
}

export function duplicateConstructionPhaseTypes(project: ConstructionProject): ConstructionPhaseType[] {
  const counts = new Map<ConstructionPhaseType, number>();
  for (const phase of project.phases) counts.set(phase.type, (counts.get(phase.type) ?? 0) + 1);
  return [...counts.entries()].filter(([, count]) => count > 1).map(([type]) => type);
}

function constructionItemSignature(item: ConstructionItem): string {
  return `${item.resourceType}|${item.unit}|${item.name.trim().toLocaleLowerCase()}`;
}

function mergeConstructionItemList(items: ConstructionItem[]): ConstructionItem[] {
  const merged: ConstructionItem[] = [];
  const indexBySignature = new Map<string, number>();
  for (const item of items) {
    const signature = item.name.trim() ? constructionItemSignature(item) : '';
    if (!signature) {
      merged.push({ ...item, id: constructionId('item') });
      continue;
    }
    const existingIndex = indexBySignature.get(signature);
    if (existingIndex == null) {
      indexBySignature.set(signature, merged.length);
      merged.push({ ...item, id: constructionId('item') });
      continue;
    }
    const existing = merged[existingIndex];
    existing.quantity = Math.round((existing.quantity + item.quantity) * 10000) / 10000;
    if (existing.unitPriceMdl <= 0 && item.unitPriceMdl > 0) existing.unitPriceMdl = item.unitPriceMdl;
    if (!existing.description && item.description) existing.description = item.description;
    if (!existing.acceptanceCriteria && item.acceptanceCriteria) existing.acceptanceCriteria = item.acceptanceCriteria;
  }
  return merged;
}

/** Combines phases that share the same type; sums matching line names into one row. */
export function mergeDuplicateConstructionPhases(project: ConstructionProject, locale: Locale): { project: ConstructionProject; mergedTypes: ConstructionPhaseType[] } {
  const labels = CONSTRUCTION_LABELS[locale];
  const grouped = new Map<ConstructionPhaseType, ConstructionPhase[]>();
  for (const phase of project.phases) {
    grouped.set(phase.type, [...(grouped.get(phase.type) ?? []), phase]);
  }
  const mergedTypes: ConstructionPhaseType[] = [];
  const nextPhases: ConstructionPhase[] = [];
  for (const type of CONSTRUCTION_PHASE_TYPES) {
    const phases = grouped.get(type);
    if (!phases?.length) continue;
    if (phases.length === 1) {
      nextPhases.push(phases[0]);
      continue;
    }
    mergedTypes.push(type);
    const ordered = sortConstructionPhases(phases);
    const primary = ordered[0];
    nextPhases.push({
      ...primary,
      id: primary.id,
      name: primary.name || labels.phases[type],
      notes: ordered.map((phase) => phase.notes).filter(Boolean).join(' · ') || primary.notes,
      durationDays: ordered.reduce((sum, phase) => sum + phase.durationDays, 0),
      items: mergeConstructionItemList(ordered.flatMap((phase) => phase.items)),
    });
  }
  for (const phase of project.phases) {
    if (CONSTRUCTION_PHASE_TYPES.includes(phase.type)) continue;
    nextPhases.push(phase);
  }
  return { project: { ...project, phases: sortConstructionPhases(nextPhases) }, mergedTypes };
}

export type ConstructionCompleteness = {
  itemsTotal: number;
  withQuantity: number;
  withPrice: number;
  priceReadyPct: number;
  quantityReadyPct: number;
};

export function constructionCompleteness(project: ConstructionProject): ConstructionCompleteness {
  const items = project.phases.flatMap((phase) => phase.items);
  const withQuantity = items.filter((item) => item.quantity > 0);
  const withPrice = withQuantity.filter((item) => item.unitPriceMdl > 0);
  return {
    itemsTotal: items.length,
    withQuantity: withQuantity.length,
    withPrice: withPrice.length,
    quantityReadyPct: items.length ? Math.round((withQuantity.length / items.length) * 100) : 0,
    priceReadyPct: withQuantity.length ? Math.round((withPrice.length / withQuantity.length) * 100) : 0,
  };
}

export type ConstructionPhaseStatus = 'empty' | 'draft' | 'ready';

export function constructionPhaseStatus(phase: ConstructionPhase): ConstructionPhaseStatus {
  const active = phase.items.filter((item) => item.quantity > 0);
  if (!active.length) return phase.items.length ? 'draft' : 'empty';
  if (active.every((item) => item.unitPriceMdl > 0)) return 'ready';
  return 'draft';
}

export function phaseNeedsAttention(phase: ConstructionPhase): boolean {
  const status = constructionPhaseStatus(phase);
  if (status === 'empty') return false;
  if (status === 'ready') return false;
  return true;
}

export function syncConstructionTotalDurationFromPhases(project: ConstructionProject): number {
  return Math.round(
    project.phases
      .filter((phase) => phase.items.some((item) => item.quantity > 0))
      .reduce((sum, phase) => sum + phase.durationDays, 0) * 100,
  ) / 100;
}

export function distributeConstructionMilestoneDurations(project: ConstructionProject): ConstructionMilestone[] {
  const total = project.totalDurationDays;
  if (total <= 0 || !project.milestones.length) return project.milestones;
  const weight = project.milestones.reduce((sum, item) => sum + (item.paymentPct > 0 ? item.paymentPct : 0), 0) || 100;
  let assigned = 0;
  return project.milestones.map((item, index, list) => {
    if (index === list.length - 1) {
      return { ...item, durationDays: Math.max(0, Math.round((total - assigned) * 100) / 100) };
    }
    const days = Math.round((total * (item.paymentPct > 0 ? item.paymentPct : 100 / list.length) / weight) * 100) / 100;
    assigned += days;
    return { ...item, durationDays: days };
  });
}

export function applyConstructionRepairDocumentPreset(): Partial<ConstructionProject> {
  return {
    urbanismCertificateStatus: 'not_required',
    buildingPermitStatus: 'not_required',
    topographicStatus: 'not_required',
    projectStatus: 'execution',
  };
}

export function applyConstructionNewBuildChecklist(): Partial<ConstructionProject> {
  return {
    landRightsConfirmed: true,
    healthSafetyPlanIncluded: true,
    technicalBookIncluded: true,
    hiddenWorksRecordsIncluded: true,
    materialCertificatesIncluded: true,
    receptionAtCompletionIncluded: true,
    finalReceptionIncluded: true,
    technicalSupervisorAssigned: true,
    responsibleTechnicalExecutorAssigned: true,
  };
}

export function removeEmptyConstructionPhases(project: ConstructionProject): ConstructionProject {
  return { ...project, phases: project.phases.filter((phase) => phase.items.length > 0) };
}

export function firstConstructionPhaseNeedingWork(project: ConstructionProject): string | null {
  for (const phase of project.phases) {
    if (phaseNeedsAttention(phase)) return phase.id;
  }
  return null;
}
export function packagePhases(key:keyof typeof CONSTRUCTION_PACKAGES,locale:Locale):ConstructionPhase[]{ return CONSTRUCTION_PACKAGES[key].map((type)=>createConstructionPhase(type,locale,true)); }

export function applyConstructionPackage(project: ConstructionProject, key: keyof typeof CONSTRUCTION_PACKAGES, locale: Locale): ConstructionPhase[] {
  const templates = packagePhases(key, locale);
  const byType = new Map(templates.map((phase) => [phase.type, phase]));
  const merged = project.phases.map((phase) => {
    const template = byType.get(phase.type);
    if (!template) return phase;
    byType.delete(phase.type);
    return phase.items.length ? phase : { ...phase, items: template.items };
  });
  return sortConstructionPhases([...merged, ...byType.values()]);
}

export function constructionSourcePriceMdl(item: Pick<ConstructionItem, 'sourceCurrency'|'sourceUnitPrice'|'sourceExchangeRate'>): number {
  const rate = item.sourceCurrency === 'MDL' ? 1 : item.sourceExchangeRate;
  return Math.round(item.sourceUnitPrice * rate * 10000) / 10000;
}

export type ConstructionGeometryKind = 'excavation'|'concrete'|'masonry'|'strip_foundation'|'rebar';
export function constructionGeometryQuantity(kind: ConstructionGeometryKind, a: number, b: number, c: number, deduct = 0): number {
  const value = kind === 'masonry'
    ? Math.max(0, a * b - deduct) * c / 100
    : kind === 'concrete'
      ? a * c / 100
      : kind === 'strip_foundation'
        ? a * b * c
        : kind === 'rebar'
          ? a * b
          : a * b;
  return Math.round(Math.max(0, value) * 10000) / 10000;
}

export function constructionHasBillableWork(project: ConstructionProject): boolean {
  return project.phases.some((phase) => phase.items.some((item) => item.quantity > 0));
}

export type ConstructionIssue = { level: 'critical' | 'warning' | 'info'; step: 1 | 2 | 3 | 4 | 5; text: string };

export function collectConstructionIssues(project: ConstructionProject, ru: boolean): ConstructionIssue[] {
  const issues: ConstructionIssue[] = [];
  const labels = CONSTRUCTION_LABELS[ru ? 'ru' : 'ro'];
  if (!project.phases.length) {
    issues.push({ level: 'critical', step: 2, text: ru ? 'Добавьте этап или выберите готовый пример.' : 'Adăugați o etapă sau alegeți un exemplu pregătit.' });
  }
  const duplicatedTypes = duplicateConstructionPhaseTypes(project);
  if (duplicatedTypes.length) {
    issues.push({
      level: 'warning',
      step: 3,
      text: ru
        ? `Несколько этапов одного типа (возможны дубли в смете): ${duplicatedTypes.map((type) => labels.phases[type]).join(', ')}.`
        : `Mai multe etape de același tip (posibile dubluri în deviz): ${duplicatedTypes.map((type) => labels.phases[type]).join(', ')}.`,
    });
  }
  const recommended = CONSTRUCTION_WORK_TYPE_PACKAGE[project.workType];
  if (recommended && project.phases.length === 0) {
    const pkgLabel = recommended === 'house'
      ? (ru ? '«Частный дом»' : '„Casă individuală”')
      : (ru ? '«Реконструкция»' : '„Reconstrucție”');
    issues.push({
      level: 'info',
      step: 2,
      text: ru
        ? `Для выбранного типа работ подойдёт пример ${pkgLabel}.`
        : `Pentru tipul de lucrări ales, exemplul ${pkgLabel} este potrivit.`,
    });
  }
  if (project.workType === 'repair') {
    issues.push({
      level: 'info',
      step: 4,
      text: ru
        ? 'При ремонте certificat de urbanism / autorizație часто не требуются — отметьте «Не требуется».'
        : 'La reparații, certificatul de urbanism / autorizația pot fi marcate „Nu este necesar”.',
    });
  }
  const emptyPhases = project.phases.filter((phase) => phase.items.length === 0);
  if (emptyPhases.length) {
    issues.push({
      level: 'warning',
      step: 3,
      text: ru
        ? `Этапы без позиций: ${emptyPhases.map((phase) => phase.name || CONSTRUCTION_LABELS.ru.phases[phase.type]).join(', ')}.`
        : `Etape fără poziții: ${emptyPhases.map((phase) => phase.name || CONSTRUCTION_LABELS.ro.phases[phase.type]).join(', ')}.`,
    });
  }
  if (project.phases.length > 0 && !constructionHasBillableWork(project)) {
    issues.push({
      level: 'warning',
      step: 4,
      text: ru ? 'Укажите количество больше нуля хотя бы для одной позиции.' : 'Indicați o cantitate mai mare decât zero pentru cel puțin o poziție.',
    });
  }
  const pct = Math.round(project.milestones.reduce((sum, item) => sum + item.paymentPct, 0) * 100) / 100;
  if (project.milestones.length > 0 && pct !== 100) {
    issues.push({
      level: 'warning',
      step: 4,
      text: ru ? `Этапы оплаты: ${pct}%, нужно 100%.` : `Etape de plată: ${pct}%, trebuie 100%.`,
    });
  }
  const milestoneDays = Math.round(project.milestones.reduce((sum, item) => sum + item.durationDays, 0) * 100) / 100;
  if (project.milestones.length > 0 && project.totalDurationDays > 0 && milestoneDays !== project.totalDurationDays) {
    issues.push({ level: 'warning', step: 4, text: ru ? `Сроки платежей: ${milestoneDays} дн., общий срок: ${project.totalDurationDays} дн.` : `Durata plăților: ${milestoneDays} zile, termen total: ${project.totalDurationDays} zile.` });
  }
  return issues;
}

export function constructionSectionAdvanceBlock(project: ConstructionProject, section: 1 | 2 | 3 | 4 | 5, ru: boolean): string | undefined {
  if (section === 4 && !constructionHasBillableWork(project)) {
    return ru ? 'Добавьте объём работ.' : 'Adăugați volumul lucrărilor.';
  }
  return undefined;
}

export function getConstructionProject(value:unknown,locale:Locale='ru'):ConstructionProject {
  const fallback=createConstructionProject(); if(!value||typeof value!=='object'||Array.isArray(value)||(value as {version?:number}).version!==1)return fallback; const source=value as Partial<ConstructionProject>;
  const phases=Array.isArray(source.phases)?source.phases.filter((phase):phase is ConstructionPhase=>Boolean(phase&&typeof phase==='object')).map((phase)=>{const type=CONSTRUCTION_PHASE_TYPES.includes(phase.type)?phase.type:'other'; const base=createConstructionPhase(type,locale); const items=Array.isArray(phase.items)?phase.items.filter((item):item is ConstructionItem=>Boolean(item&&typeof item==='object')).map((item)=>({...createConstructionItem(),...item,id:typeof item.id==='string'?item.id:constructionId('item')})):[]; return {...base,...phase,type,id:typeof phase.id==='string'?phase.id:base.id,items};}):[];
  const milestones=Array.isArray(source.milestones)?source.milestones.filter((item):item is ConstructionMilestone=>Boolean(item&&typeof item==='object')).map((item)=>({...createConstructionMilestone(),...item,id:typeof item.id==='string'?item.id:constructionId('milestone')})):[];
  const { mode: _legacyMode, ...safeSource } = source as Partial<ConstructionProject> & { mode?: unknown };
  void _legacyMode;
  return {...fallback,...safeSource,version:1,phases:sortConstructionPhases(phases),milestones};
}
