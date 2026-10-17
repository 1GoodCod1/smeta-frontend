import type { Locale } from './types';

export type RoofMode='lite'|'pro';
export type RoofWorkType='new'|'replacement'|'repair';
export type RoofSystem='pitched'|'flat'|'mixed';
export type RoofShape='gable'|'hip'|'shed'|'flat'|'complex'|'other';
export type RoofGeometryMode='measured'|'rectangle';
export type RoofPhaseType='survey_safety'|'demolition'|'waste'|'temporary_protection'|'structure'|'deck'|'vapor_control'|'insulation'|'underlay'|'ventilation'|'covering'|'waterproofing'|'sheet_metal'|'fasteners'|'drainage'|'penetrations'|'snow_safety'|'access'|'logistics'|'fire_protection'|'quality_handover'|'other';
export type RoofResourceType='labor'|'material'|'equipment'|'subcontract';
export type RoofUnit='m2'|'m3'|'m'|'kg'|'pcs'|'hours'|'days'|'trip'|'set'|'lump';
export type RoofQuantityBasis='manual'|'roof_area'|'repair_area'|'asbestos_area'|'ridge'|'hips'|'valleys'|'eaves'|'verges'|'wall_junctions'|'parapets'|'gutters'|'downpipes'|'drains'|'overflows'|'chimneys'|'skylights'|'penetrations';
export type RoofDocumentStatus='unknown'|'not_required'|'required_missing'|'available';
export type RoofCoveringType='unknown'|'metal_tile'|'standing_seam'|'ceramic_tile'|'concrete_tile'|'bituminous_shingle'|'pvc_membrane'|'tpo_membrane'|'epdm_membrane'|'bituminous_roll'|'other';
export type RoofExistingCovering='none'|'unknown'|'asbestos_cement'|'metal'|'tile'|'bituminous'|'membrane'|'other';
export type RoofZone={id:string;name:string;system:'pitched'|'flat';shape:RoofShape;geometryMode:RoofGeometryMode;widthM:number;lengthM:number;overhangM:number;slopeDegrees:number;measuredAreaM2:number;repairAreaM2:number;coveringType:RoofCoveringType;existingCovering:RoofExistingCovering;asbestosAreaM2:number;insulationThicknessMm:number;insulationLambdaWmk:number;flatSlopePct:number;drainDiameterMm:number;ridgeM:number;hipsM:number;valleysM:number;eavesM:number;vergesM:number;wallJunctionsM:number;parapetsM:number;guttersM:number;downpipesM:number;drainsCount:number;emergencyOverflowsCount:number;chimneysCount:number;skylightsCount:number;penetrationsCount:number;notes:string};
export type RoofItem={id:string;templateKey:string;zoneId:string;phaseType:RoofPhaseType;name:string;resourceType:RoofResourceType;unit:RoofUnit;quantityBasis:RoofQuantityBasis;quantity:number;quantityFactor:number;reservePct:number;unitPriceMdl:number;description:string;acceptanceCriteria:string;quantitySource:'drawings'|'measurement'|'manufacturer'|'estimate'|'unknown';priceSource:'supplier_offer'|'catalog'|'contract'|'estimator'|'unknown';supplier:string;quoteDate:string;sourceCurrency:'MDL'|'EUR'|'USD'|'RON';sourceUnitPrice:number;sourceExchangeRate:number};
export type RoofMilestone={id:string;name:string;paymentPct:number;durationDays:number;acceptance:string};
export type RoofProject={version:1;mode:RoofMode;title:string;location:string;workType:RoofWorkType;roofSystem:RoofSystem;buildingHeightM:number;totalDurationDays:number;quoteValidDays:number;warrantyMonths:number;projectStatus:RoofDocumentStatus;permitStatus:RoofDocumentStatus;structuralAssessmentStatus:RoofDocumentStatus;snowWindLoadsConfirmed:boolean;thermalDesignConfirmed:boolean;drainageDesignConfirmed:boolean;fireSolutionConfirmed:boolean;materialCompatibilityConfirmed:boolean;manufacturerInstructionsIncluded:boolean;asbestosSurveyStatus:RoofDocumentStatus;asbestosHandlingIncluded:boolean;asbestosTransportIncluded:boolean;asbestosDisposalEvidenceIncluded:boolean;fallProtectionPlanIncluded:boolean;temporaryWeatherProtectionIncluded:boolean;substrateAccepted:boolean;moistureAccepted:boolean;hiddenWorksRecordsIncluded:boolean;materialCertificatesIncluded:boolean;photoRecordsIncluded:boolean;watertightnessTestIncluded:boolean;handoverIncluded:boolean;zones:RoofZone[];items:RoofItem[];milestones:RoofMilestone[]};

