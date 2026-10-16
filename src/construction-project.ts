import type { Locale } from './types';

export type ConstructionMode = 'lite' | 'pro';
export type ConstructionWorkType = 'new' | 'extension' | 'reconstruction' | 'repair';
export type ConstructionObjectType = 'house' | 'multi_residential' | 'commercial' | 'industrial' | 'civil_works' | 'other';
export type ConstructionPhaseType = 'engineering' | 'site_setup' | 'demolition' | 'site_clearance' | 'excavation' | 'subbase' | 'foundations' | 'piles' | 'basement' | 'waterproofing' | 'drainage' | 'ground_floor' | 'concrete_frame' | 'slabs' | 'precast' | 'masonry' | 'stairs' | 'retaining_walls' | 'roof_structure' | 'rough_utilities' | 'quality_control' | 'equipment' | 'logistics' | 'handover' | 'other';
export type ConstructionResourceType = 'labor' | 'material' | 'equipment' | 'subcontract';
export type ConstructionUnit = 'm2' | 'm3' | 'm' | 'kg' | 'pcs' | 'hours' | 'days' | 'trip' | 'set' | 'lump';
export type ConstructionItem = { id:string; name:string; resourceType:ConstructionResourceType; unit:ConstructionUnit; quantity:number; reservePct:number; unitPriceMdl:number; description:string; acceptanceCriteria:string; quantitySource:'drawings'|'takeoff'|'site_measurement'|'supplier'|'estimate'|'unknown'; priceSource:'supplier_offer'|'catalog'|'contract'|'estimator'|'unknown'; supplier:string; quoteDate:string; sourceCurrency:'MDL'|'EUR'|'USD'|'RON'; sourceUnitPrice:number; sourceExchangeRate:number };
export type ConstructionPhase = { id:string; type:ConstructionPhaseType; name:string; notes:string; durationDays:number; items:ConstructionItem[] };
export type ConstructionMilestone = { id:string; name:string; paymentPct:number; durationDays:number; acceptance:string };
export type ConstructionDocumentStatus = 'unknown'|'not_required'|'required_missing'|'available';
export type ConstructionProject = { version:1; mode:ConstructionMode; title:string; location:string; objectType:ConstructionObjectType; workType:ConstructionWorkType; customerType:'private'|'business'|'public'; grossAreaM2:number; floors:number; quoteValidDays:number; totalDurationDays:number; projectStatus:'missing'|'concept'|'execution'|'verified'; geotechnicalStatus:ConstructionDocumentStatus; topographicStatus:ConstructionDocumentStatus; urbanismCertificateStatus:ConstructionDocumentStatus; buildingPermitStatus:ConstructionDocumentStatus; landRightsConfirmed:boolean; technicalSupervisorAssigned:boolean; responsibleTechnicalExecutorAssigned:boolean; authorSupervisionIncluded:boolean; healthSafetyPlanIncluded:boolean; technicalBookIncluded:boolean; hiddenWorksRecordsIncluded:boolean; materialCertificatesIncluded:boolean; receptionAtCompletionIncluded:boolean; finalReceptionIncluded:boolean; phases:ConstructionPhase[]; milestones:ConstructionMilestone[] };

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
export function createConstructionProject():ConstructionProject { return {version:1,mode:'lite',title:'',location:'',objectType:'house',workType:'new',customerType:'private',grossAreaM2:0,floors:0,quoteValidDays:7,totalDurationDays:0,projectStatus:'missing',geotechnicalStatus:'unknown',topographicStatus:'unknown',urbanismCertificateStatus:'unknown',buildingPermitStatus:'unknown',landRightsConfirmed:false,technicalSupervisorAssigned:false,responsibleTechnicalExecutorAssigned:false,authorSupervisionIncluded:false,healthSafetyPlanIncluded:false,technicalBookIncluded:false,hiddenWorksRecordsIncluded:false,materialCertificatesIncluded:false,receptionAtCompletionIncluded:false,finalReceptionIncluded:false,phases:[],milestones:[]}; }
export function createConstructionItem(resourceType:ConstructionResourceType='labor', name='', unit:ConstructionUnit='pcs'):ConstructionItem { return {id:constructionId('item'),name,resourceType,unit,quantity:0,reservePct:0,unitPriceMdl:0,description:'',acceptanceCriteria:'',quantitySource:'unknown',priceSource:'unknown',supplier:'',quoteDate:'',sourceCurrency:'MDL',sourceUnitPrice:0,sourceExchangeRate:1}; }
export function createConstructionPhase(type:ConstructionPhaseType,locale:Locale,withStarters=false):ConstructionPhase { const labels=CONSTRUCTION_LABELS[locale]; return {id:constructionId('phase'),type,name:labels.phases[type],notes:'',durationDays:0,items:withStarters?STARTERS[type].map(([resource,unit,ro,ru])=>createConstructionItem(resource,locale==='ru'?ru:ro,unit)):[]}; }
export function createConstructionMilestone():ConstructionMilestone { return {id:constructionId('milestone'),name:'',paymentPct:0,durationDays:0,acceptance:''}; }
export function constructionItemQuantity(item:ConstructionItem):number { return item.quantity*(item.resourceType==='material'?1+item.reservePct/100:1); }
export function constructionItemTotal(item:ConstructionItem):number { return constructionItemQuantity(item)*item.unitPriceMdl; }
export function constructionTotals(project:ConstructionProject){ const items=project.phases.flatMap((phase)=>phase.items); const labor=items.filter((item)=>item.resourceType==='labor'||item.resourceType==='subcontract').reduce((sum,item)=>sum+constructionItemTotal(item),0); const material=items.filter((item)=>item.resourceType==='material'||item.resourceType==='equipment').reduce((sum,item)=>sum+constructionItemTotal(item),0); return {labor,material,total:labor+material,items:items.length}; }
export function packagePhases(key:keyof typeof CONSTRUCTION_PACKAGES,locale:Locale):ConstructionPhase[]{ return CONSTRUCTION_PACKAGES[key].map((type)=>createConstructionPhase(type,locale,true)); }

export function constructionHasBillableWork(project: ConstructionProject): boolean {
  return project.phases.some((phase) => phase.items.some((item) => item.quantity > 0));
}

export type ConstructionIssue = { level: 'critical' | 'warning'; step: 1 | 2 | 3 | 4 | 5; text: string };

export function collectConstructionIssues(project: ConstructionProject, ru: boolean): ConstructionIssue[] {
  const issues: ConstructionIssue[] = [];
  if (!project.phases.length) {
    issues.push({ level: 'critical', step: 2, text: ru ? 'Добавьте этап или выберите готовый пример.' : 'Adăugați o etapă sau alegeți un exemplu pregătit.' });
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
  return {...fallback,...source,version:1,phases:sortConstructionPhases(phases),milestones};
}
