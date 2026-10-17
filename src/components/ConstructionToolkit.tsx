import { Building2, Calculator, CalendarClock, ClipboardCheck, Copy, FileOutput, Filter, GitMerge, Layers3, PackagePlus, Plus, ShieldCheck, Sparkles, Trash2, Truck, Wand2 } from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { sectionReachBlock, type CompositionSection } from '../composition';
import type { EstimateResult, Locale } from '../types';
import {
  CONSTRUCTION_LABELS, CONSTRUCTION_MILESTONE_PRESETS, CONSTRUCTION_PHASE_TYPES, CONSTRUCTION_UNITS, applyConstructionPackage, applyConstructionNewBuildChecklist, applyConstructionRepairDocumentPreset, collectConstructionIssues, constructionCompleteness, constructionGeometryQuantity, constructionHasBillableWork,
  constructionBarTotals, constructionId, constructionItemTotal, constructionPhaseStatus, constructionResourceLineCounts, constructionSectionAdvanceBlock, constructionSourcePriceMdl, constructionTotals, createConstructionItem,
  createConstructionMilestone, createConstructionPhase, distributeConstructionMilestoneDurations, duplicateConstructionPhaseTypes, firstConstructionPhaseNeedingWork, hasLegacyConstructiiDiagnostic, mergeDuplicateConstructionPhases, migrateLegacyConstructionProject, phaseNeedsAttention, removeEmptyConstructionPhases, resolveConstructionProject, sortConstructionPhases, syncConstructionTotalDurationFromPhases,
  type ConstructionDocumentStatus, type ConstructionItem, type ConstructionMilestone, type ConstructionPhase,
  type ConstructionGeometryKind, type ConstructionPhaseType, type ConstructionProject, type ConstructionResourceType, type ConstructionUnit,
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
  { id: 4, icon: ShieldCheck, ru: 'Документы и оплата', ro: 'Documente & plăți' },
  { id: 5, icon: FileOutput, ru: 'Проверка', ro: 'Verificare' },
];