export const ROOF_PHASES:RoofPhaseType[]=['survey_safety','demolition','waste','temporary_protection','structure','deck','vapor_control','insulation','underlay','ventilation','covering','waterproofing','sheet_metal','fasteners','drainage','penetrations','snow_safety','access','logistics','fire_protection','quality_handover','other'];
export const ROOF_UNITS:RoofUnit[]=['m2','m3','m','kg','pcs','hours','days','trip','set','lump'];
export const ROOF_BASES:RoofQuantityBasis[]=['manual','roof_area','repair_area','asbestos_area','ridge','hips','valleys','eaves','verges','wall_junctions','parapets','gutters','downpipes','drains','overflows','chimneys','skylights','penetrations'];
export const ROOF_LABELS={
  ru:{phases:{survey_safety:'Обследование и безопасность',demolition:'Демонтаж',waste:'Отходы и вывоз',temporary_protection:'Временная защита',structure:'Несущая конструкция',deck:'Настил / основание',vapor_control:'Пароизоляция',insulation:'Теплоизоляция',underlay:'Подкровельная мембрана',ventilation:'Вентиляция кровли',covering:'Кровельное покрытие',waterproofing:'Гидроизоляционный ковёр',sheet_metal:'Доборные элементы и примыкания',fasteners:'Крепёжные элементы',drainage:'Водоотвод',penetrations:'Проходки и кровельные окна',snow_safety:'Снегобезопасность',access:'Высотный доступ',logistics:'Логистика',fire_protection:'Пожарная защита',quality_handover:'Контроль и сдача',other:'Другое'},resources:{labor:'Работа',material:'Материал',equipment:'Техника',subcontract:'Субподряд'},units:{m2:'м²',m3:'м³',m:'м',kg:'кг',pcs:'шт.',hours:'ч',days:'дн.',trip:'рейс',set:'компл.',lump:'лот'},bases:{manual:'Вручную',roof_area:'Площадь зоны',repair_area:'Площадь ремонта',ridge:'Конёк',hips:'Рёбра / вальмы',valleys:'Ендовы',eaves:'Карнизы',verges:'Фронтонные свесы',wall_junctions:'Примыкания к стенам',parapets:'Парапеты',gutters:'Желоба',downpipes:'Водосточные трубы',drains:'Воронки',overflows:'Аварийные переливы',chimneys:'Дымоходы',skylights:'Мансардные окна',penetrations:'Прочие проходки'}},
  ro:{phases:{survey_safety:'Releveu și siguranță',demolition:'Demontare',waste:'Deșeuri și evacuare',temporary_protection:'Protecție temporară',structure:'Structură portantă',deck:'Astereală / suport',vapor_control:'Controlul vaporilor',insulation:'Termoizolație',underlay:'Membrană suport',ventilation:'Ventilarea acoperișului',covering:'Învelitoare',waterproofing:'Sistem hidroizolant',sheet_metal:'Tinichigerie și racorduri',fasteners:'Elemente de fixare',drainage:'Evacuarea apelor',penetrations:'Străpungeri și ferestre',snow_safety:'Siguranță zăpadă',access:'Acces la înălțime',logistics:'Logistică',fire_protection:'Protecție la incendiu',quality_handover:'Control și predare',other:'Altele'},resources:{labor:'Manoperă',material:'Material',equipment:'Utilaj',subcontract:'Subcontract'},units:{m2:'m²',m3:'m³',m:'m',kg:'kg',pcs:'buc.',hours:'ore',days:'zile',trip:'cursă',set:'set',lump:'lot'},bases:{manual:'Manual',roof_area:'Suprafața zonei',repair_area:'Suprafața reparației',ridge:'Coamă',hips:'Muchii / șolduri',valleys:'Dolii',eaves:'Streașină',verges:'Margini fronton',wall_junctions:'Racorduri la pereți',parapets:'Aticuri',gutters:'Jgheaburi',downpipes:'Burlane',drains:'Receptoare',overflows:'Preaplinuri de urgență',chimneys:'Coșuri de fum',skylights:'Ferestre de mansardă',penetrations:'Alte străpungeri'}},
} as unknown as Record<Locale,{phases:Record<RoofPhaseType,string>;resources:Record<RoofResourceType,string>;units:Record<RoofUnit,string>;bases:Record<string,string>}>;
ROOF_LABELS.ru.bases.asbestos_area='Площадь асбестоцемента';
ROOF_LABELS.ro.bases.asbestos_area='Suprafața de azbociment';

