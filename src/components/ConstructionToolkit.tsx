import { Building2, Calculator, ClipboardCheck, Copy, FileOutput, Layers3, PackagePlus, Plus, ShieldCheck, Trash2, Truck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { sectionReachBlock, type CompositionSection } from '../composition';
import type { EstimateResult, Locale } from '../types';
import {
  CONSTRUCTION_LABELS, CONSTRUCTION_PHASE_TYPES, CONSTRUCTION_UNITS, collectConstructionIssues, constructionHasBillableWork,
  constructionId, constructionItemTotal, constructionSectionAdvanceBlock, constructionTotals, createConstructionItem,
  createConstructionMilestone, createConstructionPhase, getConstructionProject, packagePhases, sortConstructionPhases,
  type ConstructionDocumentStatus, type ConstructionItem, type ConstructionMilestone, type ConstructionPhase,
  type ConstructionPhaseType, type ConstructionProject, type ConstructionResourceType, type ConstructionUnit,
} from '../construction-project';
import { SelectField } from './SelectField';
import { EstimatorPriceList, type EstimatorPriceEntry } from './EstimatorPrices';
import { mergeReviewIssues, ToolkitReviewCalculationStages, ToolkitReviewIssues, ToolkitReviewResultMoney, ToolkitReviewSection, ToolkitReviewShell } from './toolkit/CompositionReview';
import { ToolkitCheckOption, ToolkitExtrasBlock, ToolkitSheet, ToolkitTemplateActions, ToolkitTotal, ToolkitTotalsBar } from './toolkit/ToolkitLayout';
import { ToolkitTabs } from './toolkit/ToolkitTabs';

type Props = {
  locale: Locale;
  diagnostic: Record<string, unknown>;
  onApplyDiagnostic: (value: Record<string, unknown>) => void;
  section?: CompositionSection;
  onSectionChange?: (section: CompositionSection) => void;
  result?: EstimateResult | null;
};

const STEP_COPY: Array<{ id: CompositionSection; icon: typeof Building2; ru: string; ro: string }> = [
  { id: 1, icon: Building2, ru: 'Объект', ro: 'Obiect' },
  { id: 2, icon: PackagePlus, ru: 'Примеры', ro: 'Exemple' },
  { id: 3, icon: ClipboardCheck, ru: 'Позиции', ro: 'Poziții' },
  { id: 4, icon: ShieldCheck, ru: 'Сдача', ro: 'Predare' },
  { id: 5, icon: FileOutput, ru: 'Проверка', ro: 'Verificare' },
];

export function ConstructionToolkit({ locale, diagnostic, onApplyDiagnostic, section = 1, onSectionChange, result }: Props) {
  const ru = locale === 'ru';
  const labels = CONSTRUCTION_LABELS[locale];
  const project = useMemo(() => getConstructionProject(diagnostic.constructionProject, locale), [diagnostic.constructionProject, locale]);
  const [selectedId, setSelectedId] = useState('');
  const [phaseToAdd, setPhaseToAdd] = useState<ConstructionPhaseType>('foundations');
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [sectionBlockMessage, setSectionBlockMessage] = useState<string | null>(null);
  const step = section;
  const selected = project.phases.find((phase) => phase.id === selectedId) ?? project.phases[0];
  const issues = collectConstructionIssues(project, ru);
  const totals = constructionTotals(project);

  useEffect(() => {
    if (!diagnostic.constructionProject) {
      onApplyDiagnostic({ ...diagnostic, constructionProject: project, enabledWorkModules: [] });
    }
  }, [diagnostic, onApplyDiagnostic, project]);
  useEffect(() => {
    if (project.phases.length && !project.phases.some((phase) => phase.id === selectedId)) {
      setSelectedId(project.phases[0]?.id ?? '');
    }
  }, [project.phases, selectedId]);

  const commit = (next: ConstructionProject) => onApplyDiagnostic({
    ...diagnostic,
    constructionProject: { ...next, phases: sortConstructionPhases(next.phases) },
    enabledWorkModules: [],
  });
  const patch = (next: Partial<ConstructionProject>) => commit({ ...project, ...next });
  const updatePhase = (id: string, next: ConstructionPhase) => patch({ phases: project.phases.map((phase) => phase.id === id ? next : phase) });

  const goToSection = (target: CompositionSection) => {
    if (target === step) return;
    const block = sectionReachBlock(step, target, (current) => constructionSectionAdvanceBlock(project, current, ru));
    if (block) {
      setSectionBlockMessage(block);
      return;
    }
    setSectionBlockMessage(null);
    onSectionChange?.(target);
  };

  const addPackage = (key: 'house' | 'frame' | 'reconstruction') => {
    const existing = new Set(project.phases.map((phase) => phase.type));
    const added = packagePhases(key, locale).filter((phase) => !existing.has(phase.type));
    patch({ phases: [...project.phases, ...added] });
    if (added[0]) setSelectedId(added[0].id);
  };
  const addPhase = () => {
    const phase = createConstructionPhase(phaseToAdd, locale);
    patch({ phases: [...project.phases, phase] });
    setSelectedId(phase.id);
  };
  const addCalculated = (type: ConstructionPhaseType, items: ConstructionItem[]) => {
    const found = project.phases.find((phase) => phase.type === type);
    if (found) updatePhase(found.id, { ...found, items: [...found.items, ...items] });
    else {
      const phase = { ...createConstructionPhase(type, locale), items };
      patch({ phases: [...project.phases, phase] });
      setSelectedId(phase.id);
    }
  };
  const duplicatePhase = (phase: ConstructionPhase) => {
    const copy: ConstructionPhase = {
      ...phase,
      id: constructionId('phase'),
      name: `${phase.name} · ${ru ? 'копия' : 'copie'}`,
      items: phase.items.map((item) => ({ ...item, id: constructionId('item') })),
    };
    patch({ phases: [...project.phases, copy] });
    setSelectedId(copy.id);
  };

  return (
    <ToolkitSheet className="construction-sheet">
      <ToolkitTabs
        locale={locale}
        tabs={STEP_COPY}
        step={step}
        issues={issues}
        blockMessage={sectionBlockMessage}
        reachBlock={(target) => sectionReachBlock(step, target, (current) => constructionSectionAdvanceBlock(project, current, ru))}
        onSelect={goToSection}
        onBlocked={setSectionBlockMessage}
      />
      {step >= 2 && step <= 4 && (
        <ToolkitTotalsBar>
          <ToolkitTotal value={project.phases.length} label={ru ? 'этапов' : 'etape'} />
          <ToolkitTotal value={totals.items} label={ru ? 'позиций' : 'poziții'} />
          <ToolkitTotal value={money(project.grossAreaM2)} label={ru ? 'м² объекта' : 'm² obiect'} />
          <ToolkitTotal value={money(totals.total)} label="MDL" accent />
        </ToolkitTotalsBar>
      )}
      <article className="facade-card">
        {step === 1 && <ObjectStep project={project} locale={locale} onChange={patch} />}
        {step === 2 && (
          <>
            <ToolkitTemplateActions>
              <button type="button" onClick={() => addPackage('house')}><Plus size={14} /><Building2 size={16} /><b>{ru ? 'Частный дом' : 'Casă individuală'}</b></button>
              <button type="button" onClick={() => addPackage('frame')}><Plus size={14} /><Layers3 size={16} /><b>{ru ? 'Ж/б каркас' : 'Cadru din beton armat'}</b></button>
              <button type="button" onClick={() => addPackage('reconstruction')}><Plus size={14} /><Truck size={16} /><b>{ru ? 'Реконструкция' : 'Reconstrucție'}</b></button>
            </ToolkitTemplateActions>
            <p className="plumbing-inline-empty">{ru ? 'Готовые наборы добавляют типовые этапы с позициями. Уже существующие этапы того же типа не дублируются.' : 'Seturile pregătite adaugă etape tipice cu poziții. Etapele existente de același tip nu se dublează.'}</p>
            <div className="facade-fields construction-add-phase-row">
              <Choice label={ru ? 'Рабочий этап' : 'Etapă de lucru'} value={phaseToAdd} options={CONSTRUCTION_PHASE_TYPES.map((type) => [type, labels.phases[type]] as const)} onChange={(value) => setPhaseToAdd(value as ConstructionPhaseType)} />
              <button type="button" className="construction-add-phase-btn" onClick={addPhase}><Plus size={15} />{ru ? 'Добавить этап' : 'Adaugă etapa'}</button>
            </div>
            <GeometryTools locale={locale} onAdd={addCalculated} />
            {project.phases.length === 0 && (
              <div className="plumbing-empty"><Building2 size={30} /><strong>{ru ? 'Выберите пример или добавьте этап' : 'Alegeți un exemplu sau adăugați o etapă'}</strong></div>
            )}
          </>
        )}
        {step === 3 && (
          <div className="facade-master">
            <aside className="facade-zone-list">
              {project.phases.map((phase, index) => (
                <div key={phase.id} className={`facade-zone-row ${phase.id === selected?.id ? 'active' : ''}`}>
                  <button type="button" onClick={() => setSelectedId(phase.id)}>
                    <b>{phase.name || labels.phases[phase.type]}</b>
                    <small>{phase.items.length} {ru ? 'поз.' : 'poz.'}</small>
                  </button>
                  <span>
                    <button type="button" disabled={index === 0} onClick={() => patch({ phases: move(project.phases, index, index - 1) })} aria-label={ru ? 'Выше' : 'Mai sus'}>↑</button>
                    <button type="button" disabled={index === project.phases.length - 1} onClick={() => patch({ phases: move(project.phases, index, index + 1) })} aria-label={ru ? 'Ниже' : 'Mai jos'}>↓</button>
                    <button type="button" onClick={() => duplicatePhase(phase)} aria-label={ru ? 'Дублировать' : 'Duplică'}><Copy size={14} /></button>
                    <button type="button" onClick={() => setPendingDelete(phase.id)} aria-label={ru ? 'Удалить' : 'Șterge'}><Trash2 size={14} /></button>
                  </span>
                </div>
              ))}
            </aside>
            <div className="facade-zone-editor">
              {selected ? (
                <PhaseEditor phase={selected} locale={locale} onChange={(next) => updatePhase(selected.id, next)} />
              ) : (
                <div className="plumbing-empty"><ClipboardCheck size={30} /><strong>{ru ? 'Сначала добавьте этап на шаге «Примеры»' : 'Adăugați mai întâi o etapă la pasul „Exemple”'}</strong></div>
              )}
              {pendingDelete && (
                <div className="facade-confirm">
                  <strong>{ru ? `Удалить «${project.phases.find((phase) => phase.id === pendingDelete)?.name ?? ''}»?` : `Ștergeți „${project.phases.find((phase) => phase.id === pendingDelete)?.name ?? ''}”?`}</strong>
                  <span>
                    <button type="button" onClick={() => { patch({ phases: project.phases.filter((phase) => phase.id !== pendingDelete) }); setPendingDelete(null); }}>{ru ? 'Удалить' : 'Șterge'}</button>
                    <button type="button" onClick={() => setPendingDelete(null)}>{ru ? 'Отмена' : 'Anulează'}</button>
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
        {step === 4 && (
          <>
            <DocumentsStep project={project} locale={locale} onChange={patch} />
            <MilestonesStep project={project} locale={locale} onChange={patch} />
          </>
        )}
        {step === 5 && <ConstructionReview project={project} locale={locale} result={result} onJump={goToSection} />}
      </article>
    </ToolkitSheet>
  );
}

function ObjectStep({ project, locale, onChange }: { project: ConstructionProject; locale: Locale; onChange: (patch: Partial<ConstructionProject>) => void }) {
  const ru = locale === 'ru';
  return (
    <div className="facade-fields">
      <Text label={ru ? 'Название объекта' : 'Denumirea obiectului'} value={project.title} onChange={(title) => onChange({ title })} />
      <Text label={ru ? 'Адрес / населённый пункт' : 'Adresă / localitate'} value={project.location} onChange={(location) => onChange({ location })} />
      <Choice label={ru ? 'Тип объекта' : 'Tip obiect'} value={project.objectType} options={ru ? [['house', 'Частный дом'], ['multi_residential', 'Многоквартирный дом'], ['commercial', 'Коммерческое здание'], ['industrial', 'Промышленное / склад'], ['civil_works', 'Инженерное сооружение'], ['other', 'Другое']] : [['house', 'Casă individuală'], ['multi_residential', 'Bloc locativ'], ['commercial', 'Clădire comercială'], ['industrial', 'Industrial / depozit'], ['civil_works', 'Construcție inginerească'], ['other', 'Altul']]} onChange={(objectType) => onChange({ objectType: objectType as ConstructionProject['objectType'] })} />
      <Choice label={ru ? 'Характер работ' : 'Tip lucrări'} value={project.workType} options={ru ? [['new', 'Новое строительство'], ['extension', 'Пристройка / расширение'], ['reconstruction', 'Реконструкция'], ['repair', 'Ремонт']] : [['new', 'Construcție nouă'], ['extension', 'Extindere'], ['reconstruction', 'Reconstrucție'], ['repair', 'Reparație']]} onChange={(workType) => onChange({ workType: workType as ConstructionProject['workType'] })} />
      <Choice label={ru ? 'Заказчик' : 'Beneficiar'} value={project.customerType} options={ru ? [['private', 'Физическое лицо'], ['business', 'Компания'], ['public', 'Публичный заказчик']] : [['private', 'Persoană fizică'], ['business', 'Companie'], ['public', 'Autoritate publică']]} onChange={(customerType) => onChange({ customerType: customerType as ConstructionProject['customerType'] })} />
      <Num label={ru ? 'Общая площадь, м²' : 'Suprafață totală, m²'} value={project.grossAreaM2} max={10_000_000} onChange={(grossAreaM2) => onChange({ grossAreaM2 })} />
      <Num label={ru ? 'Количество уровней' : 'Număr niveluri'} value={project.floors} max={500} integer onChange={(floors) => onChange({ floors })} />
      <Num label={ru ? 'Общий срок, раб. дней' : 'Termen total, zile lucrătoare'} value={project.totalDurationDays} max={3650} onChange={(totalDurationDays) => onChange({ totalDurationDays })} />
      <Num label={ru ? 'Предложение действительно, дней' : 'Oferta valabilă, zile'} value={project.quoteValidDays} max={365} integer onChange={(quoteValidDays) => onChange({ quoteValidDays })} />
    </div>
  );
}

function PhaseEditor({ phase, locale, onChange }: { phase: ConstructionPhase; locale: Locale; onChange: (phase: ConstructionPhase) => void }) {
  const ru = locale === 'ru';
  const labels = CONSTRUCTION_LABELS[locale];
  const total = phase.items.reduce((sum, item) => sum + constructionItemTotal(item), 0);
  const add = (resourceType: ConstructionResourceType) => onChange({ ...phase, items: [...phase.items, createConstructionItem(resourceType)] });
  const seed = () => {
    const starter = createConstructionPhase(phase.type, locale, true);
    onChange({ ...phase, items: [...phase.items, ...starter.items.map((item) => ({ ...item, id: constructionId('item') }))] });
  };
  const changeType = (value: string) => {
    const type = value as ConstructionPhaseType;
    const usesDefaultName = Object.values(CONSTRUCTION_LABELS).some((set) => set.phases[phase.type] === phase.name);
    onChange({ ...phase, type, name: usesDefaultName ? labels.phases[type] : phase.name });
  };
  return (
    <>
      <div className="facade-fields">
        <Text label={ru ? 'Название этапа' : 'Denumirea etapei'} value={phase.name} onChange={(name) => onChange({ ...phase, name })} />
        <Choice label={ru ? 'Тип этапа' : 'Tip etapă'} value={phase.type} options={CONSTRUCTION_PHASE_TYPES.map((type) => [type, labels.phases[type]] as const)} onChange={changeType} />
        <Text label={ru ? 'Примечание' : 'Notă'} value={phase.notes} onChange={(notes) => onChange({ ...phase, notes })} />
        <Num label={ru ? 'Срок этапа, дней' : 'Durata etapei, zile'} value={phase.durationDays} max={3650} integer onChange={(durationDays) => onChange({ ...phase, durationDays })} />
      </div>
      <p className="hardware-sale">{ru ? 'Сумма этапа' : 'Total etapă'}: {money(total)} MDL</p>
      <div className="construction-add-items plumbing-add-zone joinery-extra-add">
        <button type="button" onClick={() => add('labor')}><Plus size={14} />{labels.resources.labor}</button>
        <button type="button" onClick={() => add('material')}><Plus size={14} />{labels.resources.material}</button>
        <button type="button" onClick={() => add('equipment')}><Plus size={14} />{labels.resources.equipment}</button>
        <button type="button" onClick={() => add('subcontract')}><Plus size={14} />{labels.resources.subcontract}</button>
        {phase.items.length === 0 && (
          <button type="button" className="seed" onClick={seed}><PackagePlus size={14} />{ru ? 'Типовые позиции' : 'Poziții tipice'}</button>
        )}
      </div>
      <div className="electrical-lines">
        {phase.items.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            locale={locale}
            onChange={(next) => onChange({ ...phase, items: phase.items.map((row) => row.id === item.id ? next : row) })}
            onDuplicate={() => onChange({ ...phase, items: [...phase.items, { ...item, id: constructionId('item'), name: `${item.name} · ${ru ? 'копия' : 'copie'}` }] })}
            onDelete={() => onChange({ ...phase, items: phase.items.filter((row) => row.id !== item.id) })}
          />
        ))}
      </div>
      {!phase.items.length && <p className="plumbing-inline-empty">{ru ? 'Добавьте позицию или типовой набор.' : 'Adăugați o poziție sau setul tipic.'}</p>}
    </>
  );
}

function ItemCard({ item, locale, onChange, onDuplicate, onDelete }: { item: ConstructionItem; locale: Locale; onChange: (item: ConstructionItem) => void; onDuplicate: () => void; onDelete: () => void }) {
  const ru = locale === 'ru';
  const labels = CONSTRUCTION_LABELS[locale];
  return (
    <article className={`electrical-line plumbing-route construction-item-card ${item.resourceType}`}>
      <header>
        <strong>{item.name || labels.resources[item.resourceType]}</strong>
        <span>
          <button type="button" aria-label={ru ? 'Дублировать' : 'Duplică'} onClick={onDuplicate}><Copy size={14} /></button>
          <button type="button" aria-label={ru ? 'Удалить' : 'Șterge'} onClick={onDelete}><Trash2 size={14} /></button>
        </span>
      </header>
      <div className="facade-fields">
        <span className="construction-resource-badge">{labels.resources[item.resourceType]}</span>
        <Text label={ru ? 'Позиция' : 'Poziție'} value={item.name} onChange={(name) => onChange({ ...item, name })} />
        <Choice label={ru ? 'Тип' : 'Tip'} value={item.resourceType} options={Object.entries(labels.resources)} onChange={(resourceType) => onChange({ ...item, resourceType: resourceType as ConstructionResourceType, reservePct: resourceType === 'material' ? item.reservePct : 0 })} />
        <Num label={ru ? 'Количество' : 'Cantitate'} value={item.quantity} max={100_000_000} onChange={(quantity) => onChange({ ...item, quantity })} />
        <Choice label={ru ? 'Ед.' : 'U.M.'} value={item.unit} options={CONSTRUCTION_UNITS.map((unit) => [unit, labels.units[unit]] as const)} onChange={(unit) => onChange({ ...item, unit: unit as ConstructionUnit })} />
        {item.resourceType === 'material' && <Num label={ru ? 'Запас, %' : 'Rezervă, %'} value={item.reservePct} max={100} onChange={(reservePct) => onChange({ ...item, reservePct })} />}
        <Choice label={ru ? 'Источник объёма' : 'Sursa cantității'} value={item.quantitySource} options={ru ? [['unknown', 'Не указан'], ['drawings', 'Чертежи'], ['takeoff', 'Ведомость объёмов'], ['site_measurement', 'Обмер на объекте'], ['supplier', 'Данные поставщика'], ['estimate', 'Предварительная оценка']] : [['unknown', 'Neindicată'], ['drawings', 'Planșe'], ['takeoff', 'Lista cantităților'], ['site_measurement', 'Măsurare în teren'], ['supplier', 'Date furnizor'], ['estimate', 'Estimare preliminară']]} onChange={(quantitySource) => onChange({ ...item, quantitySource: quantitySource as ConstructionItem['quantitySource'] })} />
        <label className="facade-span"><span>{ru ? 'Описание объёма' : 'Descrierea volumului'}</span><textarea value={item.description} maxLength={1200} onChange={(event) => onChange({ ...item, description: event.target.value })} /></label>
        <label className="facade-span"><span>{ru ? 'Критерий приёмки' : 'Criteriu de acceptare'}</span><textarea value={item.acceptanceCriteria} maxLength={1200} onChange={(event) => onChange({ ...item, acceptanceCriteria: event.target.value })} /></label>
        <Choice label={ru ? 'Источник цены' : 'Sursa prețului'} value={item.priceSource} options={ru ? [['unknown', 'Не указан'], ['supplier_offer', 'Предложение поставщика'], ['catalog', 'Каталог'], ['contract', 'Договор'], ['estimator', 'Оценка сметчика']] : [['unknown', 'Neindicată'], ['supplier_offer', 'Ofertă furnizor'], ['catalog', 'Catalog'], ['contract', 'Contract'], ['estimator', 'Estimare devizier']]} onChange={(priceSource) => onChange({ ...item, priceSource: priceSource as ConstructionItem['priceSource'] })} />
        <Text label={ru ? 'Поставщик' : 'Furnizor'} value={item.supplier} onChange={(supplier) => onChange({ ...item, supplier })} />
        <Text label={ru ? 'Дата предложения' : 'Data ofertei'} value={item.quoteDate} onChange={(quoteDate) => onChange({ ...item, quoteDate })} />
        <Choice label={ru ? 'Валюта закупки' : 'Valuta achiziției'} value={item.sourceCurrency} options={['MDL', 'EUR', 'USD', 'RON'].map((value) => [value, value] as const)} onChange={(sourceCurrency) => onChange({ ...item, sourceCurrency: sourceCurrency as ConstructionItem['sourceCurrency'], sourceExchangeRate: sourceCurrency === 'MDL' ? 1 : item.sourceExchangeRate })} />
        <Num label={ru ? 'Закупка за ед.' : 'Achiziție / unitate'} value={item.sourceUnitPrice} max={100_000_000} onChange={(sourceUnitPrice) => onChange({ ...item, sourceUnitPrice })} />
        {item.sourceCurrency !== 'MDL' && <Num label={ru ? 'Курс в MDL' : 'Curs în MDL'} value={item.sourceExchangeRate} max={10000} step={0.0001} onChange={(sourceExchangeRate) => onChange({ ...item, sourceExchangeRate })} />}
        <Num label={ru ? 'Цена за ед., MDL' : 'Preț unitar, MDL'} value={item.unitPriceMdl} max={100_000_000} onChange={(unitPriceMdl) => onChange({ ...item, unitPriceMdl })} />
      </div>
      <p className="hardware-sale">{ru ? 'Сумма' : 'Total'}: {money(constructionItemTotal(item))} MDL</p>
    </article>
  );
}

function DocumentsStep({ project, locale, onChange }: { project: ConstructionProject; locale: Locale; onChange: (patch: Partial<ConstructionProject>) => void }) {
  const ru = locale === 'ru';
  const statusOptions: ReadonlyArray<readonly [string, string]> = ru
    ? [['unknown', 'Не определено'], ['not_required', 'Не требуется'], ['required_missing', 'Требуется, но нет'], ['available', 'Получено / имеется']]
    : [['unknown', 'Neclar'], ['not_required', 'Nu este necesar'], ['required_missing', 'Necesar, lipsește'], ['available', 'Disponibil']];
  return (
    <>
      <div className="facade-fields">
        <Choice label={ru ? 'Состояние проекта' : 'Starea proiectului'} value={project.projectStatus} options={ru ? [['missing', 'Проекта нет'], ['concept', 'Эскиз / концепция'], ['execution', 'Рабочий проект'], ['verified', 'Проверенный рабочий проект']] : [['missing', 'Lipsește'], ['concept', 'Schiță / concept'], ['execution', 'Proiect de execuție'], ['verified', 'Proiect verificat']]} onChange={(projectStatus) => onChange({ projectStatus: projectStatus as ConstructionProject['projectStatus'] })} />
        <Choice label={ru ? 'Геология' : 'Studiu geotehnic'} value={project.geotechnicalStatus} options={statusOptions} onChange={(geotechnicalStatus) => onChange({ geotechnicalStatus: geotechnicalStatus as ConstructionDocumentStatus })} />
        <Choice label={ru ? 'Топосъёмка' : 'Ridicare topografică'} value={project.topographicStatus} options={statusOptions} onChange={(topographicStatus) => onChange({ topographicStatus: topographicStatus as ConstructionDocumentStatus })} />
        <Choice label={ru ? 'Градостроительный сертификат' : 'Certificat de urbanism'} value={project.urbanismCertificateStatus} options={statusOptions} onChange={(urbanismCertificateStatus) => onChange({ urbanismCertificateStatus: urbanismCertificateStatus as ConstructionDocumentStatus })} />
        <Choice label={ru ? 'Разрешение на строительство' : 'Autorizație de construire'} value={project.buildingPermitStatus} options={statusOptions} onChange={(buildingPermitStatus) => onChange({ buildingPermitStatus: buildingPermitStatus as ConstructionDocumentStatus })} />
      </div>
      <ToolkitExtrasBlock title={ru ? 'Приёмка и обязательства' : 'Recepție și obligații'}>
        <ToolkitCheckOption checked={project.landRightsConfirmed} onChange={() => onChange({ landRightsConfirmed: !project.landRightsConfirmed })} label={ru ? 'Право на участок подтверждено' : 'Dreptul asupra terenului este confirmat'} />
        <ToolkitCheckOption checked={project.technicalSupervisorAssigned} onChange={() => onChange({ technicalSupervisorAssigned: !project.technicalSupervisorAssigned })} label={ru ? 'Технадзор заказчика назначен' : 'Dirigintele de șantier al beneficiarului este desemnat'} />
        <ToolkitCheckOption checked={project.responsibleTechnicalExecutorAssigned} onChange={() => onChange({ responsibleTechnicalExecutorAssigned: !project.responsibleTechnicalExecutorAssigned })} label={ru ? 'Ответственный исполнитель назначен' : 'Responsabilul tehnic al executantului este desemnat'} />
        <ToolkitCheckOption checked={project.authorSupervisionIncluded} onChange={() => onChange({ authorSupervisionIncluded: !project.authorSupervisionIncluded })} label={ru ? 'Авторский надзор включён' : 'Supravegherea de autor este inclusă'} />
        <ToolkitCheckOption checked={project.healthSafetyPlanIncluded} onChange={() => onChange({ healthSafetyPlanIncluded: !project.healthSafetyPlanIncluded })} label={ru ? 'План безопасности включён' : 'Planul de securitate este inclus'} />
        <ToolkitCheckOption checked={project.technicalBookIncluded} onChange={() => onChange({ technicalBookIncluded: !project.technicalBookIncluded })} label={ru ? 'Техническая книга включена' : 'Cartea tehnică este inclusă'} />
        <ToolkitCheckOption checked={project.hiddenWorksRecordsIncluded} onChange={() => onChange({ hiddenWorksRecordsIncluded: !project.hiddenWorksRecordsIncluded })} label={ru ? 'Акты скрытых работ включены' : 'Procesele-verbale pentru lucrări ascunse sunt incluse'} />
        <ToolkitCheckOption checked={project.materialCertificatesIncluded} onChange={() => onChange({ materialCertificatesIncluded: !project.materialCertificatesIncluded })} label={ru ? 'Документы качества материалов включены' : 'Documentele de calitate ale materialelor sunt incluse'} />
        <ToolkitCheckOption checked={project.receptionAtCompletionIncluded} onChange={() => onChange({ receptionAtCompletionIncluded: !project.receptionAtCompletionIncluded })} label={ru ? 'Приёмка по завершении включена' : 'Recepția la terminare este inclusă'} />
        <ToolkitCheckOption checked={project.finalReceptionIncluded} onChange={() => onChange({ finalReceptionIncluded: !project.finalReceptionIncluded })} label={ru ? 'Финальная приёмка включена' : 'Recepția finală este inclusă'} />
      </ToolkitExtrasBlock>
    </>
  );
}

function MilestonesStep({ project, locale, onChange }: { project: ConstructionProject; locale: Locale; onChange: (patch: Partial<ConstructionProject>) => void }) {
  const ru = locale === 'ru';
  const pct = Math.round(project.milestones.reduce((sum, item) => sum + item.paymentPct, 0) * 100) / 100;
  const update = (id: string, next: Partial<ConstructionMilestone>) => onChange({ milestones: project.milestones.map((item) => item.id === id ? { ...item, ...next } : item) });
  return (
    <section className="construction-milestones-block">
      <div className="electrical-section-title">
        <h3>{ru ? 'График оплаты' : 'Grafic de plată'} · {money(pct)}%</h3>
        <button type="button" onClick={() => onChange({ milestones: [...project.milestones, createConstructionMilestone()] })}><Plus size={14} />{ru ? 'Добавить платёж' : 'Adaugă plata'}</button>
      </div>
      <div className="electrical-lines">
        {project.milestones.map((item) => (
          <article key={item.id} className="electrical-line plumbing-route">
            <header>
              <strong>{item.name || '—'}</strong>
              <button type="button" aria-label={ru ? 'Удалить' : 'Șterge'} onClick={() => onChange({ milestones: project.milestones.filter((row) => row.id !== item.id) })}><Trash2 size={14} /></button>
            </header>
            <div className="facade-fields">
              <Text label={ru ? 'Платёж' : 'Plată'} value={item.name} onChange={(name) => update(item.id, { name })} />
              <Num label="%" value={item.paymentPct} max={100} onChange={(paymentPct) => update(item.id, { paymentPct })} />
              <Num label={ru ? 'Срок, дней' : 'Termen, zile'} value={item.durationDays} max={3650} integer onChange={(durationDays) => update(item.id, { durationDays })} />
              <Text label={ru ? 'Условие приёмки' : 'Condiție de acceptare'} value={item.acceptance} onChange={(acceptance) => update(item.id, { acceptance })} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ConstructionReview({ project, locale, result, onJump }: { project: ConstructionProject; locale: Locale; result?: EstimateResult | null; onJump: (section: CompositionSection) => void }) {
  const ru = locale === 'ru';
  const labels = CONSTRUCTION_LABELS[locale];
  const issues = mergeReviewIssues(collectConstructionIssues(project, ru), result);
  const totals = constructionTotals(project);
  return (
    <ToolkitReviewShell>
      <ToolkitReviewSection title={ru ? 'Обзор' : 'Rezumat'}>
        <div className="facade-metrics">
          <span><b>{project.title || project.location || (ru ? 'Объект' : 'Obiect')}</b><small>{labels.phases[project.phases[0]?.type ?? 'other']}</small></span>
          <span><b>{project.phases.length}</b><small>{ru ? 'этапов' : 'etape'}</small></span>
          <span><b>{totals.items}</b><small>{ru ? 'позиций' : 'poziții'}</small></span>
          <span><b>{money(project.grossAreaM2)}</b><small>m²</small></span>
          <span><b>{money(totals.total)}</b><small>MDL</small></span>
        </div>
        {result && constructionHasBillableWork(project) && <ToolkitReviewResultMoney locale={locale} result={result} />}
      </ToolkitReviewSection>
      {result && <ToolkitReviewCalculationStages locale={locale} result={result} />}
      <ToolkitReviewSection title={ru ? 'Этапы' : 'Etape'}>
        <div className="facade-table">
          {project.phases.map((phase) => (
            <div key={phase.id} className="facade-line">
              <div className="facade-line-title">
                <strong>{phase.name || labels.phases[phase.type]}</strong>
                <small>{phase.items.length} {ru ? 'поз.' : 'poz.'}</small>
              </div>
              <span className="facade-line-source">{money(phase.items.reduce((sum, item) => sum + constructionItemTotal(item), 0))} MDL</span>
            </div>
          ))}
          {!project.phases.length && <p className="plumbing-inline-empty">{ru ? 'Этапов нет.' : 'Nu sunt etape.'}</p>}
        </div>
      </ToolkitReviewSection>
      <ToolkitReviewIssues locale={locale} issues={issues} onJump={onJump} />
    </ToolkitReviewShell>
  );
}

function GeometryTools({ locale, onAdd }: { locale: Locale; onAdd: (type: ConstructionPhaseType, items: ConstructionItem[]) => void }) {
  const ru = locale === 'ru';
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<'excavation' | 'concrete' | 'masonry'>('excavation');
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [c, setC] = useState(0);
  const [deduct, setDeduct] = useState(0);
  const [target, setTarget] = useState<ConstructionPhaseType>('foundations');
  const volume = kind === 'masonry'
    ? Math.max(0, a * b - deduct) * c / 100
    : kind === 'concrete'
      ? a * c / 100
      : a * b;
  const rounded = Math.round(volume * 10000) / 10000;
  const apply = () => {
    if (rounded <= 0) return;
    if (kind === 'excavation') {
      const item = createConstructionItem('equipment', ru ? 'Механизированная выемка' : 'Excavație mecanizată', 'm3');
      item.quantity = rounded;
      item.quantitySource = 'takeoff';
      onAdd('excavation', [item]);
    } else {
      const material = createConstructionItem('material', kind === 'concrete' ? (ru ? 'Бетон' : 'Beton') : (ru ? 'Кладочные материалы' : 'Materiale de zidărie'), 'm3');
      const labor = createConstructionItem('labor', kind === 'concrete' ? (ru ? 'Укладка бетона' : 'Turnare beton') : (ru ? 'Кладочные работы' : 'Execuție zidărie'), 'm3');
      material.quantity = labor.quantity = rounded;
      material.quantitySource = labor.quantitySource = 'takeoff';
      onAdd(kind === 'masonry' ? 'masonry' : target, [material, labor]);
    }
  };
  return (
    <section className="construction-geometry construction-sheet-geometry">
      <button type="button" className="construction-geometry-toggle" onClick={() => setOpen(!open)}>
        <Calculator size={18} />
        <span><b>{ru ? 'Геометрические калькуляторы' : 'Calculatoare geometrice'}</b><small>{ru ? 'Переносят только подтверждённый объём' : 'Transferă doar cantitatea confirmată'}</small></span>
        <span>{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div className="construction-geometry-body facade-fields">
          <Choice label={ru ? 'Расчёт' : 'Calcul'} value={kind} options={ru ? [['excavation', 'Выемка: площадь × глубина'], ['concrete', 'Бетон: площадь × толщина'], ['masonry', 'Кладка: (длина × высота − проёмы) × толщина']] : [['excavation', 'Excavație: suprafață × adâncime'], ['concrete', 'Beton: suprafață × grosime'], ['masonry', 'Zidărie: (lungime × înălțime − goluri) × grosime']]} onChange={(value) => setKind(value as typeof kind)} />
          {kind === 'concrete' && <Choice label={ru ? 'Этап' : 'Etapă'} value={target} options={(['foundations', 'basement', 'ground_floor', 'concrete_frame', 'slabs', 'stairs', 'retaining_walls'] as ConstructionPhaseType[]).map((type) => [type, CONSTRUCTION_LABELS[locale].phases[type]] as const)} onChange={(value) => setTarget(value as ConstructionPhaseType)} />}
          <Num label={kind === 'masonry' ? (ru ? 'Длина, м' : 'Lungime, m') : (ru ? 'Площадь, м²' : 'Suprafață, m²')} value={a} max={10_000_000} onChange={setA} />
          {kind !== 'concrete' && <Num label={kind === 'masonry' ? (ru ? 'Высота, м' : 'Înălțime, m') : (ru ? 'Глубина, м' : 'Adâncime, m')} value={b} max={100_000} onChange={setB} />}
          {kind !== 'excavation' && <Num label={ru ? 'Толщина, см' : 'Grosime, cm'} value={c} max={10_000} onChange={setC} />}
          {kind === 'masonry' && <Num label={ru ? 'Проёмы, м²' : 'Goluri, m²'} value={deduct} max={10_000_000} onChange={setDeduct} />}
          <p className="hardware-sale">{ru ? 'Результат' : 'Rezultat'}: {money(rounded)} m³</p>
          <button type="button" className="construction-add-phase-btn" disabled={rounded <= 0} onClick={apply}><Plus size={14} />{ru ? 'Добавить в смету' : 'Adaugă în deviz'}</button>
        </div>
      )}
    </section>
  );
}

export function ConstructionPricingEditor({ locale, diagnostic, onApplyDiagnostic }: Pick<Props, 'locale' | 'diagnostic' | 'onApplyDiagnostic'>) {
  const project = getConstructionProject(diagnostic.constructionProject, locale);
  const entries: EstimatorPriceEntry[] = [];
  const values: Record<string, number> = {};
  for (const phase of project.phases) {
    for (const item of phase.items) {
      if (item.quantity <= 0) continue;
      const key = `item:${item.id}`;
      entries.push({
        key,
        description: `${phase.name || CONSTRUCTION_LABELS[locale].phases[phase.type]} — ${item.name || CONSTRUCTION_LABELS[locale].resources[item.resourceType]}`,
        unit: constructionPriceUnit(item.unit),
        kind: item.resourceType === 'material' || item.resourceType === 'equipment' ? 'material' : 'labor',
      });
      if (item.unitPriceMdl > 0) values[key] = item.unitPriceMdl;
    }
  }
  const apply = (next: Record<string, number>) => onApplyDiagnostic({
    ...diagnostic,
    constructionProject: {
      ...project,
      phases: project.phases.map((phase) => ({
        ...phase,
        items: phase.items.map((item) => ({ ...item, unitPriceMdl: next[`item:${item.id}`] ?? 0 })),
      })),
    },
    enabledWorkModules: [],
  });
  return <EstimatorPriceList categorySlug="constructii" locale={locale} entries={entries} values={values} onChange={apply} groupByKind />;
}

function Choice({ label, value, options, onChange }: { label: string; value: string; options: ReadonlyArray<readonly [string, string]> | Array<[string, string]>; onChange: (value: string) => void }) {
  return <SelectField className="plumbing-toolkit-select" label={label} value={value} options={options.map(([v, l]) => ({ value: v, label: l }))} onChange={onChange} />;
}
function Text({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label><span>{label}</span><input value={value} maxLength={240} onChange={(event) => onChange(event.target.value)} /></label>;
}
function Num({ label, value, max, integer, step = 0.01, onChange }: { label: string; value: number; max: number; integer?: boolean; step?: number; onChange: (value: number) => void }) {
  return <label><span>{label}</span><input type="number" min="0" max={max} step={integer ? 1 : step} value={value || ''} placeholder="0" onChange={(event) => { const next = bounded(event.target.value, max); onChange(integer ? Math.round(next) : next); }} /></label>;
}
function bounded(raw: string, max: number): number {
  const value = Number(raw);
  return Number.isFinite(value) ? Math.round(Math.max(0, Math.min(max, value)) * 10000) / 10000 : 0;
}
function money(value: number): string {
  return new Intl.NumberFormat('ro-MD', { maximumFractionDigits: 2 }).format(value);
}
function constructionPriceUnit(unit: ConstructionUnit) {
  return ({ m2: 'm2', m3: 'm3', m: 'm', kg: 'kg', pcs: 'buc', hours: 'ore', days: 'zi', trip: 'cursa', set: 'set', lump: 'lot' } as const)[unit];
}
function move<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  if (item === undefined) return items;
  next.splice(to, 0, item);
  return next;
}