export function ConstructionToolkit({ locale, diagnostic, onApplyDiagnostic, section = 1, onSectionChange, result }: Props) {
  const ru = locale === 'ru';
  const labels = CONSTRUCTION_LABELS[locale];
  const project = useMemo(() => resolveConstructionProject(diagnostic, locale), [diagnostic, locale]);
  const [selectedId, setSelectedId] = useState('');
  const [phaseToAdd, setPhaseToAdd] = useState<ConstructionPhaseType>('foundations');
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [sectionBlockMessage, setSectionBlockMessage] = useState<string | null>(null);
  const [onlyIncompletePhases, setOnlyIncompletePhases] = useState(false);
  const [mergeNotice, setMergeNotice] = useState<string | null>(null);
  const step = section;
  const selected = project.phases.find((phase) => phase.id === selectedId) ?? project.phases[0];
  const issues = collectConstructionIssues(project, ru);
  const totals = constructionBarTotals(project, result);
  const lineCounts = constructionResourceLineCounts(project);
  const completeness = constructionCompleteness(project);
  const duplicateTypes = duplicateConstructionPhaseTypes(project);
  const visiblePhases = useMemo(
    () => (onlyIncompletePhases ? project.phases.filter(phaseNeedsAttention) : project.phases),
    [onlyIncompletePhases, project.phases],
  );

  useEffect(() => {
    if (!diagnostic.constructionProject) {
      const initial = hasLegacyConstructiiDiagnostic(diagnostic)
        ? migrateLegacyConstructionProject(diagnostic, locale)
        : project;
      onApplyDiagnostic({ ...diagnostic, constructionProject: initial, enabledWorkModules: [] });
    }
  }, [diagnostic, locale, onApplyDiagnostic, project]);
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
    const phases = applyConstructionPackage(project, key, locale);
    patch({ phases });
    if (!selectedId && phases[0]) setSelectedId(phases[0].id);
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
  const mergeDuplicates = () => {
    const { project: merged, mergedTypes } = mergeDuplicateConstructionPhases(project, locale);
    patch(merged);
    setMergeNotice(
      mergedTypes.length
        ? (ru
          ? `Объединено типов этапов: ${mergedTypes.map((type) => labels.phases[type]).join(', ')}. Одинаковые позиции сложены по количеству.`
          : `S-au combinat etapele: ${mergedTypes.map((type) => labels.phases[type]).join(', ')}. Pozițiile identice au cantități cumulate.`)
        : (ru ? 'Дубликатов этапов не было.' : 'Nu existau etape duplicate.'),
    );
    if (merged.phases[0]) setSelectedId(merged.phases[0].id);
  };
  const jumpToIncomplete = () => {
    const id = firstConstructionPhaseNeedingWork(project);
    if (!id) return;
    setSelectedId(id);
    onSectionChange?.(3);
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
      {step === 5 && project.phases.length > 0 && (
        <ConstructionProgressStrip locale={locale} completeness={completeness} onJumpPrices={jumpToIncomplete} />
      )}
      {mergeNotice && (
        <p className="construction-toolkit-note finishing-calc-note" role="status">{mergeNotice}</p>
      )}
      {step >= 2 && step <= 4 && project.phases.length > 0 && (
        <ConstructionSummaryPanel
          locale={locale}
          ru={ru}
          completeness={completeness}
          totals={totals}
          lineCounts={lineCounts}
          phaseCount={project.phases.length}
          onJumpIncomplete={jumpToIncomplete}
        />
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
            <div className="facade-fields construction-add-phase-row">
              <Choice label={ru ? 'Рабочий этап' : 'Etapă de lucru'} value={phaseToAdd} options={CONSTRUCTION_PHASE_TYPES.map((type) => [type, labels.phases[type]] as const)} onChange={(value) => setPhaseToAdd(value as ConstructionPhaseType)} />
              <button type="button" className="construction-add-phase-btn" onClick={addPhase}><Plus size={15} />{ru ? 'Добавить этап' : 'Adaugă etapa'}</button>
            </div>
            <GeometryTools locale={locale} onAdd={addCalculated} />
            {duplicateTypes.length > 0 && (
              <div className="construction-quick-actions">
                <button type="button" className="construction-primary" onClick={mergeDuplicates}>
                  <GitMerge size={15} />
                  {ru ? 'Объединить дубликаты этапов' : 'Unește etapele duplicate'}
                </button>
              </div>
            )}
            {project.phases.length === 0 && (
              <div className="plumbing-empty"><Building2 size={30} /><strong>{ru ? 'Выберите пример или добавьте этап' : 'Alegeți un exemplu sau adăugați o etapă'}</strong></div>
            )}
          </>
        )}
        {step === 3 && (
          <div className="construction-positions-layout">
            <div className="construction-quick-actions construction-phase-toolbar">
              <button type="button" className={onlyIncompletePhases ? 'active' : ''} onClick={() => setOnlyIncompletePhases(!onlyIncompletePhases)}>
                <Filter size={14} />
                {ru ? 'Только незавершённые' : 'Doar incomplete'}
              </button>
              {duplicateTypes.length > 0 && (
                <button type="button" onClick={mergeDuplicates}><GitMerge size={14} />{ru ? 'Объединить дубликаты' : 'Unește duplicate'}</button>
              )}
              <button type="button" onClick={() => patch(removeEmptyConstructionPhases(project))}><Trash2 size={14} />{ru ? 'Убрать пустые этапы' : 'Elimină etape goale'}</button>
              {firstConstructionPhaseNeedingWork(project) && (
                <button type="button" className="seed" onClick={jumpToIncomplete}><Sparkles size={14} />{ru ? 'К первой проблеме' : 'Prima problemă'}</button>
              )}
            </div>
            <aside className="construction-phase-nav" aria-label={ru ? 'Этапы' : 'Etape'}>
              {visiblePhases.map((phase) => {
                const active = phase.id === selected?.id;
                const title = phase.name || labels.phases[phase.type];
                return (
                  <article key={phase.id} className={`construction-phase-nav-item${active ? ' active' : ''}`}>
                    <button type="button" className="construction-phase-nav-select" onClick={() => setSelectedId(phase.id)}>
                      <span className="construction-phase-nav-title">{title}</span>
                      <span className="construction-phase-nav-meta">
                        <span className={`construction-phase-dot ${constructionPhaseStatus(phase)}`} aria-hidden />
                        {phase.items.length} {ru ? 'поз.' : 'poz.'}
                      </span>
                    </button>
                    <div className="construction-phase-nav-actions">
                      <button type="button" onClick={() => duplicatePhase(phase)} aria-label={ru ? 'Дублировать' : 'Duplică'}><Copy size={14} /></button>
                      <button type="button" className="danger" onClick={() => setPendingDelete(phase.id)} aria-label={ru ? 'Удалить' : 'Șterge'}><Trash2 size={14} /></button>
                    </div>
                  </article>
                );
              })}
              {!visiblePhases.length && (
                <p className="plumbing-inline-empty">{ru ? 'Все этапы выглядят готовыми — снимите фильтр.' : 'Toate etapele par gata — dezactivați filtrul.'}</p>
              )}
            </aside>
            <div className="construction-phase-workspace">
              {selected && !visiblePhases.some((phase) => phase.id === selected.id) ? (
                <div className="plumbing-empty"><Filter size={30} /><strong>{ru ? 'Этап скрыт фильтром' : 'Etapa este ascunsă de filtru'}</strong></div>
              ) : selected ? (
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
            <MilestonesStep project={project} locale={locale} onChange={patch} estimateTotalMdl={result?.totals.grandTotalWithVat} />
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
      <p className="plumbing-inline-empty facade-span">{ru ? 'Площадь объекта не подставляет объёмы автоматически — укажите количества в позициях или калькуляторе.' : 'Suprafața nu generează cantități automat — completați pozițiile sau calculatorul geometric.'}</p>
      <Num label={ru ? 'Количество уровней' : 'Număr niveluri'} value={project.floors} max={500} integer onChange={(floors) => onChange({ floors })} />
      <Num label={ru ? 'Общий срок, раб. дней' : 'Termen total, zile lucrătoare'} value={project.totalDurationDays} max={3650} onChange={(totalDurationDays) => onChange({ totalDurationDays })} />
      <button type="button" className="construction-add-phase-btn" onClick={() => onChange({ totalDurationDays: syncConstructionTotalDurationFromPhases(project) })}>
        <CalendarClock size={14} />
        {ru ? 'Срок = сумма активных этапов' : 'Termen = suma etapelor active'}
      </button>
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
    <div className="construction-phase-editor">
      <section className="construction-stage-card">
        <header className="construction-stage-card__head">
          <h3>{phase.name || labels.phases[phase.type]}</h3>
          <p>{ru ? 'Сумма этапа' : 'Total etapă'}: <b>{money(total)} MDL</b></p>
        </header>
        <div className="facade-fields construction-stage-card__fields">
          <Text label={ru ? 'Название этапа' : 'Denumirea etapei'} value={phase.name} onChange={(name) => onChange({ ...phase, name })} />
          <Choice label={ru ? 'Тип этапа' : 'Tip etapă'} value={phase.type} options={CONSTRUCTION_PHASE_TYPES.map((type) => [type, labels.phases[type]] as const)} onChange={changeType} />
          <Num label={ru ? 'Срок, дней' : 'Durata, zile'} value={phase.durationDays} max={3650} integer onChange={(durationDays) => onChange({ ...phase, durationDays })} />
          <Text label={ru ? 'Примечание' : 'Notă'} value={phase.notes} onChange={(notes) => onChange({ ...phase, notes })} />
        </div>
        <div className="construction-add-items construction-stage-card__add">
        <button type="button" onClick={() => add('labor')}><Plus size={14} />{labels.resources.labor}</button>
        <button type="button" onClick={() => add('material')}><Plus size={14} />{labels.resources.material}</button>
        <button type="button" onClick={() => add('equipment')}><Plus size={14} />{labels.resources.equipment}</button>
        <button type="button" onClick={() => add('subcontract')}><Plus size={14} />{labels.resources.subcontract}</button>
        {phase.items.length === 0 && (
          <button type="button" className="seed" onClick={seed}><PackagePlus size={14} />{ru ? 'Типовые позиции' : 'Poziții tipice'}</button>
        )}
        </div>
      </section>
      <section className="construction-positions-list" aria-label={ru ? 'Позиции этапа' : 'Poziții etapă'}>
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
        {!phase.items.length && <p className="plumbing-inline-empty">{ru ? 'Добавьте позицию или типовой набор.' : 'Adăugați o poziție sau setul tipic.'}</p>}
      </section>
    </div>
  );
}

function ItemCard({ item, locale, onChange, onDuplicate, onDelete }: { item: ConstructionItem; locale: Locale; onChange: (item: ConstructionItem) => void; onDuplicate: () => void; onDelete: () => void }) {
  const ru = locale === 'ru';
  const labels = CONSTRUCTION_LABELS[locale];
  const lineTotal = constructionItemTotal(item);
  const needsPrice = item.quantity > 0 && item.unitPriceMdl <= 0;
  return (
    <article className={`construction-position-card${needsPrice ? ' needs-price' : ''}`}>
      <header className="construction-position-card__head">
        <label className="construction-position-card__title">
          <span>{ru ? 'Позиция' : 'Poziție'}</span>
          <input
            value={item.name}
            placeholder={labels.resources[item.resourceType]}
            maxLength={240}
            onChange={(event) => onChange({ ...item, name: event.target.value })}
          />
        </label>
        <div className="construction-position-card__tools">
          <button type="button" aria-label={ru ? 'Дублировать' : 'Duplică'} onClick={onDuplicate}><Copy size={14} /></button>
          <button type="button" className="danger" aria-label={ru ? 'Удалить' : 'Șterge'} onClick={onDelete}><Trash2 size={14} /></button>
        </div>
      </header>
      <div className={`facade-fields construction-position-card__body${item.resourceType === 'material' ? ' is-material' : ''}`}>
        <Choice
          label={ru ? 'Тип' : 'Tip'}
          value={item.resourceType}
          options={Object.entries(labels.resources)}
          onChange={(resourceType) => onChange({ ...item, resourceType: resourceType as ConstructionResourceType, reservePct: resourceType === 'material' ? item.reservePct : 0 })}
        />
        <Num label={ru ? 'Количество' : 'Cantitate'} value={item.quantity} max={100_000_000} onChange={(quantity) => onChange({ ...item, quantity })} />
        <Choice label={ru ? 'Ед.' : 'U.M.'} value={item.unit} options={CONSTRUCTION_UNITS.map((unit) => [unit, labels.units[unit]] as const)} onChange={(unit) => onChange({ ...item, unit: unit as ConstructionUnit })} />
        {item.resourceType === 'material' && <Num label={ru ? 'Запас, %' : 'Rezervă, %'} value={item.reservePct} max={100} onChange={(reservePct) => onChange({ ...item, reservePct })} />}
      </div>
      <footer className="construction-position-card__foot">{money(lineTotal)} MDL</footer>
      <details className="construction-evidence">
        <summary>{ru ? 'Обоснование объёма, цены и приёмки' : 'Justificarea cantității, prețului și recepției'}</summary>
        <div className="facade-fields">
          <Choice label={ru ? 'Источник объёма' : 'Sursa cantității'} value={item.quantitySource} options={ru ? [['unknown', 'Не указан'], ['drawings', 'Чертежи'], ['takeoff', 'Ведомость объёмов'], ['site_measurement', 'Обмер на объекте'], ['supplier', 'Данные поставщика'], ['estimate', 'Предварительная оценка']] : [['unknown', 'Neindicată'], ['drawings', 'Planșe'], ['takeoff', 'Lista cantităților'], ['site_measurement', 'Măsurare în teren'], ['supplier', 'Date furnizor'], ['estimate', 'Estimare preliminară']]} onChange={(quantitySource) => onChange({ ...item, quantitySource: quantitySource as ConstructionItem['quantitySource'] })} />
          <Choice label={ru ? 'Источник цены' : 'Sursa prețului'} value={item.priceSource} options={ru ? [['unknown', 'Не указан'], ['supplier_offer', 'Предложение поставщика'], ['catalog', 'Каталог'], ['contract', 'Договор'], ['estimator', 'Оценка сметчика']] : [['unknown', 'Neindicată'], ['supplier_offer', 'Ofertă furnizor'], ['catalog', 'Catalog'], ['contract', 'Contract'], ['estimator', 'Estimare devizier']]} onChange={(priceSource) => onChange({ ...item, priceSource: priceSource as ConstructionItem['priceSource'] })} />
          <Text label={ru ? 'Поставщик' : 'Furnizor'} value={item.supplier} onChange={(supplier) => onChange({ ...item, supplier })} />
          <DateField label={ru ? 'Дата предложения' : 'Data ofertei'} value={item.quoteDate} onChange={(quoteDate) => onChange({ ...item, quoteDate })} />
          <Choice label={ru ? 'Валюта закупки' : 'Valuta achiziției'} value={item.sourceCurrency} options={['MDL', 'EUR', 'USD', 'RON'].map((value) => [value, value] as const)} onChange={(rawCurrency) => { const sourceCurrency = rawCurrency as ConstructionItem['sourceCurrency']; const next = { ...item, sourceCurrency, sourceExchangeRate: sourceCurrency === 'MDL' ? 1 : item.sourceExchangeRate }; onChange({ ...next, unitPriceMdl: constructionSourcePriceMdl(next) }); }} />
          <Num label={ru ? 'Закупка за ед.' : 'Achiziție / unitate'} value={item.sourceUnitPrice} max={100_000_000} onChange={(sourceUnitPrice) => { const next = { ...item, sourceUnitPrice }; onChange({ ...next, unitPriceMdl: constructionSourcePriceMdl(next) }); }} />
          {item.sourceCurrency !== 'MDL' && <Num label={ru ? 'Курс в MDL' : 'Curs în MDL'} value={item.sourceExchangeRate} max={10000} step={0.0001} onChange={(sourceExchangeRate) => { const next = { ...item, sourceExchangeRate }; onChange({ ...next, unitPriceMdl: constructionSourcePriceMdl(next) }); }} />}
          <label className="facade-span"><span>{ru ? 'Описание объёма' : 'Descrierea volumului'}</span><textarea value={item.description} maxLength={1200} onChange={(event) => onChange({ ...item, description: event.target.value })} /></label>
          <label className="facade-span"><span>{ru ? 'Критерий приёмки' : 'Criteriu de acceptare'}</span><textarea value={item.acceptanceCriteria} maxLength={1200} onChange={(event) => onChange({ ...item, acceptanceCriteria: event.target.value })} /></label>
        </div>
      </details>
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
      <div className="construction-quick-actions">
        {project.workType === 'repair' && (
          <button type="button" className="seed" onClick={() => onChange(applyConstructionRepairDocumentPreset())}>
            <Wand2 size={14} />
            {ru ? 'Пресет «Ремонт» для документов' : 'Preset „Reparație” pentru acte'}
          </button>
        )}
        <button type="button" className="seed" onClick={() => onChange(applyConstructionNewBuildChecklist())}>
          <Sparkles size={14} />
          {ru ? 'Чеклист сдачи объекта' : 'Checklist predare obiect'}
        </button>
      </div>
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

function MilestonesStep({ project, locale, onChange, estimateTotalMdl }: { project: ConstructionProject; locale: Locale; onChange: (patch: Partial<ConstructionProject>) => void; estimateTotalMdl?: number }) {
  const ru = locale === 'ru';
  const pct = Math.round(project.milestones.reduce((sum, item) => sum + item.paymentPct, 0) * 100) / 100;
  const update = (id: string, next: Partial<ConstructionMilestone>) => onChange({ milestones: project.milestones.map((item) => item.id === id ? { ...item, ...next } : item) });
  const applyPreset = (presetId: string) => {
    const preset = CONSTRUCTION_MILESTONE_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    onChange({
      milestones: preset.milestones.map((item) => ({
        ...createConstructionMilestone(),
        ...item,
        id: constructionId('milestone'),
      })),
    });
  };
  return (
    <section className="construction-milestones-block">
      <div className="electrical-section-title">
        <h3>{ru ? 'График оплаты' : 'Grafic de plată'} · {money(pct)}%</h3>
        <button type="button" onClick={() => onChange({ milestones: [...project.milestones, createConstructionMilestone()] })}><Plus size={14} />{ru ? 'Добавить платёж' : 'Adaugă plata'}</button>
      </div>
      <div className="construction-add-items plumbing-add-zone joinery-extra-add">
        {CONSTRUCTION_MILESTONE_PRESETS.map((preset) => (
          <button key={preset.id} type="button" className="seed" onClick={() => applyPreset(preset.id)}>{ru ? preset.ru : preset.ro}</button>
        ))}
        <button type="button" onClick={() => onChange({ milestones: distributeConstructionMilestoneDurations(project) })}>
          <CalendarClock size={14} />
          {ru ? 'Распределить сроки по %' : 'Repartizează zilele după %'}
        </button>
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
              {estimateTotalMdl != null && estimateTotalMdl > 0 && item.paymentPct > 0 && (
                <label><span>{ru ? 'Сумма, MDL' : 'Sumă, MDL'}</span><input readOnly value={money(estimateTotalMdl * item.paymentPct / 100)} /></label>
              )}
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
  const [kind, setKind] = useState<ConstructionGeometryKind>('excavation');
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [c, setC] = useState(0);
  const [deduct, setDeduct] = useState(0);
  const [target, setTarget] = useState<ConstructionPhaseType>('foundations');
  const rounded = constructionGeometryQuantity(kind, a, b, c, deduct);
  const resultUnit = kind === 'rebar' ? 'kg' : 'm³';
  const apply = () => {
    if (rounded <= 0) return;
    if (kind === 'excavation') {
      const item = createConstructionItem('equipment', ru ? 'Механизированная выемка' : 'Excavație mecanizată', 'm3');
      item.quantity = rounded;
      item.quantitySource = 'takeoff';
      onAdd('excavation', [item]);
    } else if (kind === 'rebar') {
      const material = createConstructionItem('material', ru ? 'Арматура' : 'Armătură', 'kg');
      material.quantity = rounded;
      material.quantitySource = 'takeoff';
      onAdd(target, [material]);
    } else {
      const concreteKind = kind === 'concrete' || kind === 'strip_foundation';
      const material = createConstructionItem('material', concreteKind ? (ru ? 'Бетон' : 'Beton') : (ru ? 'Кладочные материалы' : 'Materiale de zidărie'), 'm3');
      const labor = createConstructionItem('labor', concreteKind ? (ru ? 'Укладка бетона' : 'Turnare beton') : (ru ? 'Кладочные работы' : 'Execuție zidărie'), 'm3');
      material.quantity = labor.quantity = rounded;
      material.quantitySource = labor.quantitySource = 'takeoff';
      onAdd(kind === 'masonry' ? 'masonry' : kind === 'strip_foundation' ? 'foundations' : target, [material, labor]);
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
          <Choice label={ru ? 'Расчёт' : 'Calcul'} value={kind} options={ru ? [['excavation', 'Выемка: площадь × глубина'], ['concrete', 'Бетон: площадь × толщина'], ['strip_foundation', 'Ленточный фундамент: длина × ширина × высота'], ['masonry', 'Кладка: (длина × высота − проёмы) × толщина'], ['rebar', 'Арматура: бетон × расход кг/м³']] : [['excavation', 'Excavație: suprafață × adâncime'], ['concrete', 'Beton: suprafață × grosime'], ['strip_foundation', 'Fundație continuă: lungime × lățime × înălțime'], ['masonry', 'Zidărie: (lungime × înălțime − goluri) × grosime'], ['rebar', 'Armătură: beton × consum kg/m³']]} onChange={(value) => setKind(value as ConstructionGeometryKind)} />
          {(kind === 'concrete' || kind === 'rebar') && <Choice label={ru ? 'Этап' : 'Etapă'} value={target} options={(['foundations', 'basement', 'ground_floor', 'concrete_frame', 'slabs', 'stairs', 'retaining_walls'] as ConstructionPhaseType[]).map((type) => [type, CONSTRUCTION_LABELS[locale].phases[type]] as const)} onChange={(value) => setTarget(value as ConstructionPhaseType)} />}
          <Num label={kind === 'masonry' || kind === 'strip_foundation' ? (ru ? 'Длина, м' : 'Lungime, m') : kind === 'rebar' ? (ru ? 'Объём бетона, м³' : 'Volum beton, m³') : (ru ? 'Площадь, м²' : 'Suprafață, m²')} value={a} max={10_000_000} onChange={setA} />
          {kind !== 'concrete' && <Num label={kind === 'masonry' ? (ru ? 'Высота, м' : 'Înălțime, m') : kind === 'strip_foundation' ? (ru ? 'Ширина, м' : 'Lățime, m') : kind === 'rebar' ? (ru ? 'Расход, кг/м³' : 'Consum, kg/m³') : (ru ? 'Глубина, м' : 'Adâncime, m')} value={b} max={100_000} onChange={setB} />}
          {(kind === 'concrete' || kind === 'masonry') && <Num label={ru ? 'Толщина, см' : 'Grosime, cm'} value={c} max={10_000} onChange={setC} />}
          {kind === 'strip_foundation' && <Num label={ru ? 'Высота, м' : 'Înălțime, m'} value={c} max={1000} onChange={setC} />}
          {kind === 'masonry' && <Num label={ru ? 'Проёмы, м²' : 'Goluri, m²'} value={deduct} max={10_000_000} onChange={setDeduct} />}
          <p className="hardware-sale">{ru ? 'Результат' : 'Rezultat'}: {money(rounded)} {resultUnit}</p>
          <button type="button" className="construction-add-phase-btn" disabled={rounded <= 0} onClick={apply}><Plus size={14} />{ru ? 'Добавить в смету' : 'Adaugă în deviz'}</button>
        </div>
      )}
    </section>
  );
}

function ConstructionSummaryPanel({
  locale,
  ru,
  completeness,
  totals,
  lineCounts,
  phaseCount,
  onJumpIncomplete,
}: {
  locale: Locale;
  ru: boolean;
  completeness: ReturnType<typeof constructionCompleteness>;
  totals: ReturnType<typeof constructionBarTotals>;
  lineCounts: ReturnType<typeof constructionResourceLineCounts>;
  phaseCount: number;
  onJumpIncomplete?: () => void;
}) {
  const volumeAccent = completeness.withQuantity > 0 && completeness.withQuantity < totals.items;
  const totalLabel = totals.source === 'estimate' ? (ru ? 'итог с НДС' : 'total cu TVA') : (ru ? 'итог' : 'total');
  return (
    <section className="construction-summary-panel" aria-label={ru ? 'Сводка состава' : 'Rezumat compoziție'}>
      <ConstructionProgressStrip locale={locale} completeness={completeness} onJumpPrices={onJumpIncomplete} embedded />
      <div className="construction-summary-block">
        <h3 className="construction-summary-block-title">{ru ? 'Состав' : 'Componență'}</h3>
        <div className="construction-summary-row construction-summary-row--5">
          <SummaryMetric value={phaseCount} label={ru ? 'этапов' : 'etape'} />
          <SummaryMetric value={totals.items} label={ru ? 'позиций' : 'poziții'} />
          <SummaryMetric value={lineCounts.labor} label={ru ? 'работ' : 'manoperă'} />
          <SummaryMetric value={lineCounts.material} label={ru ? 'материалов' : 'materiale'} />
          <SummaryMetric value={completeness.withQuantity} label={ru ? 'с объёмом' : 'cu cant.'} accent={volumeAccent} warn={completeness.withQuantity === 0 && totals.items > 0} />
        </div>
      </div>
      <div className="construction-summary-block">
        <h3 className="construction-summary-block-title">{ru ? 'Суммы, MDL' : 'Sume, MDL'}</h3>
        <div className="construction-summary-row construction-summary-row--3">
          <SummaryMetric value={money(totals.labor)} label={ru ? 'работы' : 'manoperă'} />
          <SummaryMetric value={money(totals.material)} label={ru ? 'материалы' : 'materiale'} />
          <SummaryMetric value={money(totals.total)} label={totalLabel} accent money />
        </div>
      </div>
    </section>
  );
}

function SummaryMetric({
  value,
  label,
  accent,
  warn,
  money: moneyStyle,
}: {
  value: ReactNode;
  label: string;
  accent?: boolean;
  warn?: boolean;
  money?: boolean;
}) {
  return (
    <div className={['construction-summary-metric', accent && 'accent', warn && 'warn', moneyStyle && 'money'].filter(Boolean).join(' ')}>
      <b>{value}</b>
      <small>{label}</small>
    </div>
  );
}

function ConstructionProgressStrip({
  locale,
  completeness,
  onJumpPrices,
  embedded,
}: {
  locale: Locale;
  completeness: ReturnType<typeof constructionCompleteness>;
  onJumpPrices?: () => void;
  embedded?: boolean;
}) {
  const ru = locale === 'ru';
  if (!completeness.itemsTotal) return null;
  return (
    <div className={['construction-progress-strip', embedded && 'embedded'].filter(Boolean).join(' ')} role="status">
      <div className="construction-progress-labels">
        <span>{ru ? 'Объёмы' : 'Cantități'} <b>{completeness.quantityReadyPct}%</b></span>
        <span>{ru ? 'Цены' : 'Prețuri'} <b>{completeness.priceReadyPct}%</b></span>
        <small>
          {completeness.withQuantity}/{completeness.itemsTotal} {ru ? 'с объёмом' : 'cu cant.'}
          {' · '}
          {completeness.withPrice}/{completeness.withQuantity || completeness.itemsTotal} {ru ? 'с ценой' : 'cu preț'}
        </small>
      </div>
      <div className="construction-progress-track">
        <i className="qty" style={{ width: `${completeness.quantityReadyPct}%` }} />
        <i className="price" style={{ width: `${completeness.priceReadyPct}%` }} />
      </div>
      {completeness.withQuantity > completeness.withPrice && onJumpPrices && (
        <button type="button" className="construction-progress-jump" onClick={onJumpPrices}>
          {ru ? 'Дозаполнить' : 'Completează'}
        </button>
      )}
    </div>
  );
}

export function ConstructionPricingEditor({ locale, diagnostic, onApplyDiagnostic }: Pick<Props, 'locale' | 'diagnostic' | 'onApplyDiagnostic'>) {
  const project = resolveConstructionProject(diagnostic, locale);
  const completeness = constructionCompleteness(project);
  const ru = locale === 'ru';
  const entries: EstimatorPriceEntry[] = [];
  const values: Record<string, number> = {};
  for (const phase of project.phases) {
    for (const item of phase.items) {
      if (item.quantity <= 0) continue;
      const key = `item:${item.id}`;
      entries.push({
        key,
        storageKey: `construction:${phase.type}:${item.resourceType}:${item.unit}:${item.name.trim().toLocaleLowerCase()}`,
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
  return (
    <>
      {entries.length > 0 && (
        <ConstructionProgressStrip locale={locale} completeness={completeness} />
      )}
      {completeness.withQuantity > completeness.withPrice && (
        <p className="finishing-calc-note">{ru ? `Осталось указать цены: ${completeness.withQuantity - completeness.withPrice} поз.` : `Prețuri rămase: ${completeness.withQuantity - completeness.withPrice} poz.`}</p>
      )}
      <EstimatorPriceList categorySlug="constructii" locale={locale} entries={entries} values={values} onChange={apply} groupByKind />
    </>
  );
}

function Choice({ label, value, options, onChange, className }: { label: string; value: string; options: ReadonlyArray<readonly [string, string]> | Array<[string, string]>; onChange: (value: string) => void; className?: string }) {
  return <SelectField className={['plumbing-toolkit-select', className].filter(Boolean).join(' ')} label={label} value={value} options={options.map(([v, l]) => ({ value: v, label: l }))} onChange={onChange} />;
}
function Text({ label, value, onChange, className }: { label: string; value: string; onChange: (value: string) => void; className?: string }) {
  return <label className={className}><span>{label}</span><input value={value} maxLength={240} onChange={(event) => onChange(event.target.value)} /></label>;
}
function DateField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label><span>{label}</span><input type="date" value={value} onChange={(event) => onChange(event.target.value)} /></label>;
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