export function roofId(prefix:string){return typeof crypto!=='undefined'&&'randomUUID'in crypto?`${prefix}-${crypto.randomUUID()}`:`${prefix}-${Date.now()}-${Math.random().toString(36).slice(2,8)}`}
export function createRoofZone(locale:Locale,system:'pitched'|'flat'='pitched',name?:string):RoofZone{return{id:roofId('roof'),name:name??(locale==='ru'?(system==='flat'?'Плоская кровля':'Основная крыша'):(system==='flat'?'Acoperiș plat':'Acoperiș principal')),system,shape:system==='flat'?'flat':'gable',geometryMode:'measured',widthM:0,lengthM:0,overhangM:0,slopeDegrees:system==='flat'?0:30,measuredAreaM2:0,repairAreaM2:0,coveringType:'unknown',existingCovering:'unknown',asbestosAreaM2:0,insulationThicknessMm:0,insulationLambdaWmk:0,flatSlopePct:0,drainDiameterMm:0,ridgeM:0,hipsM:0,valleysM:0,eavesM:0,vergesM:0,wallJunctionsM:0,parapetsM:0,guttersM:0,downpipesM:0,drainsCount:0,emergencyOverflowsCount:0,chimneysCount:0,skylightsCount:0,penetrationsCount:0,notes:''}}
export function createRoofItem(zoneId:string,phaseType:RoofPhaseType='covering',resourceType:RoofResourceType='labor',name='',basis:RoofQuantityBasis='manual'):RoofItem{return{id:roofId('item'),templateKey:'',zoneId,phaseType,name,resourceType,unit:roofBasisUnit(basis),quantityBasis:basis,quantity:0,quantityFactor:1,reservePct:0,unitPriceMdl:0,description:'',acceptanceCriteria:'',quantitySource:'unknown',priceSource:'unknown',supplier:'',quoteDate:'',sourceCurrency:'MDL',sourceUnitPrice:0,sourceExchangeRate:1}}
export function createRoofMilestone():RoofMilestone{return{id:roofId('milestone'),name:'',paymentPct:0,durationDays:0,acceptance:''}}
export function createRoofProject(locale:Locale):RoofProject{return{version:1,mode:'pro',title:'',location:'Chișinău',workType:'replacement',roofSystem:'pitched',buildingHeightM:0,totalDurationDays:0,quoteValidDays:7,warrantyMonths:0,projectStatus:'unknown',permitStatus:'unknown',structuralAssessmentStatus:'unknown',snowWindLoadsConfirmed:false,thermalDesignConfirmed:false,drainageDesignConfirmed:false,fireSolutionConfirmed:false,materialCompatibilityConfirmed:false,manufacturerInstructionsIncluded:false,asbestosSurveyStatus:'unknown',asbestosHandlingIncluded:false,asbestosTransportIncluded:false,asbestosDisposalEvidenceIncluded:false,fallProtectionPlanIncluded:false,temporaryWeatherProtectionIncluded:false,substrateAccepted:false,moistureAccepted:false,hiddenWorksRecordsIncluded:false,materialCertificatesIncluded:false,photoRecordsIncluded:false,watertightnessTestIncluded:false,handoverIncluded:false,zones:[createRoofZone(locale)],items:[],milestones:[]}}
export function roofZoneArea(zone:RoofZone){if(zone.geometryMode==='measured')return zone.measuredAreaM2;const footprint=Math.max(0,zone.widthM+zone.overhangM*2)*Math.max(0,zone.lengthM+zone.overhangM*2);if(zone.system==='flat')return round(footprint);const cos=Math.cos(Math.min(75,zone.slopeDegrees)*Math.PI/180);return cos>.1?round(footprint/cos):0}
export function roofBasisUnit(basis:RoofQuantityBasis):RoofUnit{if(basis==='roof_area'||basis==='repair_area'||basis==='asbestos_area')return'm2';if(['drains','overflows','chimneys','skylights','penetrations'].includes(basis))return'pcs';if(basis==='manual')return'pcs';return'm'}
export function roofBasisQuantity(item:RoofItem,zones:RoofZone[]){if(item.quantityBasis==='manual')return item.quantity;const zone=zones.find((row)=>row.id===item.zoneId);if(!zone)return 0;const values:Record<Exclude<RoofQuantityBasis,'manual'>,number>={roof_area:roofZoneArea(zone),repair_area:zone.repairAreaM2,asbestos_area:zone.asbestosAreaM2,ridge:zone.ridgeM,hips:zone.hipsM,valleys:zone.valleysM,eaves:zone.eavesM,verges:zone.vergesM,wall_junctions:zone.wallJunctionsM,parapets:zone.parapetsM,gutters:zone.guttersM,downpipes:zone.downpipesM,drains:zone.drainsCount,overflows:zone.emergencyOverflowsCount,chimneys:zone.chimneysCount,skylights:zone.skylightsCount,penetrations:zone.penetrationsCount};return values[item.quantityBasis]}
export function roofItemQuantity(item:RoofItem,zones:RoofZone[]){const base=roofBasisQuantity(item,zones);const converted=item.quantityBasis==='manual'?base:base*Math.max(0,item.quantityFactor);const reserveApplies=item.resourceType==='material'&&['m2','m3','m','kg','pcs','set'].includes(item.unit);return Math.round(converted*(reserveApplies?1+item.reservePct/100:1)*100)/100}
export function roofItemTotal(item:RoofItem,zones:RoofZone[]){return roofItemQuantity(item,zones)*item.unitPriceMdl}
export function roofTotals(project:RoofProject){let labor=0,material=0;for(const item of project.items){const total=roofItemTotal(item,project.zones);if(item.resourceType==='labor'||item.resourceType==='subcontract')labor+=total;else material+=total}return{labor,material,total:labor+material}}

