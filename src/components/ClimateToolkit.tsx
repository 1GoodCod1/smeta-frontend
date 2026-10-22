import { Building2, Copy, Fan, FileOutput, ListChecks, Plus, Route, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { sectionReachBlock, type CompositionSection } from '../composition';
import {
  CLIMATE_LABELS, climateId, climateModules, climateRouteLengthM, climateSectionAdvanceBlock, climateUnitCount,
  collectClimateIssues, createClimateRoute, createClimateSystem, getClimateProject, type ClimateAccess,
  type ClimateProject, type ClimateRefrigerant, type ClimateRoute, type ClimateSystem, type ClimateSystemType,
} from '../climate';
import type { CustomEstimateItem, EstimateResult, Locale } from '../types';
import { CustomEstimateItems } from './CustomEstimateItems';
import { SelectField } from './SelectField';
import { ToolkitCheckOption, ToolkitExtrasBlock, ToolkitSheet, ToolkitTotal, ToolkitTotalsBar } from './toolkit/ToolkitLayout';
import { ToolkitTabs } from './toolkit/ToolkitTabs';

type Props = {
  locale: Locale;
  diagnostic: Record<string, unknown>;
  onApplyDiagnostic: (value: Record<string, unknown>) => void;
  section: CompositionSection;
  onSectionChange: (section: CompositionSection) => void;
  customItems: CustomEstimateItem[];
  onCustomItems: (items: CustomEstimateItem[]) => void;
  result?: EstimateResult | null;
};

const STEP_COPY: Array<{ id: CompositionSection; icon: typeof Building2; ru: string; ro: string }> = [
  { id: 1, icon: Building2, ru: 'Объект', ro: 'Obiect' },
  { id: 2, icon: Fan, ru: 'Системы', ro: 'Sisteme' },
  { id: 3, icon: Route, ru: 'Маршруты', ro: 'Trasee' },
  { id: 4, icon: ListChecks, ru: 'Сдача', ro: 'Predare' },
  { id: 5, icon: FileOutput, ru: 'Проверка', ro: 'Verificare' },
];

export function ClimateToolkit({ locale, diagnostic, onApplyDiagnostic, section, onSectionChange, customItems, onCustomItems, result }: Props) {
  const project = useMemo(() => getClimateProject(diagnostic.climateProject, locale, diagnostic), [diagnostic, locale]);
  const labels = CLIMATE_LABELS[locale];
  const ru = locale === 'ru';
  const step = section;
  const [selectedId, setSelectedId] = useState(project.systems[0]?.id ?? '');
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [sectionBlockMessage, setSectionBlockMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!diagnostic.climateProject) onApplyDiagnostic({ ...diagnostic, climateProject: project, enabledWorkModules: climateModules(project) });
  }, [diagnostic, onApplyDiagnostic, project]);
  useEffect(() => {
    if (!project.systems.some((system) => system.id === selectedId)) setSelectedId(project.systems[0]?.id ?? '');
  }, [project.systems, selectedId]);

  const commit = (next: ClimateProject, extra: Record<string, unknown> = {}) => onApplyDiagnostic({
    ...diagnostic,
    ...extra,
    climateProject: next,
    enabledWorkModules: climateModules(next),
  });
  const patch = (value: Partial<ClimateProject>) => commit({ ...project, ...value });
  const updateSystem = (id: string, system: ClimateSystem) => commit({ ...project, systems: project.systems.map((item) => item.id === id ? system : item) });
  const selected = project.systems.find((system) => system.id === selectedId) ?? project.systems[0];
  const issues = collectClimateIssues(project, ru);

  const goToSection = (target: CompositionSection) => {
    if (target === step) return;
    const block = sectionReachBlock(step, target, (current) => climateSectionAdvanceBlock(project, current, ru));
    if (block) {
      setSectionBlockMessage(block);
      return;
    }
    setSectionBlockMessage(null);
    onSectionChange(target);
  };

  const addSystem = (type: ClimateSystemType) => {
    const number = project.systems.filter((system) => system.type === type).length + 1;
    const name = labels.systems[type];
    const system = createClimateSystem(type, locale, number > 1 ? `${name} ${number}` : name);
    commit({ ...project, systems: [...project.systems, system] });
    setSelectedId(system.id);
  };

  const duplicateSystem = (system: ClimateSystem) => {
    const id = climateId('system');
    commit({
      ...project,
      systems: [...project.systems, {
        ...system,
        id,
        name: `${system.name} · ${ru ? 'копия' : 'copie'}`,
        routes: system.routes.map((route) => ({ ...route, id: climateId('route') })),
      }],
    });
    setSelectedId(id);
  };

  return (
    <ToolkitSheet className="climate-sheet">
      <ToolkitTabs
        locale={locale}
        tabs={STEP_COPY}
        step={step}
        issues={issues}
        blockMessage={sectionBlockMessage}
        reachBlock={(target) => sectionReachBlock(step, target, (current) => climateSectionAdvanceBlock(project, current, ru))}
        onSelect={goToSection}
        onBlocked={setSectionBlockMessage}
      />

      {step >= 2 && step <= 4 && (
        <ToolkitTotalsBar>
          <ToolkitTotal value={project.systems.length} label={ru ? 'систем' : 'sisteme'} />
          <ToolkitTotal value={climateUnitCount(project)} label={ru ? 'блоков' : 'unități'} />
          <ToolkitTotal value={round(climateRouteLengthM(project))} label={ru ? 'м трассы' : 'm traseu'} accent />
        </ToolkitTotalsBar>
      )}

      <article className="facade-card">
        {step === 1 && (
          <div className="facade-fields">
            <ToolkitSelect label={ru ? 'Тип объекта' : 'Tip obiect'} value={project.objectType} options={ru ? [['apartment', 'Квартира'], ['house', 'Частный дом'], ['commercial', 'Коммерческий объект']] : [['apartment', 'Apartament'], ['house', 'Casă privată'], ['commercial', 'Obiect comercial']]} onChange={(objectType) => patch({ objectType: objectType as ClimateProject['objectType'] })} />
            <ToolkitSelect label={ru ? 'Тип работ' : 'Tip lucrări'} value={project.workType} options={ru ? [['new', 'Новый монтаж'], ['replacement', 'Замена оборудования'], ['service', 'Обслуживание']] : [['new', 'Montaj nou'], ['replacement', 'Înlocuire echipament'], ['service', 'Mentenanță']]} onChange={(workType) => patch({ workType: workType as ClimateProject['workType'] })} />
            <label><span>{ru ? 'Населённый пункт' : 'Localitate'}</span><input maxLength={80} value={project.locality} onChange={(event) => patch({ locality: event.target.value })} /></label>
            <NumberInput label={ru ? 'Оплачиваемый пробег вне города, км всего' : 'Kilometri facturabili în afara orașului, total'} value={project.outsideCityKm} max={1000} onChange={(outsideCityKm) => patch({ outsideCityKm })} />
            <NumberInput label={ru ? 'Осмотр и планирование, ч' : 'Inspecție și planificare, ore'} value={project.inspectionHours} max={200} step={0.25} onChange={(inspectionHours) => patch({ inspectionHours })} />
            <MoneyInput label={ru ? 'Оборудование по предложению' : 'Echipamente conform ofertei'} value={num(diagnostic.climateEquipmentCost)} onChange={(climateEquipmentCost) => commit(project, { climateEquipmentCost })} />
            <MoneyInput label={ru ? 'Хладагент и специальные расходники' : 'Agent frigorific și consumabile speciale'} value={num(diagnostic.climateConsumablesCost)} onChange={(climateConsumablesCost) => commit(project, { climateConsumablesCost })} />
            <MoneyInput label={ru ? 'Подъёмник / высотное оборудование' : 'Nacelă / echipament de ridicare'} value={num(diagnostic.liftingEquipmentCost)} onChange={(liftingEquipmentCost) => commit(project, { liftingEquipmentCost })} />
          </div>
        )}

        {(step === 2 || step === 3 || step === 4) && (
          <div className="facade-master">
            <aside className="facade-zone-list">
              {project.systems.map((system, index) => (
                <div key={system.id} className={`facade-zone-row ${system.id === selected?.id ? 'active' : ''}`}>
                  <button type="button" onClick={() => setSelectedId(system.id)}>
                    <b>{system.name}</b>
                    <small>
                      {step === 3
                        ? `${round(system.routes.reduce((sum, route) => sum + route.refrigerantLengthM, 0))} ${ru ? 'м' : 'm'}`
                        : `${system.indoorUnitCount + system.outdoorUnitCount} ${ru ? 'блоков' : 'unități'}`}
                      {' · '}{labels.systems[system.type]}
                    </small>
                  </button>
                  <span>
                    <button type="button" disabled={index === 0} onClick={() => patch({ systems: move(project.systems, index, index - 1) })} aria-label={ru ? 'Выше' : 'Mai sus'}>↑</button>
                    <button type="button" disabled={index === project.systems.length - 1} onClick={() => patch({ systems: move(project.systems, index, index + 1) })} aria-label={ru ? 'Ниже' : 'Mai jos'}>↓</button>
                    <button type="button" onClick={() => duplicateSystem(system)} aria-label={ru ? 'Дублировать' : 'Duplică'}><Copy size={14} /></button>
                    <button type="button" onClick={() => setPendingDelete(system.id)} aria-label={ru ? 'Удалить' : 'Șterge'}><Trash2 size={14} /></button>
                  </span>
                </div>
              ))}
              <div className="plumbing-add-zone">
                {(Object.keys(labels.systems) as ClimateSystemType[]).map((type) => (
                  <button type="button" key={type} onClick={() => addSystem(type)}><Plus size={14} />{addSystemLabel(type, ru)}</button>
                ))}
              </div>
            </aside>
            <div className="facade-zone-editor">
              {selected ? (
                step === 2 ? <SystemEquipment system={selected} locale={locale} onChange={(system) => updateSystem(selected.id, system)} />
                  : step === 3 ? <SystemRoutes system={selected} locale={locale} onChange={(system) => updateSystem(selected.id, system)} />
                    : <SystemHandover system={selected} locale={locale} onChange={(system) => updateSystem(selected.id, system)} />
              ) : (
                <div className="plumbing-empty"><Fan size={30} /><strong>{ru ? 'Добавьте первую систему' : 'Adăugați primul sistem'}</strong></div>
              )}
              {pendingDelete && (
                <div className="facade-confirm">
                  <strong>{ru ? `Удалить «${project.systems.find((system) => system.id === pendingDelete)?.name ?? ''}»?` : `Ștergeți „${project.systems.find((system) => system.id === pendingDelete)?.name ?? ''}”?`}</strong>
                  <span>
                    <button type="button" onClick={() => { commit({ ...project, systems: project.systems.filter((item) => item.id !== pendingDelete) }); setPendingDelete(null); }}>{ru ? 'Удалить' : 'Șterge'}</button>
                    <button type="button" onClick={() => setPendingDelete(null)}>{ru ? 'Отмена' : 'Anulează'}</button>
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 4 && (
          <CustomEstimateItems locale={locale} mode="structure" toolkitSection="works" items={customItems} onChange={onCustomItems} />
        )}

        {step === 5 && (
          <ClimateReview locale={locale} project={project} diagnostic={diagnostic} result={result} onJump={goToSection} />
        )}
      </article>
    </ToolkitSheet>
  );
}

function SystemEquipment({ system, locale, onChange }: { system: ClimateSystem; locale: Locale; onChange: (system: ClimateSystem) => void }) {
  const ru = locale === 'ru';
  const labels = CLIMATE_LABELS[locale];
  return (
    <article className="plumbing-zone-card facade-zone">
      <header>
        <input aria-label={ru ? 'Название климатической системы' : 'Denumirea sistemului'} value={system.name} maxLength={80} onChange={(event) => onChange({ ...system, name: event.target.value })} />
        <span>{labels.systems[system.type]}</span>
      </header>
      <div className="plumbing-zone-block">
        <div className="facade-fields">
          <ToolkitSelect label={ru ? 'Тип системы' : 'Tip sistem'} value={system.type} options={(Object.keys(labels.systems) as ClimateSystemType[]).map((type) => [type, labels.systems[type]] as const)} onChange={(type) => onChange({ ...system, type: type as ClimateSystemType })} />
          <NumberInput label={ru ? 'Холодо-/теплопроизводительность, кВт' : 'Putere răcire/încălzire, kW'} value={system.capacityKw} max={10000} step={0.1} onChange={(capacityKw) => onChange({ ...system, capacityKw })} />
          <NumberInput label={ru ? 'Внутренние блоки, шт.' : 'Unități interioare, buc.'} value={system.indoorUnitCount} max={500} integer onChange={(indoorUnitCount) => onChange({ ...system, indoorUnitCount })} />
          <NumberInput label={ru ? 'Наружные блоки, шт.' : 'Unități exterioare, buc.'} value={system.outdoorUnitCount} max={500} integer onChange={(outdoorUnitCount) => onChange({ ...system, outdoorUnitCount })} />
          <ToolkitSelect label={ru ? 'Хладагент' : 'Agent frigorific'} value={system.refrigerant} options={(Object.keys(labels.refrigerants) as ClimateRefrigerant[]).map((key) => [key, labels.refrigerants[key]] as const)} onChange={(refrigerant) => onChange({ ...system, refrigerant: refrigerant as ClimateRefrigerant })} />
          <ToolkitSelect label={ru ? 'Доступ к наружному блоку' : 'Acces la unitatea exterioară'} value={system.access} options={(Object.keys(labels.access) as ClimateAccess[]).map((key) => [key, labels.access[key]] as const)} onChange={(access) => onChange({ ...system, access: access as ClimateAccess })} />
          <NumberInput label={ru ? 'Заправка оборудования, кг' : 'Încărcătura echipamentului, kg'} value={system.refrigerantChargeKg} max={10000} step={0.01} onChange={(refrigerantChargeKg) => onChange({ ...system, refrigerantChargeKg })} />
          <NumberInput label={ru ? 'Дополнительный хладагент, кг' : 'Agent frigorific suplimentar, kg'} value={system.additionalRefrigerantKg} max={10000} step={0.01} onChange={(additionalRefrigerantKg) => onChange({ ...system, additionalRefrigerantKg })} />
        </div>
        <ToolkitExtrasBlock title={ru ? 'Монтаж' : 'Montaj'}>
          <ToolkitCheckOption checked={system.installationIncluded} onChange={() => onChange({ ...system, installationIncluded: !system.installationIncluded })} label={ru ? 'Монтаж блоков входит в смету' : 'Montajul unităților intră în deviz'} />
        </ToolkitExtrasBlock>
        <p className="finishing-calc-note">{ru ? 'Мощность фиксируется из подбора оборудования или расчёта теплопритоков. Калькулятор не выбирает её автоматически по площади комнаты.' : 'Puterea se preia din selecția echipamentului sau calculul sarcinii termice. Calculatorul nu o alege automat din suprafața încăperii.'}</p>
      </div>
    </article>
  );
}

function SystemRoutes({ system, locale, onChange }: { system: ClimateSystem; locale: Locale; onChange: (system: ClimateSystem) => void }) {
  const ru = locale === 'ru';
  const update = (id: string, value: Partial<ClimateRoute>) => onChange({ ...system, routes: system.routes.map((route) => route.id === id ? { ...route, ...value } : route) });
  return (
    <section>
      <div className="electrical-section-title">
        <div><h3>{system.name}</h3></div>
        <button type="button" onClick={() => onChange({ ...system, routes: [...system.routes, createClimateRoute(locale, `${ru ? 'Маршрут' : 'Traseu'} ${system.routes.length + 1}`)] })}><Plus size={14} />{ru ? 'Добавить маршрут' : 'Adaugă traseu'}</button>
      </div>
      <div className="electrical-lines">
        {system.routes.map((route) => (
          <article className="electrical-line plumbing-route" key={route.id}>
            <header>
              <input aria-label={ru ? 'Название маршрута' : 'Denumire traseu'} value={route.name} maxLength={80} onChange={(event) => update(route.id, { name: event.target.value })} />
              <button type="button" aria-label={ru ? 'Дублировать' : 'Duplică'} onClick={() => onChange({ ...system, routes: [...system.routes, { ...route, id: climateId('route'), name: `${route.name} · ${ru ? 'копия' : 'copie'}` }] })}><Copy size={14} /></button>
              <button type="button" aria-label={ru ? 'Удалить' : 'Șterge'} onClick={() => onChange({ ...system, routes: system.routes.filter((item) => item.id !== route.id) })}><Trash2 size={14} /></button>
            </header>
            <div className="facade-fields">
              <NumberInput label={ru ? 'Медная трасса, м' : 'Traseu cupru, m'} value={route.refrigerantLengthM} max={5000} step={0.01} onChange={(refrigerantLengthM) => update(route.id, { refrigerantLengthM })} />
              <NumberInput label={ru ? 'Дренаж, м' : 'Drenaj, m'} value={route.drainLengthM} max={5000} step={0.01} onChange={(drainLengthM) => update(route.id, { drainLengthM })} />
              <NumberInput label={ru ? 'Отверстия, шт.' : 'Carotări, buc.'} value={route.wallCoreDrillingCount} max={500} integer onChange={(wallCoreDrillingCount) => update(route.id, { wallCoreDrillingCount })} />
              <NumberInput label={ru ? 'Высотные работы, ч' : 'Lucrări la înălțime, ore'} value={route.heightWorkHours} max={2000} step={0.25} onChange={(heightWorkHours) => update(route.id, { heightWorkHours })} />
              <label className="facade-span"><span>{ru ? 'Примечание' : 'Notă'}</span><input value={route.note} maxLength={160} placeholder={ru ? 'Диаметры, стена, маршрут' : 'Diametre, perete, traseu'} onChange={(event) => update(route.id, { note: event.target.value })} /></label>
            </div>
          </article>
        ))}
        {!system.routes.length && <div className="plumbing-empty"><Route size={28} /><strong>{ru ? 'Маршрутов пока нет.' : 'Nu sunt trasee.'}</strong></div>}
      </div>
    </section>
  );
}

function SystemHandover({ system, locale, onChange }: { system: ClimateSystem; locale: Locale; onChange: (system: ClimateSystem) => void }) {
  const ru = locale === 'ru';
  return (
    <section>
      <div className="electrical-section-title"><div><h3>{system.name}</h3></div></div>
      <div className="facade-fields">
        <NumberInput label={ru ? 'Конденсатные помпы, шт.' : 'Pompe condens, buc.'} value={system.pumpCount} max={500} integer onChange={(pumpCount) => onChange({ ...system, pumpCount })} />
        <NumberInput label={ru ? 'Системы для пусконаладки, шт.' : 'Sisteme pentru punere în funcțiune, buc.'} value={system.commissioningCount} max={500} integer onChange={(commissioningCount) => onChange({ ...system, commissioningCount })} />
        <NumberInput label={ru ? 'Блоки на обслуживании, шт.' : 'Unități pentru mentenanță, buc.'} value={system.maintenanceCount} max={1000} integer onChange={(maintenanceCount) => onChange({ ...system, maintenanceCount })} />
      </div>
      <ToolkitExtrasBlock title={ru ? 'Контроль перед сдачей' : 'Control înainte de predare'}>
        <ToolkitCheckOption checked={system.placementReviewed} onChange={() => onChange({ ...system, placementReviewed: !system.placementReviewed })} label={ru ? 'Размещение наружного блока и необходимость согласования проверены' : 'Amplasarea unității exterioare și necesitatea aprobărilor au fost verificate'} />
        <ToolkitCheckOption checked={system.powerSupplyConfirmed} onChange={() => onChange({ ...system, powerSupplyConfirmed: !system.powerSupplyConfirmed })} label={ru ? 'Питание и защита подтверждены электриком' : 'Alimentarea și protecția sunt confirmate de electrician'} />
        <ToolkitCheckOption checked={system.drainTestConfirmed} onChange={() => onChange({ ...system, drainTestConfirmed: !system.drainTestConfirmed })} label={ru ? 'Дренаж испытан водой' : 'Drenajul a fost testat cu apă'} />
        <ToolkitCheckOption checked={system.leakTestConfirmed} onChange={() => onChange({ ...system, leakTestConfirmed: !system.leakTestConfirmed })} label={ru ? 'Герметичность проверена' : 'Etanșeitatea a fost verificată'} />
        <ToolkitCheckOption checked={system.vacuumConfirmed} onChange={() => onChange({ ...system, vacuumConfirmed: !system.vacuumConfirmed })} label={ru ? 'Вакуумирование выполнено' : 'Vacuumarea a fost efectuată'} />
        <ToolkitCheckOption checked={system.certifiedOperatorConfirmed} onChange={() => onChange({ ...system, certifiedOperatorConfirmed: !system.certifiedOperatorConfirmed })} label={ru ? 'Исполнитель аттестован для работ с хладагентом' : 'Operatorul este atestat pentru lucrări cu agent frigorific'} />
      </ToolkitExtrasBlock>
    </section>
  );
}

function ClimateReview({ locale, project, diagnostic, result, onJump }: { locale: Locale; project: ClimateProject; diagnostic: Record<string, unknown>; result?: EstimateResult | null; onJump: (section: CompositionSection) => void }) {
  const ru = locale === 'ru';
  const labels = CLIMATE_LABELS[locale];
  const localIssues = collectClimateIssues(project, ru);
  const apiIssues = (result?.warnings ?? []).map((warning) => ({
    level: warning.severity === 'warning' ? 'warning' as const : 'info' as const,
    text: warning.message,
    step: 5 as CompositionSection,
  }));
  const issues = [...localIssues, ...apiIssues];
  const objectLabel = ru
    ? ({ apartment: 'Квартира', house: 'Частный дом', commercial: 'Коммерческий объект' } as const)[project.objectType]
    : ({ apartment: 'Apartament', house: 'Casă privată', commercial: 'Obiect comercial' } as const)[project.objectType];
  const equipment = num(diagnostic.climateEquipmentCost);
  const consumables = num(diagnostic.climateConsumablesCost);
  const lifting = num(diagnostic.liftingEquipmentCost);
  return (
    <div className="facade-review">
      <section>
        <h3>{ru ? 'Обзор' : 'Rezumat'}</h3>
        <div className="facade-metrics">
          <span><b>{objectLabel}</b><small>{project.locality}{project.outsideCityKm > 0 ? ` · ${project.outsideCityKm} km` : ''}</small></span>
          <span><b>{project.systems.length}</b><small>{ru ? 'систем' : 'sisteme'}</small></span>
          <span><b>{climateUnitCount(project)}</b><small>{ru ? 'блоков' : 'unități'}</small></span>
          <span><b>{round(climateRouteLengthM(project))}</b><small>{ru ? 'м трассы' : 'm traseu'}</small></span>
          <span><b>{round(project.inspectionHours)}</b><small>{ru ? 'ч осмотра' : 'ore inspecție'}</small></span>
        </div>
        {(equipment > 0 || consumables > 0 || lifting > 0) && (
          <p className="finishing-calc-note">{ru ? 'Разовые суммы' : 'Sume unice'}: {money(equipment)} · {ru ? 'расходники' : 'consumabile'}: {money(consumables)} · {ru ? 'подъёмник' : 'nacelă'}: {money(lifting)} MDL</p>
        )}
        {result && (
          <div className="facade-metrics facade-metrics-money">
            <span><b>{money(result.totals.laborTotal)}</b><small>{ru ? 'работы' : 'manoperă'}</small></span>
            <span><b>{money(result.resourceTotals?.material ?? result.totals.materialTotal)}</b><small>{ru ? 'материалы' : 'materiale'}</small></span>
            <span><b>{money((result.resourceTotals?.equipment ?? 0) + (result.resourceTotals?.subcontract ?? 0))}</b><small>{ru ? 'прочие' : 'altele'}</small></span>
            <span><b>{money(result.totals.grandTotalWithVat)}</b><small>{ru ? 'итог' : 'total'}</small></span>
          </div>
        )}
      </section>
      {result && (
        <section>
          <h3>{ru ? 'Позиции расчёта' : 'Pozițiile calculului'}</h3>
          {result.stages.map((stage) => (
            <details key={stage.code} open>
              <summary>{stage.name}</summary>
              <div className="facade-table">
                {stage.lines.map((line) => (
                  <div key={line.ruleKey} className="facade-line">
                    <strong>{line.description}</strong>
                    <span>{line.qty} {line.unit} × {money(line.unitPrice)}</span>
                    <b>{money(line.lineTotal)} MDL</b>
                  </div>
                ))}
              </div>
            </details>
          ))}
        </section>
      )}
      <section>
        <h3>{ru ? 'Системы' : 'Sisteme'}</h3>
        <div className="facade-table">
          {project.systems.map((system) => (
            <div key={system.id} className="facade-line">
              <div className="facade-line-title">
                <strong>{system.name}</strong>
                <small>{labels.systems[system.type]} · {system.indoorUnitCount}+{system.outdoorUnitCount} {ru ? 'блоков' : 'unități'}</small>
              </div>
              <span className="facade-line-source">
                {system.routes.length
                  ? system.routes.map((route) => `${route.name} ${round(route.refrigerantLengthM)} ${ru ? 'м' : 'm'}`).join(', ')
                  : (ru ? 'без маршрутов' : 'fără trasee')}
              </span>
            </div>
          ))}
          {!project.systems.length && <p className="plumbing-inline-empty">{ru ? 'Систем нет.' : 'Nu sunt sisteme.'}</p>}
        </div>
      </section>
      <section>
        <h3>{ru ? 'Результат проверки' : 'Rezultatul verificării'}</h3>
        <p className="review-privacy-note">{ru ? 'Показан только итог. Внутренние правила расчёта и технические детали скрыты.' : 'Este afișat doar rezultatul. Regulile interne de calcul și detaliile tehnice sunt ascunse.'}</p>
        {!issues.some((issue) => issue.level !== 'info') && <p className="finishing-calc-note">{ru ? 'Критических замечаний нет — можно переходить к ценам.' : 'Nu sunt observații critice — puteți trece la prețuri.'}</p>}
        {issues.map((issue, index) => (
          <div key={`${issue.step}-${issue.text}-${index}`} className={`facade-issue ${issue.level}`}>
            <b>{issue.level === 'critical' ? (ru ? 'Критично' : 'Critic') : issue.level === 'warning' ? (ru ? 'Внимание' : 'Atenție') : (ru ? 'Информация' : 'Informare')}</b>
            <span>{issue.text}</span>
            {issue.step < 5 && <button type="button" onClick={() => onJump(issue.step)}>{ru ? 'Исправить' : 'Corectează'}</button>}
          </div>
        ))}
      </section>
    </div>
  );
}

function ToolkitSelect({ label, value, options, onChange }: { label: string; value: string; options: Array<readonly [string, string]>; onChange: (value: string) => void }) {
  return <SelectField className="plumbing-toolkit-select" label={label} value={value} options={options.map(([key, text]) => ({ value: key, label: text }))} onChange={onChange} />;
}

function NumberInput({ label, value, max, step = 1, integer, onChange }: { label: string; value: number; max: number; step?: number; integer?: boolean; onChange: (value: number) => void }) {
  return <label><span>{label}</span><input type="number" min="0" max={max} step={step} value={value || ''} placeholder="0" onChange={(event) => { const next = bounded(event.target.value, max); onChange(integer ? Math.round(next) : next); }} /></label>;
}

function MoneyInput({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label>
      <span>{label}</span>
      <span className="facade-qty">
        <input type="number" min="0" max="100000000" step="0.01" value={value || ''} placeholder="0" onChange={(event) => onChange(bounded(event.target.value, 100000000))} />
        <b>MDL</b>
      </span>
    </label>
  );
}

function bounded(raw: string, max: number): number {
  const value = Number(raw);
  return Number.isFinite(value) ? round(Math.max(0, Math.min(max, value))) : 0;
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function money(value: number): string {
  return new Intl.NumberFormat('ro-MD', { maximumFractionDigits: 2 }).format(value);
}

function num(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;
}

function addSystemLabel(type: ClimateSystemType, ru: boolean): string {
  const labels: Record<ClimateSystemType, string> = ru
    ? { split: 'Split-система', multi_split: 'Multi-split', heat_pump: 'Тепловой насос', other: 'Другая система' }
    : { split: 'Sistem split', multi_split: 'Multi-split', heat_pump: 'Pompă de căldură', other: 'Alt sistem' };
  return labels[type];
}

function move<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  if (item === undefined) return items;
  next.splice(to, 0, item);
  return next;
}