type Starter=[RoofPhaseType,RoofResourceType,string,string,RoofQuantityBasis];
export type RoofPackageKey='pitched_cold'|'pitched_warm'|'flat_membrane'|'replacement'|'handover'|'local_repair'|'asbestos_replacement'|'drainage_details';
const PACKAGES:Record<RoofPackageKey,Starter[]>={
  pitched_cold:[['underlay','material','Membrană anticondens','Антиконденсатная мембрана','roof_area'],['underlay','labor','Montaj membrană','Монтаж мембраны','roof_area'],['deck','material','Șipci și contrașipci','Обрешётка и контробрешётка','roof_area'],['deck','labor','Montaj șipci','Монтаж обрешётки','roof_area'],['covering','material','Învelitoare','Кровельное покрытие','roof_area'],['covering','labor','Montaj învelitoare','Монтаж покрытия','roof_area'],['sheet_metal','material','Elemente de coamă','Коньковые элементы','ridge'],['sheet_metal','labor','Montaj coamă','Монтаж конька','ridge']],
  pitched_warm:[['vapor_control','material','Barieră de vapori','Пароизоляция','roof_area'],['vapor_control','labor','Montaj barieră de vapori','Монтаж пароизоляции','roof_area'],['insulation','material','Termoizolație','Теплоизоляция','roof_area'],['insulation','labor','Montaj termoizolație','Монтаж теплоизоляции','roof_area'],['ventilation','material','Contrașipci pentru canal ventilat','Контробрешётка вентзазора','roof_area'],['ventilation','labor','Realizare canal ventilat','Устройство вентзазора','roof_area'],['underlay','material','Membrană de difuzie','Диффузионная мембрана','roof_area'],['underlay','labor','Montaj membrană','Монтаж мембраны','roof_area'],['covering','material','Învelitoare','Кровельное покрытие','roof_area'],['covering','labor','Montaj învelitoare','Монтаж покрытия','roof_area']],
  flat_membrane:[['vapor_control','material','Barieră de vapori','Пароизоляция','roof_area'],['vapor_control','labor','Montaj barieră de vapori','Монтаж пароизоляции','roof_area'],['insulation','material','Termoizolație acoperiș plat','Утеплитель плоской кровли','roof_area'],['insulation','labor','Montaj termoizolație','Монтаж утеплителя','roof_area'],['waterproofing','material','Sistem hidroizolant','Гидроизоляционная система','roof_area'],['waterproofing','labor','Montaj sistem hidroizolant','Монтаж гидроизоляции','roof_area'],['drainage','material','Receptor pluvial','Водосточная воронка','drains'],['drainage','labor','Montaj receptor pluvial','Монтаж воронки','drains']],
  replacement:[['demolition','labor','Demontarea învelitorii existente','Демонтаж существующего покрытия','roof_area'],['demolition','equipment','Evacuarea deșeurilor','Вывоз отходов','manual'],['quality_handover','labor','Control final și predare','Финальный контроль и сдача','roof_area']],
  handover:[['quality_handover','labor','Control final și predare','Финальный контроль и сдача','roof_area']],
  local_repair:[['survey_safety','labor','Deschidere și diagnostic local','Локальное вскрытие и диагностика','repair_area'],['demolition','labor','Demontare locală','Локальный демонтаж','repair_area'],['deck','material','Reparația suportului','Ремонт основания','repair_area'],['waterproofing','material','Materiale de etanșare','Гидроизоляционные материалы','repair_area'],['waterproofing','labor','Etanșare și reparație locală','Герметизация и локальный ремонт','repair_area'],['quality_handover','labor','Controlul zonei reparate','Контроль отремонтированной зоны','repair_area']],
  asbestos_replacement:[['survey_safety','subcontract','Identificare și plan de lucru cu azbociment','Обследование и план работ с асбестоцементом','asbestos_area'],['demolition','subcontract','Demontare controlată fără fragmentare','Контролируемый демонтаж без разрушения листов','asbestos_area'],['waste','material','Ambalare și etichetare deșeuri','Упаковка и маркировка отходов','asbestos_area'],['waste','subcontract','Transport și predare deșeuri periculoase','Перевозка и законная передача опасных отходов','asbestos_area']],
  drainage_details:[['drainage','material','Jgheaburi și accesorii','Желоба и комплектующие','gutters'],['drainage','labor','Montaj jgheaburi','Монтаж желобов','gutters'],['drainage','material','Burlane și accesorii','Водосточные трубы и комплектующие','downpipes'],['drainage','labor','Montaj burlane','Монтаж водосточных труб','downpipes'],['drainage','material','Receptoare pluviale','Водосточные воронки','drains'],['drainage','labor','Montaj receptoare pluviale','Монтаж водосточных воронок','drains'],['drainage','material','Preaplinuri de urgență','Аварийные переливы','overflows'],['drainage','labor','Montaj preaplinuri','Монтаж аварийных переливов','overflows']],
};
export function roofPackage(key:keyof typeof PACKAGES,zoneId:string,locale:Locale){return PACKAGES[key].map(([phase,resource,ro,ru,basis],index)=>({...createRoofItem(zoneId,phase,resource,locale==='ru'?ru:ro,basis),templateKey:`${key}:${index}`}))}

export function roofSystemFromZones(zones:RoofZone[]):RoofSystem{const systems=new Set(zones.map((zone)=>zone.system));return systems.size>1?'mixed':systems.has('flat')?'flat':'pitched'}
export function roofItemStorageKey(item:RoofItem){return item.templateKey?`template:${item.templateKey}`:`custom:${item.phaseType}:${item.resourceType}:${item.quantityBasis}:${item.unit}:${item.name.trim().toLocaleLowerCase()}`}
export function getRoofProject(value:unknown,locale:Locale='ru'):RoofProject{const fallback=createRoofProject(locale);if(!value||typeof value!=='object'||Array.isArray(value)||(value as {version?:number}).version!==1)return fallback;const source=value as Partial<RoofProject>;const zones=Array.isArray(source.zones)?source.zones.filter((zone):zone is RoofZone=>Boolean(zone&&typeof zone==='object')).map((zone)=>({...createRoofZone(locale,zone.system==='flat'?'flat':'pitched'),...zone,id:typeof zone.id==='string'?zone.id:roofId('roof')})):[];const items=Array.isArray(source.items)?source.items.filter((item):item is RoofItem=>Boolean(item&&typeof item==='object')).map((item)=>{const fallbackItem=createRoofItem(typeof item.zoneId==='string'?item.zoneId:'',item.phaseType??'other');const hasFactor=typeof item.quantityFactor==='number'&&Number.isFinite(item.quantityFactor);const quantityBasis=item.quantityBasis??fallbackItem.quantityBasis;return{...fallbackItem,...item,id:typeof item.id==='string'?item.id:roofId('item'),templateKey:typeof item.templateKey==='string'?item.templateKey:'',quantityFactor:hasFactor?Math.max(0,item.quantityFactor):1,unit:hasFactor||quantityBasis==='manual'?(item.unit??fallbackItem.unit):roofBasisUnit(quantityBasis)};}):[];const milestones=Array.isArray(source.milestones)?source.milestones.filter((item):item is RoofMilestone=>Boolean(item&&typeof item==='object')).map((item)=>({...createRoofMilestone(),...item,id:typeof item.id==='string'?item.id:roofId('milestone')})):[];return{...fallback,...source,version:1,mode:'pro',roofSystem:roofSystemFromZones(zones),zones,items,milestones}}
function round(value:number){return Math.round(value*10000)/10000}

export function roofHasBillableWork(project: RoofProject): boolean {
  return project.items.some((item) => roofItemQuantity(item, project.zones) > 0);
}

export type RoofIssue = { level: 'critical' | 'warning'; step: 1 | 2 | 3 | 4 | 5; text: string };

export function collectRoofIssues(project: RoofProject, ru: boolean): RoofIssue[] {
  const issues: RoofIssue[] = [];
  if (!project.zones.length) {
    issues.push({ level: 'critical', step: 2, text: ru ? 'Добавьте кровельную зону.' : 'Adăugați o zonă de acoperiș.' });
  }
  const zonesWithoutArea = project.zones.filter((zone) => project.items.some((item) => item.zoneId === zone.id && item.quantityBasis === 'roof_area') && roofZoneArea(zone) <= 0);
  if (zonesWithoutArea.length) {
    issues.push({
      level: 'warning',
      step: 2,
      text: ru
        ? `Подтвердите площадь зон: ${zonesWithoutArea.map((zone) => zone.name).join(', ')}.`
        : `Confirmați suprafața zonelor: ${zonesWithoutArea.map((zone) => zone.name).join(', ')}.`,
    });
  }
  if (!project.items.length) {
    issues.push({ level: 'critical', step: 3, text: ru ? 'Выберите готовый состав или добавьте позиции.' : 'Alegeți un set pregătit sau adăugați poziții.' });
  }
  const zoneIds = new Set(project.zones.map((zone) => zone.id));
  const orphanCount = project.items.filter((item) => !zoneIds.has(item.zoneId)).length;
  if (orphanCount > 0) {
    issues.push({
      level: 'warning',
      step: 4,
      text: ru ? `Позиции без зоны: ${orphanCount}.` : `Poziții fără zonă: ${orphanCount}.`,
    });
  }
  const emptyZones = project.zones.filter(
    (zone) => project.items.some((item) => item.zoneId === zone.id) && !project.items.some((item) => item.zoneId === zone.id && roofItemQuantity(item, project.zones) > 0),
  );
  if (emptyZones.length) {
    issues.push({
      level: 'warning',
      step: 4,
      text: ru
        ? `Зоны без подтверждённого объёма: ${emptyZones.map((zone) => zone.name).join(', ')}.`
        : `Zone fără volum confirmat: ${emptyZones.map((zone) => zone.name).join(', ')}.`,
    });
  }
  if (project.items.length > 0 && !roofHasBillableWork(project)) {
    issues.push({
      level: 'warning',
      step: 4,
      text: ru ? 'Укажите геометрию или количество больше нуля хотя бы для одной позиции.' : 'Confirmați geometria sau o cantitate mai mare decât zero pentru cel puțin o poziție.',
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
  return issues;
}

export function roofSectionAdvanceBlock(project: RoofProject, section: 1 | 2 | 3 | 4 | 5, ru: boolean): string | undefined {
  if (section === 4 && !roofHasBillableWork(project)) {
    return ru ? 'Добавьте объём работ.' : 'Adăugați volumul lucrărilor.';
  }
  return undefined;
}

export function roofConfirmedAreaM2(project: RoofProject): number {
  return project.zones.reduce((sum, zone) => sum + roofZoneArea(zone), 0);
}
