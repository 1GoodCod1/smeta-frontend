import { BatteryCharging, Building2, Cable, ChevronDown, ChevronUp, Copy, FileOutput, Gauge, Layers3, ListChecks, PackagePlus, Plus, Ruler, ShieldCheck, Sun, Trash2, Zap } from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { sectionReachBlock, type CompositionSection } from '../composition';
import type { EstimateResult, Locale } from '../types';
import { SelectField } from './SelectField';
import {
  appendSolarEvChargerTemplates,
  appendSolarGridConnectionTemplates,
  appendSolarMonitoringTemplates,
  applySolarMilestonePreset,
  applySolarPreset,
  collectSolarIssues,
  type SolarPresetApplyMode,
  createSolarBattery, createSolarInverter, createSolarMilestone, createSolarOptimizer, createSolarPanel,
  createSolarProtection, createSolarRoute, createSolarString, createSolarWorkItem, createSolarZone,
  getSolarProject, resolveSolarProject, solarAcPowerKw, solarBarTotals,
  solarBatteryUsableKwh, solarCompleteness, solarCompositionRowCount, solarDcPowerKwp,
  solarExportPowerHint, solarId, SOLAR_MILESTONE_PRESETS, solarResourceLineCounts,
  solarSectionAdvanceBlock, solarHasBillableWork, syncSolarProject, syncSolarStringsFromEquipment,
  solarStringValues,
  type SolarBattery, type SolarInverter, type SolarMilestone, type SolarOptimizer, type SolarPanel,
  type SolarPresetKey, type SolarProject, type SolarProtection, type SolarRoute, type SolarString,
  type SolarWorkItem, type SolarZone,
} from '../solar-project';
import { formatReviewMoney, mergeReviewIssues, ToolkitReviewCalculationStages, ToolkitReviewIssues, ToolkitReviewSection, ToolkitReviewShell } from './toolkit/CompositionReview';
import { ToolkitCheckOption, ToolkitExtrasBlock, ToolkitFields, ToolkitSheet, ToolkitTemplateActions, ToolkitTotal, ToolkitTotalsBar } from './toolkit/ToolkitLayout';
import { ToolkitTabs } from './toolkit/ToolkitTabs';

type Props = {
  locale: Locale;
  diagnostic: Record<string, unknown>;
  onApplyDiagnostic: (value: Record<string, unknown>) => void;
  section: CompositionSection;
  onSectionChange: (section: CompositionSection) => void;
  result?: EstimateResult | null;
};

const STEP_COPY: Array<{ id: CompositionSection; icon: typeof Building2; ru: string; ro: string }> = [
  { id: 1, icon: Building2, ru: 'Объект', ro: 'Obiect' },
  { id: 2, icon: Ruler, ru: 'Зоны и замеры', ro: 'Zone și măsurători' },
  { id: 3, icon: Layers3, ru: 'Примеры', ro: 'Exemple' },
  { id: 4, icon: ListChecks, ru: 'Позиции и сдача', ro: 'Poziții și predare' },
  { id: 5, icon: FileOutput, ru: 'Проверка', ro: 'Verificare' },
];

export function SolarToolkit({ locale, diagnostic, onApplyDiagnostic, section, onSectionChange, result }: Props) {
  const ru = locale === 'ru';
  const project = useMemo(() => resolveSolarProject(diagnostic, locale), [diagnostic, locale]);
  const issues = collectSolarIssues(project, ru);
  const step = section;
  const [selectedZoneId, setSelectedZoneId] = useState(project.zones[0]?.id ?? '');
  const [pendingDeleteZone, setPendingDeleteZone] = useState<string | null>(null);
  const [sectionBlockMessage, setSectionBlockMessage] = useState<string | null>(null);
  const selectedZone = project.zones.find((zone) => zone.id === selectedZoneId) ?? project.zones[0];

  useEffect(() => {
    if (!diagnostic.solarProject) {
      onApplyDiagnostic({ ...diagnostic, solarProject: project, enabledWorkModules: [] });
    }
  }, [diagnostic, onApplyDiagnostic, project]);

  useEffect(() => {
    if (project.zones.length && !project.zones.some((zone) => zone.id === selectedZoneId)) {
      setSelectedZoneId(project.zones[0]?.id ?? '');
    }
  }, [project.zones, selectedZoneId]);

  const commit = (next: SolarProject) => onApplyDiagnostic({
    ...diagnostic,
    solarProject: syncSolarProject(next, locale),
    enabledWorkModules: [],
  });
  const patch = (next: Partial<SolarProject>) => commit({ ...project, ...next });
  const remove = <K extends 'zones' | 'panels' | 'inverters' | 'batteries' | 'optimizers' | 'strings' | 'routes' | 'protections' | 'workItems' | 'milestones'>(key: K, id: string) =>
    commit({ ...project, [key]: project[key].filter((item) => item.id !== id) });

  const dc = solarDcPowerKwp(project);
  const ac = solarAcPowerKw(project);
  const battery = solarBatteryUsableKwh(project);
  const positionCount = solarCompositionRowCount(project);
  const completeness = solarCompleteness(project);
  const barTotals = solarBarTotals(project, result);
  const lineCounts = solarResourceLineCounts(project);

  const goToSection = (target: CompositionSection) => {
    if (target === step) return;
    const block = sectionReachBlock(step, target, (current) => solarSectionAdvanceBlock(project, current, ru));
    if (block) {
      setSectionBlockMessage(block);
      return;
    }
    setSectionBlockMessage(null);
    onSectionChange(target);
  };

  const updateZone = (id: string, next: Partial<SolarZone>) =>
    patch({ zones: project.zones.map((zone) => zone.id === id ? { ...zone, ...next } : zone) });

  const addZone = () => {
    const zone = createSolarZone(locale);
    zone.name = `${ru ? 'Зона' : 'Zona'} ${project.zones.length + 1}`;
    patch({ zones: [...project.zones, zone] });
    setSelectedZoneId(zone.id);
  };

  const duplicateZone = (zone: SolarZone) => {
    const id = solarId('zone');
    patch({
      zones: [...project.zones, { ...zone, id, name: `${zone.name} · ${ru ? 'копия' : 'copie'}` }],
    });
    setSelectedZoneId(id);
  };

  const deleteZone = (id: string) => {
    patch({
      zones: project.zones.filter((zone) => zone.id !== id),
      panels: project.panels.map((panel) => panel.zoneId === id ? { ...panel, zoneId: '' } : panel),
    });
    setPendingDeleteZone(null);
  };

  return (
    <ToolkitSheet className="solar-sheet">
      <ToolkitTabs
        locale={locale}
        tabs={STEP_COPY}
        step={step}
        issues={issues}
        blockMessage={sectionBlockMessage}
        reachBlock={(target) => sectionReachBlock(step, target, (current) => solarSectionAdvanceBlock(project, current, ru))}
        onSelect={goToSection}
        onBlocked={setSectionBlockMessage}
      />
      {step >= 2 && step <= 4 && solarHasComposition(project) && (
        <SolarSummaryPanel
          ru={ru}
          dc={dc}
          ac={ac}
          battery={battery}
          completeness={completeness}
          totals={barTotals}
          lineCounts={lineCounts}
          rowCount={positionCount}
          zoneCount={project.zones.length}
        />
      )}
      <article className="facade-card">
        {step === 1 && <ObjectStep project={project} locale={locale} onChange={patch} />}
        {step === 2 && (
          <div className="construction-positions-layout solar-zones-layout">
            <aside className="construction-phase-nav" aria-label={ru ? 'Зоны' : 'Zone'}>
              {project.zones.map((zone, index) => {
                const active = zone.id === selectedZone?.id;
                return (
                  <article key={zone.id} className={`construction-phase-nav-item${active ? ' active' : ''}`}>
                    <button type="button" className="construction-phase-nav-select" onClick={() => setSelectedZoneId(zone.id)}>
                      <span className="construction-phase-nav-title">{zone.name}</span>
                      <span className="construction-phase-nav-meta">{fmt(zone.usableAreaM2)} m²</span>
                    </button>
                    <div className="construction-phase-nav-actions">
                      <button type="button" disabled={index === 0} onClick={() => patch({ zones: move(project.zones, index, index - 1) })} aria-label={ru ? 'Выше' : 'Mai sus'}><ChevronUp size={14} /></button>
                      <button type="button" disabled={index === project.zones.length - 1} onClick={() => patch({ zones: move(project.zones, index, index + 1) })} aria-label={ru ? 'Ниже' : 'Mai jos'}><ChevronDown size={14} /></button>
                      <button type="button" onClick={() => duplicateZone(zone)} aria-label={ru ? 'Дублировать' : 'Duplică'}><Copy size={14} /></button>
                      <button type="button" className="danger" onClick={() => setPendingDeleteZone(zone.id)} aria-label={ru ? 'Удалить' : 'Șterge'}><Trash2 size={14} /></button>
                    </div>
                  </article>
                );
              })}
              <div className="plumbing-add-zone">
                <button type="button" onClick={addZone}><Plus size={14} />{ru ? 'Добавить зону' : 'Adaugă zonă'}</button>
              </div>
            </aside>
            <div className="construction-phase-workspace facade-zone-editor">
              {selectedZone ? (
                <SolarZoneEditor zone={selectedZone} project={project} locale={locale} onChange={(next) => updateZone(selectedZone.id, next)} />
              ) : (
                <div className="plumbing-empty"><Ruler size={30} /><strong>{ru ? 'Добавьте зону размещения' : 'Adăugați o zonă de amplasare'}</strong></div>
              )}
              {pendingDeleteZone && (
                <div className="facade-confirm">
                  <strong>{ru ? `Удалить «${project.zones.find((zone) => zone.id === pendingDeleteZone)?.name ?? ''}»?` : `Ștergeți „${project.zones.find((zone) => zone.id === pendingDeleteZone)?.name ?? ''}”?`}</strong>
                  <span>
                    <button type="button" onClick={() => deleteZone(pendingDeleteZone)}>{ru ? 'Удалить' : 'Șterge'}</button>
                    <button type="button" onClick={() => setPendingDeleteZone(null)}>{ru ? 'Отмена' : 'Anulează'}</button>
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
        {step === 3 && <SolarExamplesStep locale={locale} project={project} onApply={(next) => commit(next)} />}
        {step === 4 && (
          <PositionsStep project={project} locale={locale} commit={commit} patch={patch} remove={remove} />
        )}
        {step === 5 && <SolarReview locale={locale} project={project} result={result} onJump={goToSection} />}
      </article>
    </ToolkitSheet>
  );
}

function solarHasComposition(project: SolarProject): boolean {
  return project.zones.length > 0 || solarCompositionRowCount(project) > 0;
}

function SolarSummaryPanel({
  ru,
  dc,
  ac,
  battery,
  completeness,
  totals,
  lineCounts,
  rowCount,
  zoneCount,
}: {
  ru: boolean;
  dc: number;
  ac: number;
  battery: number;
  completeness: ReturnType<typeof solarCompleteness>;
  totals: ReturnType<typeof solarBarTotals>;
  lineCounts: ReturnType<typeof solarResourceLineCounts>;
  rowCount: number;
  zoneCount: number;
}) {
  const materialLabel = ru ? 'материалы + обор.' : 'materiale + echip.';
  const totalLabel =
    totals.source === 'estimate'
      ? (ru ? 'к оплате (с НДС)' : 'de plată (cu TVA)')
      : (ru ? 'промежуточно' : 'subtotal');
  const volumeAccent = completeness.withQuantity > 0 && completeness.withQuantity < completeness.itemsTotal;
  return (
    <section className="construction-summary-panel solar-summary-panel" aria-label={ru ? 'Сводка' : 'Rezumat'}>
      {completeness.itemsTotal > 0 && (
        <div className="construction-progress-strip embedded" role="status">
          <div className="construction-progress-labels">
            <span>{ru ? 'Объёмы' : 'Cantități'} <b>{completeness.quantityReadyPct}%</b></span>
            <span>{ru ? 'Цены в составе' : 'Prețuri în compoziție'} <b>{completeness.priceReadyPct}%</b></span>
            <small>
              {completeness.withQuantity}/{completeness.itemsTotal} {ru ? 'с кол-вом' : 'cu cant.'}
              {' · '}
              {fmt(dc)} kWp · {fmt(ac)} kW AC
            </small>
          </div>
          <div className="construction-progress-track">
            <i className="qty" style={{ width: `${completeness.quantityReadyPct}%` }} />
            <i className="price" style={{ width: `${completeness.priceReadyPct}%` }} />
          </div>
        </div>
      )}
      <div className="construction-summary-block">
        <h3 className="construction-summary-block-title">{ru ? 'Система' : 'Sistem'}</h3>
        <div className="construction-summary-row construction-summary-row--5">
          <SolarSummaryMetric value={zoneCount} label={ru ? 'зон' : 'zone'} />
          <SolarSummaryMetric value={rowCount} label={ru ? 'строк' : 'rânduri'} />
          <SolarSummaryMetric value={lineCounts.equipment} label={ru ? 'оборуд.' : 'echip.'} />
          <SolarSummaryMetric value={fmt(battery)} label="kWh" />
          <SolarSummaryMetric value={completeness.withQuantity} label={ru ? 'с объёмом' : 'cu cant.'} accent={volumeAccent} warn={completeness.withQuantity === 0 && rowCount > 0} />
        </div>
      </div>
      <div className="construction-summary-block">
        <h3 className="construction-summary-block-title">{ru ? 'Суммы, MDL' : 'Sume, MDL'}</h3>
        <div className="construction-summary-row construction-summary-row--3">
          <SolarSummaryMetric value={money(totals.labor)} label={ru ? 'работы' : 'manoperă'} />
          <SolarSummaryMetric value={money(totals.material)} label={materialLabel} />
          <SolarSummaryMetric value={money(totals.total)} label={totalLabel} accent money />
        </div>
      </div>
    </section>
  );
}

function SolarSummaryMetric({ value, label, accent, warn, money: moneyStyle }: { value: ReactNode; label: string; accent?: boolean; warn?: boolean; money?: boolean }) {
  return (
    <div className={['construction-summary-metric', accent && 'accent', warn && 'warn', moneyStyle && 'money'].filter(Boolean).join(' ')}>
      <b>{value}</b>
      <small>{label}</small>
    </div>
  );
}

function SolarExamplesStep({ locale, project, onApply }: { locale: Locale; project: SolarProject; onApply: (next: SolarProject) => void }) {
  const ru = locale === 'ru';
  const [applyMode, setApplyMode] = useState<SolarPresetApplyMode>('replace');
  const [pendingKey, setPendingKey] = useState<SolarPresetKey | null>(null);
  const presets: Array<{ key: SolarPresetKey; title: string; hint: string }> = ru
    ? [
        { key: 'grid_prosumer', title: 'Просьюмер в сети', hint: '12 модулей, string-инвертор, DC/AC, типовые работы' },
        { key: 'hybrid_storage', title: 'Сеть + накопитель', hint: '16 модулей, гибридный инвертор, 10 kWh' },
        { key: 'micro_roof', title: 'Микроинверторы', hint: '8 модулей, по одному микроинвертору на модуль' },
      ]
    : [
        { key: 'grid_prosumer', title: 'Prosumator rețea', hint: '12 panouri, invertor string, DC/AC, lucrări standard' },
        { key: 'hybrid_storage', title: 'Rețea + acumulator', hint: '16 panouri, invertor hibrid, stocare 10 kWh' },
        { key: 'micro_roof', title: 'Microinvertoare', hint: '8 panouri, câte un microinvertor / panou' },
      ];
  const runPreset = (key: SolarPresetKey) => {
    onApply(applySolarPreset(project, key, locale, applyMode));
    setPendingKey(null);
  };
  const requestPreset = (key: SolarPresetKey) => {
    if (applyMode === 'append' && solarHasBillableWork(project)) {
      setPendingKey(key);
      return;
    }
    runPreset(key);
  };

  return (
    <section className="facade-system-step">
      <div className="facade-mode-switch solar-preset-mode">
        <button type="button" className={applyMode === 'replace' ? 'active' : ''} onClick={() => setApplyMode('replace')}>
          {ru ? 'Заменить состав' : 'Înlocuiește compoziția'}
        </button>
        <button type="button" className={applyMode === 'append' ? 'active' : ''} onClick={() => setApplyMode('append')}>
          {ru ? 'Добавить к составу' : 'Adaugă la compoziție'}
        </button>
      </div>
      <div className="facade-systems">
        {presets.map((preset) => (
          <button type="button" key={preset.key} onClick={() => requestPreset(preset.key)}>
            <b>{preset.title}</b>
            <span>{preset.hint}</span>
          </button>
        ))}
      </div>
      {pendingKey && (
        <div className="facade-confirm">
          <strong>{ru ? 'Добавить пример к текущему составу?' : 'Adăugați exemplul la compoziția curentă?'}</strong>
          <span>
            <button type="button" onClick={() => runPreset(pendingKey)}>{ru ? 'Добавить' : 'Adaugă'}</button>
            <button type="button" onClick={() => setPendingKey(null)}>{ru ? 'Отмена' : 'Anulează'}</button>
          </span>
        </div>
      )}
    </section>
  );
}

function SolarReviewMoney({
  locale,
  composition,
  result,
}: {
  locale: Locale;
  composition: ReturnType<typeof solarBarTotals>;
  result?: EstimateResult | null;
}) {
  const ru = locale === 'ru';
  return (
    <div className="solar-review-money">
      <div className="facade-metrics facade-metrics-money">
        <span><b>{money(composition.labor)}</b><small>{ru ? 'работы' : 'manoperă'}</small></span>
        <span><b>{money(composition.material)}</b><small>{ru ? 'материалы + оборуд.' : 'materiale + echip.'}</small></span>
        <span><b>{money(composition.total)}</b><small>{ru ? 'промежуточно' : 'subtotal local'}</small></span>
      </div>
      {result && (
        <>
          <div className="facade-metrics facade-metrics-money">
            <span><b>{formatReviewMoney(result.totals.grandTotal)}</b><small>{ru ? 'без НДС' : 'fără TVA'}</small></span>
            <span><b>{formatReviewMoney(result.totals.vatAmount)}</b><small>{ru ? 'НДС' : 'TVA'}</small></span>
            <span><b>{formatReviewMoney(result.totals.grandTotalWithVat)}</b><small>{ru ? 'к оплате' : 'de plată'}</small></span>
          </div>
        </>
      )}
    </div>
  );
}

function SolarReview({ locale, project, result, onJump }: { locale: Locale; project: SolarProject; result?: EstimateResult | null; onJump: (section: CompositionSection) => void }) {
  const ru = locale === 'ru';
  const reviewIssues = mergeReviewIssues(collectSolarIssues(project, ru), result);
  const panelUnits = project.panels.reduce((sum, item) => sum + item.count, 0);
  const composition = solarBarTotals(project, result);
  const connection = ru
    ? ({ grid: 'Сеть / prosumator', hybrid: 'Сеть + аккумулятор', off_grid: 'Автономная' } as const)[project.connectionMode]
    : ({ grid: 'Rețea / prosumator', hybrid: 'Rețea + acumulator', off_grid: 'Autonom' } as const)[project.connectionMode];
  return (
    <ToolkitReviewShell>
      <ToolkitReviewSection title={ru ? 'Обзор' : 'Rezumat'}>
        <div className="facade-metrics">
          <span><b>{connection}</b><small>{project.title || project.location || (ru ? 'Объект' : 'Obiect')}</small></span>
          <span><b>{fmt(solarDcPowerKwp(project))}</b><small>kWp DC</small></span>
          <span><b>{fmt(solarAcPowerKw(project))}</b><small>kW AC</small></span>
          <span><b>{panelUnits}</b><small>{ru ? 'панелей' : 'panouri'}</small></span>
          <span><b>{project.zones.length}</b><small>{ru ? 'зон' : 'zone'}</small></span>
        </div>
        <SolarReviewMoney locale={locale} composition={composition} result={result} />
      </ToolkitReviewSection>
      {result && <ToolkitReviewCalculationStages locale={locale} result={result} />}
      <ToolkitReviewSection title={ru ? 'Состав' : 'Componență'}>
        <div className="facade-table">
          {project.panels.filter((item) => item.count > 0).map((item) => (
            <div key={item.id} className="facade-line">
              <div className="facade-line-title"><strong>{name(item.manufacturer, item.model, ru ? 'Панели' : 'Panouri')}</strong><small>{item.count} {ru ? 'шт.' : 'buc.'} · {item.powerW} W</small></div>
            </div>
          ))}
          {project.inverters.filter((item) => item.count > 0).map((item) => (
            <div key={item.id} className="facade-line">
              <div className="facade-line-title"><strong>{name(item.manufacturer, item.model, ru ? 'Инвертор' : 'Invertor')}</strong><small>{item.count} × {fmt(item.acPowerKw)} kW</small></div>
            </div>
          ))}
          {project.batteries.filter((item) => item.count > 0).map((item) => (
            <div key={item.id} className="facade-line">
              <div className="facade-line-title"><strong>{name(item.manufacturer, item.model, ru ? 'Аккумулятор' : 'Acumulator')}</strong><small>{fmt(item.usableCapacityKwh * item.count)} kWh</small></div>
            </div>
          ))}
          {!panelUnits && !project.inverters.some((item) => item.count > 0) && !project.workItems.some((item) => item.quantity > 0) && (
            <p className="plumbing-inline-empty">{ru ? 'Состав не заполнен.' : 'Componența nu este completată.'}</p>
          )}
        </div>
      </ToolkitReviewSection>
      <ToolkitReviewIssues locale={locale} issues={reviewIssues} onJump={onJump} />
    </ToolkitReviewShell>
  );
}

function ObjectStep({ project, locale, onChange }: { project: SolarProject; locale: Locale; onChange: (patch: Partial<SolarProject>) => void }) {
  const ru = locale === 'ru';
  const exportHint = solarExportPowerHint(project, ru);
  return (
    <>
      <ToolkitFields>
        <Text label={ru ? 'Объект' : 'Obiect'} value={project.title} onChange={(title) => onChange({ title })} />
        <Text label={ru ? 'Адрес / объект' : 'Adresă / obiect'} value={project.location} onChange={(location) => onChange({ location })} />
        <Choice label={ru ? 'Потребитель' : 'Consumator'} value={project.consumerType} options={ru ? [['household', 'Бытовой'], ['business', 'Компания'], ['public', 'Публичное учреждение']] : [['household', 'Casnic'], ['business', 'Companie'], ['public', 'Instituție publică']]} onChange={(consumerType) => onChange({ consumerType: consumerType as SolarProject['consumerType'] })} />
        <Choice label={ru ? 'Оператор сети' : 'Operator rețea'} value={project.dso} options={[['premier', 'Premier Energy Distribution'], ['red_nord', 'RED-Nord'], ['other', ru ? 'Другой' : 'Altul']]} onChange={(dso) => onChange({ dso: dso as SolarProject['dso'] })} />
        <Choice label={ru ? 'Режим' : 'Regim'} value={project.connectionMode} options={ru ? [['grid', 'Сеть / prosumator'], ['hybrid', 'Сеть + аккумулятор'], ['off_grid', 'Автономная система']] : [['grid', 'Rețea / prosumator'], ['hybrid', 'Rețea + acumulator'], ['off_grid', 'Sistem autonom']]} onChange={(connectionMode) => onChange({ connectionMode: connectionMode as SolarProject['connectionMode'] })} />
        <Choice label={ru ? 'Архитектура' : 'Arhitectură'} value={project.architecture} options={ru ? [['string', 'String-инвертор'], ['string_optimizers', 'String + оптимизаторы'], ['microinverter', 'Микроинверторы']] : [['string', 'Invertor string'], ['string_optimizers', 'String + optimizatoare'], ['microinverter', 'Microinvertoare']]} onChange={(architecture) => onChange({ architecture: architecture as SolarProject['architecture'] })} />
        <Choice label={ru ? 'Сеть' : 'Rețea'} value={project.phases} options={ru ? [['unknown', 'Не определено'], ['single', '1 фаза'], ['three', '3 фазы']] : [['unknown', 'Neclar'], ['single', 'Monofazat'], ['three', 'Trifazat']]} onChange={(phases) => onChange({ phases: phases as SolarProject['phases'] })} />
        <Num label={ru ? 'Договорная мощность, kW' : 'Putere contractată, kW'} value={project.contractedPowerKw} onChange={(contractedPowerKw) => onChange({ contractedPowerKw })} />
        <Num label={ru ? 'Запрошенный экспорт, kW' : 'Putere solicitată export, kW'} value={project.requestedExportKw} onChange={(requestedExportKw) => onChange({ requestedExportKw })} />
        <Num label={ru ? 'Потребление в год, kWh' : 'Consum anual, kWh'} value={project.annualConsumptionKwh} onChange={(annualConsumptionKwh) => onChange({ annualConsumptionKwh })} />
        <Num label={ru ? 'Целевая мощность DC, kWp' : 'Putere țintă DC, kWp'} value={project.targetPowerKwp} onChange={(targetPowerKwp) => onChange({ targetPowerKwp })} />
      </ToolkitFields>
      {exportHint && <p className="finishing-calc-note solar-inline-warn">{exportHint}</p>}
      <div className="solar-handover-block">
        <h3>{ru ? 'Коммерческие условия' : 'Condiții comerciale'}</h3>
        <ToolkitFields>
          <Num label={ru ? 'Срок вручную, дней' : 'Termen manual, zile'} value={project.totalDurationDays} integer onChange={(totalDurationDays) => onChange({ totalDurationDays })} />
          <Num label={ru ? 'Предложение действительно, дней' : 'Valabilitate ofertă, zile'} value={project.quoteValidDays} integer onChange={(quoteValidDays) => onChange({ quoteValidDays })} />
          <Num label={ru ? 'Гарантия на работы, месяцев' : 'Garanție lucrări, luni'} value={project.warrantyMonths} integer onChange={(warrantyMonths) => onChange({ warrantyMonths })} />
        </ToolkitFields>
      </div>
    </>
  );
}

function SolarZoneEditor({ zone, project, locale, onChange }: { zone: SolarZone; project: SolarProject; locale: Locale; onChange: (next: SolarZone) => void }) {
  const ru = locale === 'ru';
  const patch = (next: Partial<SolarZone>) => onChange({ ...zone, ...next });
  return (
    <article className="plumbing-zone-card facade-zone solar-zone-card">
      <header>
        <input aria-label={ru ? 'Название зоны' : 'Denumirea zonei'} value={zone.name} maxLength={160} onChange={(event) => patch({ name: event.target.value })} />
        <span>{fmt(zone.usableAreaM2)} m²</span>
      </header>
      <div className="facade-measure-grid solar-zone-grid">
        <Choice label={ru ? 'Размещение' : 'Amplasare'} value={zone.mountingType} options={ru ? [['pitched_roof', 'Скатная крыша'], ['flat_roof', 'Плоская крыша'], ['ground', 'На земле'], ['carport', 'Навес / carport'], ['bipv', 'BIPV'], ['floating', 'Плавающая']] : [['pitched_roof', 'Acoperiș înclinat'], ['flat_roof', 'Acoperiș plat'], ['ground', 'La sol'], ['carport', 'Carport'], ['bipv', 'BIPV'], ['floating', 'Flotantă']]} onChange={(mountingType) => patch({ mountingType: mountingType as SolarZone['mountingType'] })} />
        <Num label={ru ? 'Полезная площадь, m²' : 'Suprafață utilă, m²'} value={zone.usableAreaM2} onChange={(usableAreaM2) => patch({ usableAreaM2 })} />
        <Text label={ru ? 'Кровля / основание' : 'Învelitoare / suport'} value={zone.roofCovering} onChange={(roofCovering) => patch({ roofCovering })} />
        <Num label={ru ? 'Уклон, °' : 'Înclinare, °'} value={zone.tiltDeg} max={90} onChange={(tiltDeg) => patch({ tiltDeg })} />
        <Num label={ru ? 'Азимут, °' : 'Azimut, °'} value={zone.azimuthDeg} max={360} onChange={(azimuthDeg) => patch({ azimuthDeg })} />
        <Num label={ru ? 'Затенение, %' : 'Umbrire, %'} value={zone.shadingPct} max={100} onChange={(shadingPct) => patch({ shadingPct })} />
      </div>
      <div className="facade-measure-grid solar-zone-grid solar-zone-pro">
        <Num label={ru ? 'Направляющие, m' : 'Șine, m'} value={zone.railLengthM} onChange={(railLengthM) => patch({ railLengthM })} />
        <Num label={ru ? 'Анкеры / крюки, шт.' : 'Ancore / cârlige, buc.'} value={zone.anchorCount} integer onChange={(anchorCount) => patch({ anchorCount })} />
        <Num label={ru ? 'Балласт, kg' : 'Balast, kg'} value={zone.ballastKg} onChange={(ballastKg) => patch({ ballastKg })} />
      </div>
      <ToolkitExtrasBlock title={ru ? 'Подтверждения по зоне' : 'Confirmări zonă'}>
        <ToolkitCheckOption checked={zone.structureConfirmed} onChange={() => patch({ structureConfirmed: !zone.structureConfirmed })} label={ru ? 'Несущая конструкция подтверждена' : 'Structura portantă confirmată'} />
        <ToolkitCheckOption checked={zone.fireAccessConfirmed} onChange={() => patch({ fireAccessConfirmed: !zone.fireAccessConfirmed })} label={ru ? 'Пожарный доступ подтверждён' : 'Acces incendiu confirmat'} />
        <ToolkitCheckOption checked={zone.waterproofingConfirmed} onChange={() => patch({ waterproofingConfirmed: !zone.waterproofingConfirmed })} label={ru ? 'Герметизация проходок учтена' : 'Etanșarea străpungerilor inclusă'} />
      </ToolkitExtrasBlock>
      <label className="facade-span"><span>{ru ? 'Примечание' : 'Notă'}</span><textarea value={zone.notes} maxLength={240} onChange={(event) => patch({ notes: event.target.value })} /></label>
      {(zone.railLengthM > 0 || zone.anchorCount > 0 || zone.ballastKg > 0) && (
        <ToolkitExtrasBlock title={ru ? 'Структура — цены за ед.' : 'Structură — preț / unit.'}>
          <div className="facade-fields">
            {zone.railLengthM > 0 && (
              <>
                <Money label={ru ? 'Направляющая материал / m' : 'Șină material / m'} value={zone.railMaterialUnitPriceMdl} onChange={(railMaterialUnitPriceMdl) => patch({ railMaterialUnitPriceMdl })} />
                <Money label={ru ? 'Направляющая монтаж / m' : 'Șină montaj / m'} value={zone.railLaborUnitPriceMdl} onChange={(railLaborUnitPriceMdl) => patch({ railLaborUnitPriceMdl })} />
              </>
            )}
            {zone.anchorCount > 0 && (
              <>
                <Money label={ru ? 'Анкер материал / buc.' : 'Ancoră material / buc.'} value={zone.anchorMaterialUnitPriceMdl} onChange={(anchorMaterialUnitPriceMdl) => patch({ anchorMaterialUnitPriceMdl })} />
                <Money label={ru ? 'Анкер монтаж / buc.' : 'Ancoră montaj / buc.'} value={zone.anchorLaborUnitPriceMdl} onChange={(anchorLaborUnitPriceMdl) => patch({ anchorLaborUnitPriceMdl })} />
              </>
            )}
            {zone.ballastKg > 0 && (
                <Money label={ru ? 'Балласт материал / kg' : 'Balast material / kg'} value={zone.ballastMaterialUnitPriceMdl} onChange={(ballastMaterialUnitPriceMdl) => patch({ ballastMaterialUnitPriceMdl })} />
            )}
          </div>
        </ToolkitExtrasBlock>
      )}
    </article>
  );
}

type SolarPositionTab = 'equipment' | 'electrical' | 'works' | 'compliance';

function PositionsStep({ project, locale, commit, patch, remove }: { project: SolarProject; locale: Locale; commit: (p: SolarProject) => void; patch: (p: Partial<SolarProject>) => void; remove: <K extends 'zones' | 'panels' | 'inverters' | 'batteries' | 'optimizers' | 'strings' | 'routes' | 'protections' | 'workItems' | 'milestones'>(key: K, id: string) => void }) {
  const ru = locale === 'ru';
  const defaultZoneId = project.zones[0]?.id ?? '';
  const tabs: Array<{ id: SolarPositionTab; label: string }> = [
    { id: 'equipment', label: ru ? 'Оборудование' : 'Echipamente' },
    { id: 'electrical', label: ru ? 'DC / AC' : 'DC / AC' },
    { id: 'works', label: ru ? 'Работы и оплата' : 'Lucrări & plată' },
  ];
  tabs.push({ id: 'compliance', label: ru ? 'Документы' : 'Documente' });
  const [tab, setTab] = useState<SolarPositionTab>('equipment');
  const activeTab = tabs.some((item) => item.id === tab) ? tab : 'equipment';
  return (
    <div className="roof-positions-master">
      <div className="facade-mode-switch solar-position-tabs" role="tablist" aria-label={ru ? 'Разделы позиций' : 'Secțiuni poziții'}>
        {tabs.map((item) => (
          <button key={item.id} type="button" role="tab" aria-selected={activeTab === item.id} className={activeTab === item.id ? 'active' : ''} onClick={() => setTab(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      {activeTab === 'equipment' && (
        <>
          <ToolkitTemplateActions>
            <button type="button" onClick={() => commit({ ...project, panels: [...project.panels, createSolarPanel(defaultZoneId)] })}><Plus size={14} /><Sun size={16} /><b>{ru ? 'Фотомодуль' : 'Panou'}</b></button>
            <button type="button" onClick={() => commit({ ...project, inverters: [...project.inverters, createSolarInverter(project.architecture === 'microinverter' ? 'microinverter' : project.connectionMode === 'hybrid' ? 'hybrid' : 'string')] })}><Plus size={14} /><Gauge size={16} /><b>{ru ? 'Инвертор' : 'Invertor'}</b></button>
            <button type="button" onClick={() => commit({ ...project, batteries: [...project.batteries, createSolarBattery()] })}><Plus size={14} /><BatteryCharging size={16} /><b>{ru ? 'Аккумулятор' : 'Acumulator'}</b></button>
            {project.architecture === 'string_optimizers' && (
              <button type="button" onClick={() => commit({ ...project, optimizers: [...project.optimizers, createSolarOptimizer(defaultZoneId, defaultZoneId, locale)] })}><Plus size={14} /><Zap size={16} /><b>Optimizator</b></button>
            )}
          </ToolkitTemplateActions>
          <EquipmentTab project={project} locale={locale} commit={commit} remove={remove} />
          {project.architecture === 'string_optimizers' && (
            <SolarOptimizersSection project={project} locale={locale} commit={commit} remove={(id) => remove('optimizers', id)} />
          )}
        </>
      )}
      {activeTab === 'electrical' && (
        <>
          <ToolkitTemplateActions>
            <button type="button" onClick={() => commit({ ...project, routes: [...project.routes, createSolarRoute('dc', locale)] })}><Plus size={14} /><Cable size={16} /><b>{ru ? 'Трасса' : 'Traseu'}</b></button>
            <button type="button" onClick={() => commit({ ...project, protections: [...project.protections, createSolarProtection('dc', locale)] })}><Plus size={14} /><ShieldCheck size={16} /><b>{ru ? 'Защита' : 'Protecție'}</b></button>
            {project.architecture !== 'microinverter' && (
              <button type="button" onClick={() => commit(syncSolarStringsFromEquipment(project, locale))}>
                <Plus size={14} /><Layers3 size={16} /><b>{ru ? 'Синхронизировать string' : 'Sincronizează string'}</b>
              </button>
            )}
          </ToolkitTemplateActions>
          <ElectricalTab project={project} locale={locale} commit={commit} remove={remove} />
        </>
      )}
      {activeTab === 'works' && <EstimateTab project={project} locale={locale} commit={commit} remove={remove} />}
      {activeTab === 'compliance' && <ComplianceTab project={project} locale={locale} patch={patch} />}
    </div>
  );
}

function SolarOptimizersSection({
  project,
  locale,
  commit,
  remove,
}: {
  project: SolarProject;
  locale: Locale;
  commit: (p: SolarProject) => void;
  remove: (id: string) => void;
}) {
  const ru = locale === 'ru';
  const update = (id: string, patch: Partial<SolarOptimizer>) =>
    commit({ ...project, optimizers: project.optimizers.map((item) => (item.id === id ? { ...item, ...patch } : item)) });
  if (project.optimizers.length === 0) return null;
  return (
    <div className="electrical-lines">
      <SectionHead
        title={ru ? 'Optimizatoare DC' : 'Optimizatoare DC'}
        action={ru ? 'Добавить optimizator' : 'Adaugă optimizator'}
        onAdd={() => commit({ ...project, optimizers: [...project.optimizers, createSolarOptimizer(project.panels[0]?.id ?? '', project.zones[0]?.id ?? '', locale)] })}
      />
      {project.optimizers.map((item) => (
        <article className="electrical-line plumbing-route" key={item.id}>
          <CardHead
            title={name(item.manufacturer, item.model, ru ? 'Optimizator' : 'Optimizator')}
            onCopy={() => commit({ ...project, optimizers: [...project.optimizers, { ...item, id: solarId('optimizer') }] })}
            onDelete={() => remove(item.id)}
          />
          <div className="facade-fields">
            <Text label={ru ? 'Производитель' : 'Producător'} value={item.manufacturer} onChange={(manufacturer) => update(item.id, { manufacturer })} />
            <Text label={ru ? 'Модель' : 'Model'} value={item.model} onChange={(model) => update(item.id, { model })} />
            <Choice
              label={ru ? 'Панель' : 'Panou'}
              value={item.panelId}
              options={project.panels.filter((panel) => panel.count > 0).map((panel) => [panel.id, name(panel.manufacturer, panel.model, ru ? 'Панель' : 'Panou')])}
              onChange={(panelId) => {
                const panel = project.panels.find((row) => row.id === panelId);
                update(item.id, { panelId, zoneId: panel?.zoneId ?? item.zoneId });
              }}
            />
            <Choice label={ru ? 'Зона' : 'Zona'} value={item.zoneId} options={project.zones.map((zone) => [zone.id, zone.name])} onChange={(zoneId) => update(item.id, { zoneId })} />
            <Num label={ru ? 'Количество, шт.' : 'Cantitate, buc.'} value={item.count} integer onChange={(count) => update(item.id, { count })} />
            <Money label={ru ? 'Поставка / шт.' : 'Furnizare / buc.'} value={item.supplyUnitPriceMdl} onChange={(supplyUnitPriceMdl) => update(item.id, { supplyUnitPriceMdl })} />
            <Money label={ru ? 'Монтаж / шт.' : 'Montaj / buc.'} value={item.installationUnitPriceMdl} onChange={(installationUnitPriceMdl) => update(item.id, { installationUnitPriceMdl })} />
            <div className="hardware-sale"><span>{ru ? 'Итого' : 'Total'}</span><b>{fmt(item.count * (item.supplyUnitPriceMdl + item.installationUnitPriceMdl))} MDL</b></div>
          </div>
        </article>
      ))}
    </div>
  );
}

function EquipmentTab({project,locale,commit,remove}:{project:SolarProject;locale:Locale;commit:(p:SolarProject)=>void;remove:<K extends 'panels'|'inverters'|'batteries'>(key:K,id:string)=>void}){const ru=locale==='ru';const updatePanel=(id:string,next:Partial<SolarPanel>)=>commit({...project,panels:project.panels.map((x)=>x.id===id?{...x,...next}:x)});const updateInv=(id:string,next:Partial<SolarInverter>)=>commit({...project,inverters:project.inverters.map((x)=>x.id===id?{...x,...next}:x)});const updateBattery=(id:string,next:Partial<SolarBattery>)=>commit({...project,batteries:project.batteries.map((x)=>x.id===id?{...x,...next}:x)});return (
    <div className="electrical-lines"><SectionHead title={ru?'Фотомодули':'Panouri fotovoltaice'} action={ru?'Добавить панели':'Adaugă panouri'} onAdd={()=>commit({...project,panels:[...project.panels,createSolarPanel(project.zones[0]?.id)]})}/>{project.panels.map((item)=><article className="electrical-line plumbing-route" key={item.id}><CardHead title={name(item.manufacturer,item.model,ru?'Панели':'Panouri')} onCopy={()=>commit({...project,panels:[...project.panels,{...item,id:solarId('panel')} ]})} onDelete={()=>remove('panels',item.id)}/><div className="facade-fields"><Text label={ru?'Производитель':'Producător'} value={item.manufacturer} onChange={(manufacturer)=>updatePanel(item.id,{manufacturer})}/><Text label={ru?'Модель':'Model'} value={item.model} onChange={(model)=>updatePanel(item.id,{model})}/><Choice label={ru?'Зона':'Zona'} value={item.zoneId} options={project.zones.map((x)=>[x.id,x.name])} onChange={(zoneId)=>updatePanel(item.id,{zoneId})}/><Num label={ru?'Количество, шт.':'Cantitate, buc.'} value={item.count} integer onChange={(count)=>updatePanel(item.id,{count})}/><Num label={ru?'Мощность панели, W':'Putere panou, W'} value={item.powerW} onChange={(powerW)=>updatePanel(item.id,{powerW})}/><Money label={ru?'Поставка / шт.':'Furnizare / buc.'} value={item.supplyUnitPriceMdl} onChange={(supplyUnitPriceMdl)=>updatePanel(item.id,{supplyUnitPriceMdl})}/><Money label={ru?'Монтаж / шт.':'Montaj / buc.'} value={item.installationUnitPriceMdl} onChange={(installationUnitPriceMdl)=>updatePanel(item.id,{installationUnitPriceMdl})}/><div className="hardware-sale"><span>{ru?'Итого':'Total'}</span><b>{fmt(item.count*(item.supplyUnitPriceMdl+item.installationUnitPriceMdl))} MDL</b></div></div>{<><div className="facade-fields"><Num label="Voc, V" value={item.vocV} onChange={(vocV)=>updatePanel(item.id,{vocV})}/><Num label="Vmp, V" value={item.vmpV} onChange={(vmpV)=>updatePanel(item.id,{vmpV})}/><Num label="Isc, A" value={item.iscA} onChange={(iscA)=>updatePanel(item.id,{iscA})}/><Num label="Imp, A" value={item.impA} onChange={(impA)=>updatePanel(item.id,{impA})}/><SignedNum label="β Voc, %/°C" value={item.tempCoeffVocPctC} onChange={(tempCoeffVocPctC)=>updatePanel(item.id,{tempCoeffVocPctC})}/><SignedNum label="β Vmp, %/°C" value={item.tempCoeffVmpPctC} onChange={(tempCoeffVmpPctC)=>updatePanel(item.id,{tempCoeffVmpPctC})}/></div><Evidence supplier={item.supplier} quoteDate={item.quoteDate} warranty={item.warrantyYears} documents={item.documentsConfirmed} ru={ru} onChange={(next)=>updatePanel(item.id,next)}/></>}</article>)}
  <SectionHead title={ru?'Инверторы':'Invertoare'} action={ru?'Добавить инвертор':'Adaugă invertor'} onAdd={()=>commit({...project,inverters:[...project.inverters,createSolarInverter(project.architecture==='microinverter'?'microinverter':project.connectionMode==='hybrid'?'hybrid':'string')]})}/>{project.inverters.map((item)=><article className="electrical-line plumbing-route" key={item.id}><CardHead title={name(item.manufacturer,item.model,ru?'Инвертор':'Invertor')} onCopy={()=>commit({...project,inverters:[...project.inverters,{...item,id:solarId('inverter')}]})} onDelete={()=>remove('inverters',item.id)}/><div className="facade-fields"><Choice label={ru?'Тип':'Tip'} value={item.kind} options={ru?[['string','String'],['hybrid','Гибридный'],['microinverter','Микроинвертор']]:[['string','String'],['hybrid','Hibrid'],['microinverter','Microinvertor']]} onChange={(kind)=>updateInv(item.id,{kind:kind as SolarInverter['kind']})}/><Text label={ru?'Производитель':'Producător'} value={item.manufacturer} onChange={(manufacturer)=>updateInv(item.id,{manufacturer})}/><Text label={ru?'Модель':'Model'} value={item.model} onChange={(model)=>updateInv(item.id,{model})}/><Num label={ru?'Количество':'Cantitate'} value={item.count} integer onChange={(count)=>updateInv(item.id,{count})}/><Num label={ru?'AC мощность / шт., kW':'Putere AC / buc., kW'} value={item.acPowerKw} onChange={(acPowerKw)=>updateInv(item.id,{acPowerKw})}/><Money label={ru?'Поставка / шт.':'Furnizare / buc.'} value={item.supplyUnitPriceMdl} onChange={(supplyUnitPriceMdl)=>updateInv(item.id,{supplyUnitPriceMdl})}/><Money label={ru?'Монтаж / шт.':'Montaj / buc.'} value={item.installationUnitPriceMdl} onChange={(installationUnitPriceMdl)=>updateInv(item.id,{installationUnitPriceMdl})}/></div>{<><div className="facade-fields"><Num label="DC max, V" value={item.maxDcVoltageV} onChange={(maxDcVoltageV)=>updateInv(item.id,{maxDcVoltageV})}/><Num label="MPPT min, V" value={item.mpptMinV} onChange={(mpptMinV)=>updateInv(item.id,{mpptMinV})}/><Num label="MPPT max, V" value={item.mpptMaxV} onChange={(mpptMaxV)=>updateInv(item.id,{mpptMaxV})}/><Num label="I max / MPPT, A" value={item.maxInputCurrentA} onChange={(maxInputCurrentA)=>updateInv(item.id,{maxInputCurrentA})}/><Num label="MPPT" value={item.mpptCount} integer onChange={(mpptCount)=>updateInv(item.id,{mpptCount})}/><Num label={ru?'Входов / MPPT':'Intrări / MPPT'} value={item.inputsPerMppt} integer onChange={(inputsPerMppt)=>updateInv(item.id,{inputsPerMppt})}/></div><Evidence supplier={item.supplier} quoteDate={item.quoteDate} warranty={item.warrantyYears} documents={item.documentsConfirmed} ru={ru} onChange={(next)=>updateInv(item.id,next)}/><ToolkitExtrasBlock title={ru?'Подтверждения':'Confirmări'}><Check label={ru?'Сетевой код / настройки подтверждены':'Cod rețea / setări confirmate'} checked={item.gridCodeConfirmed} onChange={(gridCodeConfirmed)=>updateInv(item.id,{gridCodeConfirmed})}/></ToolkitExtrasBlock></>}</article>)}
  <SectionHead title={ru?'Аккумуляторы':'Acumulatoare'} action={ru?'Добавить аккумулятор':'Adaugă acumulator'} onAdd={()=>commit({...project,batteries:[...project.batteries,createSolarBattery()]})}/>{project.batteries.map((item)=><article className="electrical-line plumbing-route" key={item.id}><CardHead title={name(item.manufacturer,item.model,ru?'Аккумулятор':'Acumulator')} onCopy={()=>commit({...project,batteries:[...project.batteries,{...item,id:solarId('battery')}]})} onDelete={()=>remove('batteries',item.id)}/><div className="facade-fields"><Text label={ru?'Производитель':'Producător'} value={item.manufacturer} onChange={(manufacturer)=>updateBattery(item.id,{manufacturer})}/><Text label={ru?'Модель':'Model'} value={item.model} onChange={(model)=>updateBattery(item.id,{model})}/><Num label={ru?'Количество':'Cantitate'} value={item.count} integer onChange={(count)=>updateBattery(item.id,{count})}/><Num label={ru?'Полезная ёмкость / шт., kWh':'Capacitate utilă / buc., kWh'} value={item.usableCapacityKwh} onChange={(usableCapacityKwh)=>updateBattery(item.id,{usableCapacityKwh})}/><Money label={ru?'Поставка / шт.':'Furnizare / buc.'} value={item.supplyUnitPriceMdl} onChange={(supplyUnitPriceMdl)=>updateBattery(item.id,{supplyUnitPriceMdl})}/><Money label={ru?'Монтаж / шт.':'Montaj / buc.'} value={item.installationUnitPriceMdl} onChange={(installationUnitPriceMdl)=>updateBattery(item.id,{installationUnitPriceMdl})}/></div>{<><div className="facade-fields"><Text label={ru?'Химия':'Chimie'} value={item.chemistry} onChange={(chemistry)=>updateBattery(item.id,{chemistry})}/><Num label={ru?'Номинальная ёмкость, kWh':'Capacitate nominală, kWh'} value={item.nominalCapacityKwh} onChange={(nominalCapacityKwh)=>updateBattery(item.id,{nominalCapacityKwh})}/><Num label={ru?'Мощность заряда, kW':'Putere încărcare, kW'} value={item.chargePowerKw} onChange={(chargePowerKw)=>updateBattery(item.id,{chargePowerKw})}/><Num label={ru?'Мощность разряда, kW':'Putere descărcare, kW'} value={item.dischargePowerKw} onChange={(dischargePowerKw)=>updateBattery(item.id,{dischargePowerKw})}/></div><ToolkitExtrasBlock title={ru?'Подтверждения':'Confirmări'}><Check label="BMS" checked={item.bmsIncluded} onChange={(bmsIncluded)=>updateBattery(item.id,{bmsIncluded})}/><Check label={ru?'Резервный выход / EPS':'Ieșire rezervă / EPS'} checked={item.backupIncluded} onChange={(backupIncluded)=>updateBattery(item.id,{backupIncluded})}/><Check label={ru?'Совместимость с инвертором подтверждена':'Compatibilitate cu invertorul confirmată'} checked={item.compatibleWithInverter} onChange={(compatibleWithInverter)=>updateBattery(item.id,{compatibleWithInverter})}/></ToolkitExtrasBlock></>}</article>)}</div>
  );
}

function ElectricalTab({project,locale,commit,remove}:{project:SolarProject;locale:Locale;commit:(p:SolarProject)=>void;remove:<K extends 'strings'|'routes'|'protections'>(key:K,id:string)=>void}){const ru=locale==='ru';const us=(id:string,next:Partial<SolarString>)=>commit({...project,strings:project.strings.map((x)=>x.id===id?{...x,...next}:x)});const ur=(id:string,next:Partial<SolarRoute>)=>commit({...project,routes:project.routes.map((x)=>x.id===id?{...x,...next}:x)});const up=(id:string,next:Partial<SolarProtection>)=>commit({...project,protections:project.protections.map((x)=>x.id===id?{...x,...next}:x)});return (
    <div className="electrical-lines">{project.architecture!=='microinverter'&&<><SectionHead title="String / MPPT" action={ru?'Добавить string':'Adaugă string'} onAdd={()=>commit({...project,strings:[...project.strings,createSolarString(project.panels[0]?.id,project.inverters[0]?.id,project.zones[0]?.id,locale)]})}/>{project.strings.map((item)=>{const values=solarStringValues(project,item);const invalid=Boolean(values.inverter&&(values.vocColdV>values.inverter.maxDcVoltageV||values.vmpHotV<values.inverter.mpptMinV||values.vmpHotV>values.inverter.mpptMaxV||values.currentA>values.inverter.maxInputCurrentA));return <article className={`electrical-line plumbing-route${invalid ? ' solar-string-invalid' : ''}`} key={item.id}><CardHead title={item.name||'String'} onDelete={()=>remove('strings',item.id)}/><div className="facade-fields"><Text label={ru?'Название':'Denumire'} value={item.name} onChange={(name)=>us(item.id,{name})}/><Choice label={ru?'Панель':'Panou'} value={item.panelId} options={project.panels.map((x)=>[x.id,name(x.manufacturer,x.model,'Panel')])} onChange={(panelId)=>us(item.id,{panelId})}/><Choice label={ru?'Инвертор':'Invertor'} value={item.inverterId} options={project.inverters.map((x)=>[x.id,name(x.manufacturer,x.model,'Invertor')])} onChange={(inverterId)=>us(item.id,{inverterId})}/><Num label={ru?'Панелей в string':'Panouri / string'} value={item.panelCount} integer onChange={(panelCount)=>us(item.id,{panelCount})}/><Num label="MPPT №" value={item.mpptNumber} integer onChange={(mpptNumber)=>us(item.id,{mpptNumber})}/><Num label={ru?'Параллельных string':'Stringuri paralele'} value={item.parallelStrings} integer onChange={(parallelStrings)=>us(item.id,{parallelStrings})}/><SignedNum label={ru?'Мин. температура, °C':'Temperatură min., °C'} value={item.minDesignTempC} onChange={(minDesignTempC)=>us(item.id,{minDesignTempC})}/><Num label={ru?'Макс. температура ячейки, °C':'Temperatură max. celulă, °C'} value={item.maxCellTempC} max={150} onChange={(maxCellTempC)=>us(item.id,{maxCellTempC})}/></div><div className="finishing-calc-note solar-string-summary"><span>Voc cold <b>{fmt(values.vocColdV)} V</b></span><span>Vmp hot <b>{fmt(values.vmpHotV)} V</b></span><span>Isc <b>{fmt(values.currentA)} A</b></span>{invalid&&<em>{ru?'Проверьте пределы инвертора':'Verificați limitele invertorului'}</em>}</div></article>})}</>}
  <SectionHead title={ru?'Кабельные трассы':'Trasee de cablu'} action={ru?'Добавить трассу':'Adaugă traseu'} onAdd={()=>commit({...project,routes:[...project.routes,createSolarRoute('dc',locale)]})}/>{project.routes.map((item)=><article className="electrical-line plumbing-route" key={item.id}><CardHead title={item.name||'—'} onDelete={()=>remove('routes',item.id)}/><div className="facade-fields"><Text label={ru?'Название':'Denumire'} value={item.name} onChange={(name)=>ur(item.id,{name})}/><Choice label={ru?'Тип':'Tip'} value={item.kind} options={[['dc','DC'],['ac','AC'],['grounding',ru?'Заземление':'Împământare'],['communication',ru?'Связь':'Comunicație']]} onChange={(kind)=>ur(item.id,{kind:kind as SolarRoute['kind']})}/><Num label={ru?'Длина, m':'Lungime, m'} value={item.lengthM} onChange={(lengthM)=>ur(item.id,{lengthM})}/><Num label={ru?'Сечение, mm²':'Secțiune, mm²'} value={item.sectionMm2} onChange={(sectionMm2)=>ur(item.id,{sectionMm2})}/><Money label={ru?'Материал / m':'Material / m'} value={item.materialUnitPriceMdl} onChange={(materialUnitPriceMdl)=>ur(item.id,{materialUnitPriceMdl})}/><Money label={ru?'Прокладка / m':'Pozare / m'} value={item.laborUnitPriceMdl} onChange={(laborUnitPriceMdl)=>ur(item.id,{laborUnitPriceMdl})}/>{<><Num label={ru?'Расчётный ток, A':'Curent calculat, A'} value={item.designCurrentA} onChange={(designCurrentA)=>ur(item.id,{designCurrentA})}/><Num label={ru?'Падение напряжения, %':'Cădere tensiune, %'} value={item.voltageDropPct} max={100} onChange={(voltageDropPct)=>ur(item.id,{voltageDropPct})}/><Text label={ru?'Способ прокладки':'Mod de pozare'} value={item.installationMethod} onChange={(installationMethod)=>ur(item.id,{installationMethod})}/></>}</div></article>)}
  <SectionHead title={ru?'Защита и безопасность':'Protecție și siguranță'} action={ru?'Добавить защиту':'Adaugă protecție'} onAdd={()=>commit({...project,protections:[...project.protections,createSolarProtection('dc',locale)]})}/>{project.protections.map((item)=><article className="electrical-line plumbing-route" key={item.id}><CardHead title={item.name||'—'} onDelete={()=>remove('protections',item.id)}/><div className="facade-fields"><Text label={ru?'Название':'Denumire'} value={item.name} onChange={(name)=>up(item.id,{name})}/><Choice label={ru?'Сторона':'Parte'} value={item.side} options={[['dc','DC'],['ac','AC'],['grounding',ru?'Заземление':'Împământare'],['fire',ru?'Пожарная':'Incendiu']]} onChange={(side)=>up(item.id,{side:side as SolarProtection['side']})}/><Text label={ru?'Тип устройства':'Tip dispozitiv'} value={item.protectionType} onChange={(protectionType)=>up(item.id,{protectionType})}/><Text label={ru?'Номинал / класс':'Nominal / clasă'} value={item.rating} onChange={(rating)=>up(item.id,{rating})}/><Num label={ru?'Количество':'Cantitate'} value={item.count} integer onChange={(count)=>up(item.id,{count})}/><Money label={ru?'Материал / шт.':'Material / buc.'} value={item.materialUnitPriceMdl} onChange={(materialUnitPriceMdl)=>up(item.id,{materialUnitPriceMdl})}/><Money label={ru?'Монтаж / шт.':'Montaj / buc.'} value={item.installationUnitPriceMdl} onChange={(installationUnitPriceMdl)=>up(item.id,{installationUnitPriceMdl})}/></div></article>)}</div>
  );
}

function EstimateTab({project,locale,commit,remove}:{project:SolarProject;locale:Locale;commit:(p:SolarProject)=>void;remove:<K extends 'workItems'|'milestones'>(key:K,id:string)=>void}){const ru=locale==='ru';const uw=(id:string,next:Partial<SolarWorkItem>)=>commit({...project,workItems:project.workItems.map((x)=>x.id===id?{...x,...next}:x)});const um=(id:string,next:Partial<SolarMilestone>)=>commit({...project,milestones:project.milestones.map((x)=>x.id===id?{...x,...next}:x)});const phases=ru?[['survey','Обследование'],['design','Проектирование'],['permits','Документы'],['mounting','Конструкция'],['grid','Подключение'],['monitoring','Мониторинг'],['commissioning','Испытания'],['handover','Сдача'],['logistics','Логистика'],['other','Другое']]:[['survey','Inspectare'],['design','Proiectare'],['permits','Documente'],['mounting','Structură'],['grid','Racordare'],['monitoring','Monitorizare'],['commissioning','Testare'],['handover','Predare'],['logistics','Logistică'],['other','Altele']];return (
    <div className="electrical-lines"><SectionHead title={ru?'Работы и дополнительные расходы':'Lucrări și cheltuieli suplimentare'} action={ru?'Добавить позицию':'Adaugă poziție'} onAdd={()=>commit({...project,workItems:[...project.workItems,createSolarWorkItem('other',locale)]})}/><div className="facade-template-actions"><button type="button" onClick={()=>commit(appendSolarGridConnectionTemplates(project,locale))}><Plus/>{ru?'Шаблон racordare OSD':'Șablon racordare OSD'}</button><button type="button" onClick={()=>commit(appendSolarMonitoringTemplates(project,locale))}><Plus/>{ru?'Monitorizare':'Monitorizare'}</button><button type="button" onClick={()=>commit(appendSolarEvChargerTemplates(project,locale))}><Plus/>{ru?'Stație EV':'Stație EV'}</button></div><div className="facade-template-actions">{(['survey','design','permits','mounting','commissioning','handover','logistics'] as const).map((phase)=><button type="button" key={phase} onClick={()=>commit({...project,workItems:[...project.workItems,createSolarWorkItem(phase,locale)]})}><Plus/>{phases.find(([key])=>key===phase)?.[1]}</button>)}</div>{project.workItems.map((item)=><article className="electrical-line plumbing-route" key={item.id}><CardHead title={item.name||'—'} onCopy={()=>commit({...project,workItems:[...project.workItems,{...item,id:solarId('work')}]})} onDelete={()=>remove('workItems',item.id)}/><div className="facade-fields"><Text label={ru?'Название':'Denumire'} value={item.name} onChange={(name)=>uw(item.id,{name})}/><Choice label={ru?'Раздел':'Capitol'} value={item.phase} options={phases} onChange={(phase)=>uw(item.id,{phase:phase as SolarWorkItem['phase']})}/><Choice label={ru?'Ресурс':'Resursă'} value={item.resourceType} options={ru?[['labor','Работа'],['material','Материал'],['equipment','Оборудование'],['subcontract','Субподряд']]:[['labor','Manoperă'],['material','Material'],['equipment','Utilaj'],['subcontract','Subcontract']]} onChange={(resourceType)=>uw(item.id,{resourceType:resourceType as SolarWorkItem['resourceType']})}/><Choice label={ru?'Единица':'Unitate'} value={item.unit} options={[['pcs',ru?'шт.':'buc.'],['m','m'],['m2','m²'],['kg','kg'],['hours',ru?'ч':'ore'],['days',ru?'дн.':'zile'],['trip',ru?'рейс':'cursă'],['set',ru?'компл.':'set'],['lump',ru?'поз.':'lot']]} onChange={(unit)=>uw(item.id,{unit:unit as SolarWorkItem['unit']})}/><Num label={ru?'Количество':'Cantitate'} value={item.quantity} onChange={(quantity)=>uw(item.id,{quantity})}/><Money label={ru?'Цена / ед.':'Preț / unit.'} value={item.unitPriceMdl} onChange={(unitPriceMdl)=>uw(item.id,{unitPriceMdl})}/>{<><Text label={ru?'Поставщик / подрядчик':'Furnizor / antreprenor'} value={item.supplier} onChange={(supplier)=>uw(item.id,{supplier})}/><DateField label={ru?'Дата цены':'Data prețului'} value={item.quoteDate} onChange={(quoteDate)=>uw(item.id,{quoteDate})}/><Text label={ru?'Критерий приёмки':'Criteriu acceptare'} value={item.acceptanceCriteria} onChange={(acceptanceCriteria)=>uw(item.id,{acceptanceCriteria})}/></>}</div><div className="hardware-sale"><span>{ru?'Итого':'Total'}</span><b>{fmt(item.quantity*item.unitPriceMdl)} MDL</b></div></article>)}<SolarMilestonesBlock project={project} locale={locale} commit={commit} updateMilestone={um} /></div>
  );
}

function SolarMilestonesBlock({
  project,
  locale,
  commit,
  updateMilestone,
}: {
  project: SolarProject;
  locale: Locale;
  commit: (p: SolarProject) => void;
  updateMilestone: (id: string, next: Partial<SolarMilestone>) => void;
}) {
  const ru = locale === 'ru';
  const pct = Math.round(project.milestones.reduce((sum, item) => sum + item.paymentPct, 0) * 100) / 100;
  return (
    <section className="solar-handover-block construction-milestones-block">
      <div className="electrical-section-title">
        <h3>{ru ? 'График оплаты' : 'Grafic de plată'} · {fmt(pct)}%</h3>
        <button type="button" onClick={() => commit({ ...project, milestones: [...project.milestones, createSolarMilestone()] })}>
          <Plus size={14} />{ru ? 'Добавить платёж' : 'Adaugă plata'}
        </button>
      </div>
      <ToolkitTemplateActions>
        {SOLAR_MILESTONE_PRESETS.map((preset) => (
          <button type="button" key={preset.id} onClick={() => commit(applySolarMilestonePreset(project, preset.id))}>
            <Plus size={14} /><b>{ru ? preset.ru : preset.ro}</b>
          </button>
        ))}
      </ToolkitTemplateActions>
      <div className="electrical-lines">
        {project.milestones.map((item) => (
          <article key={item.id} className="electrical-line plumbing-route">
            <header>
              <strong>{item.name || '—'}</strong>
              <button
                type="button"
                aria-label={ru ? 'Удалить' : 'Șterge'}
                onClick={() => commit({ ...project, milestones: project.milestones.filter((row) => row.id !== item.id) })}
              >
                <Trash2 size={14} />
              </button>
            </header>
            <div className="facade-fields">
              <Text label={ru ? 'Платёж' : 'Plată'} value={item.name} onChange={(name) => updateMilestone(item.id, { name })} />
              <Num label="%" value={item.paymentPct} max={100} onChange={(paymentPct) => updateMilestone(item.id, { paymentPct })} />
              <Num label={ru ? 'Срок, дней' : 'Termen, zile'} value={item.durationDays} max={3650} integer onChange={(durationDays) => updateMilestone(item.id, { durationDays })} />
              <Text label={ru ? 'Условие приёмки' : 'Condiție de acceptare'} value={item.acceptance} onChange={(acceptance) => updateMilestone(item.id, { acceptance })} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ComplianceTab({ project, locale, patch }: { project: SolarProject; locale: Locale; patch: (next: Partial<SolarProject>) => void }) {
  const ru = locale === 'ru';
  const statuses = ru
    ? [['unknown', 'Не определено'], ['not_required', 'Не требуется'], ['required_missing', 'Требуется, отсутствует'], ['submitted', 'Подано / на согласовании'], ['available', 'Получено / имеется']]
    : [['unknown', 'Neclar'], ['not_required', 'Nu este necesar'], ['required_missing', 'Necesar, lipsește'], ['submitted', 'Depus / în coordonare'], ['available', 'Disponibil']];
  const fields: Array<[keyof SolarProject, string]> = [
    ['gridApplicationStatus', ru ? 'Заявление оператору сети' : 'Cerere către OSD'],
    ['connectionNoticeStatus', 'Aviz de racordare'],
    ['electricalProjectStatus', ru ? 'Электрический проект' : 'Proiect electric'],
    ['coordinationStatus', ru ? 'Согласование проекта' : 'Coordonarea proiectului'],
    ['structuralAssessmentStatus', ru ? 'Проверка несущей конструкции' : 'Evaluarea structurii'],
    ['supplierContractStatus', ru ? 'Договор с поставщиком энергии' : 'Contract cu furnizorul'],
    ['commissioningStatus', ru ? 'Допуск / ввод в эксплуатацию' : 'Admitere / punere în funcțiune'],
  ];
  const checks: Array<[keyof SolarProject, string]> = [
    ['shadingReviewed', ru ? 'Затенение проверено' : 'Umbrirea verificată'],
    ['fireSafetyReviewed', ru ? 'Пожарная безопасность проверена' : 'Securitatea la incendiu verificată'],
    ['fallProtectionIncluded', ru ? 'Доступ и защита от падения включены' : 'Accesul și protecția la cădere incluse'],
    ['lightningProtectionReviewed', ru ? 'Молниезащита согласована' : 'Protecția la trăsnet verificată'],
    ['groundingMeasured', ru ? 'Заземление измерено' : 'Împământarea măsurată'],
    ['antiIslandingConfirmed', 'Anti-islanding'],
    ['labelsIncluded', ru ? 'Маркировка и предупреждения включены' : 'Etichetele și avertizările incluse'],
    ['testReportIncluded', ru ? 'Протокол испытаний включён' : 'Raportul de testare inclus'],
    ['asBuiltIncluded', 'As-built'],
    ['warrantiesIncluded', ru ? 'Гарантии и декларации включены' : 'Garanțiile și declarațiile incluse'],
    ['monitoringHandoverIncluded', ru ? 'Доступ к мониторингу передаётся' : 'Accesul la monitorizare se predă'],
  ];
  return (
    <div className="solar-handover-block">
      <h3>{ru ? 'Документы OSD' : 'Documente OSD'}</h3>
      <ToolkitFields>{fields.map(([key, label]) => <Choice key={key} label={label} value={String(project[key])} options={statuses} onChange={(value) => patch({ [key]: value } as Partial<SolarProject>)} />)}</ToolkitFields>
      <h3>{ru ? 'Безопасность и передача' : 'Siguranță și predare'}</h3>
      <ToolkitExtrasBlock title={ru ? 'Подтверждения' : 'Confirmări'}>
        {checks.map(([key, label]) => <Check key={key} label={label} checked={project[key] === true} onChange={(value) => patch({ [key]: value } as Partial<SolarProject>)} />)}
      </ToolkitExtrasBlock>
    </div>
  );
}

function SectionHead({ title, action, onAdd }: { title: string; action: string; onAdd: () => void }) {
  return (
    <div className="electrical-section-title">
      <h3>{title}</h3>
      <button type="button" onClick={onAdd}><Plus size={14} />{action}</button>
    </div>
  );
}
function CardHead({ title, onCopy, onDelete }: { title: string; onCopy?: () => void; onDelete: () => void }) {
  return (
    <header>
      <strong>{title}</strong>
      <span>
        {onCopy && <button type="button" onClick={onCopy} aria-label="Duplicate"><Copy size={14} /></button>}
        <button type="button" onClick={onDelete} aria-label="Delete"><Trash2 size={14} /></button>
      </span>
    </header>
  );
}
function Choice({ label, value, options, onChange }: { label: string; value: string; options: ReadonlyArray<readonly string[]>; onChange: (value: string) => void }) {
  return <SelectField className="plumbing-toolkit-select" label={label} value={value} options={options.map(([key, text]) => ({ value: key ?? '', label: text ?? '' }))} onChange={onChange} />;
}
function Text({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label><span>{label}</span><input value={value} maxLength={240} onChange={(event) => onChange(event.target.value)} /></label>;
}
function DateField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label><span>{label}</span><input type="date" value={value} onChange={(event) => onChange(event.target.value)} /></label>;
}
function Num({ label, value, onChange, max = 10_000_000, integer = false }: { label: string; value: number; onChange: (value: number) => void; max?: number; integer?: boolean }) {
  return <label><span>{label}</span><input type="number" min="0" max={max} step={integer ? 1 : 0.01} value={value || ''} placeholder="0" onChange={(event) => { const next = bounded(event.target.value, max); onChange(integer ? Math.round(next) : next); }} /></label>;
}
function SignedNum({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return <label><span>{label}</span><input type="number" min="-100" max="100" step="0.001" value={value || ''} placeholder="0" onChange={(event) => { const v = Number(event.target.value); onChange(Number.isFinite(v) ? Math.max(-100, Math.min(100, v)) : 0); }} /></label>;
}
function Money({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return <label className="solar-price-field"><span>{label}</span><input type="number" min="0" max="100000000" step="0.01" value={value || ''} placeholder="0" onChange={(event) => onChange(bounded(event.target.value, 100_000_000))} /></label>;
}
function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <ToolkitCheckOption checked={checked} onChange={() => onChange(!checked)} label={label} />;
}
function move<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  if (item === undefined) return items;
  next.splice(to, 0, item);
  return next;
}
function Evidence({
  supplier,
  quoteDate,
  warranty,
  documents,
  ru,
  onChange,
}: {
  supplier: string;
  quoteDate: string;
  warranty: number;
  documents: boolean;
  ru: boolean;
  onChange: (next: { supplier?: string; quoteDate?: string; warrantyYears?: number; documentsConfirmed?: boolean }) => void;
}) {
  return (
    <>
      <div className="facade-fields">
        <Text label={ru ? 'Поставщик' : 'Furnizor'} value={supplier} onChange={(value) => onChange({ supplier: value })} />
        <DateField label={ru ? 'Дата предложения' : 'Data ofertei'} value={quoteDate} onChange={(value) => onChange({ quoteDate: value })} />
        <Num label={ru ? 'Гарантия, лет' : 'Garanție, ani'} value={warranty} max={100} onChange={(value) => onChange({ warrantyYears: value })} />
      </div>
      <ToolkitExtrasBlock title={ru ? 'Документы' : 'Documente'}>
        <ToolkitCheckOption
          checked={documents}
          onChange={() => onChange({ documentsConfirmed: !documents })}
          label={ru ? 'Документы подтверждены' : 'Documente confirmate'}
        />
      </ToolkitExtrasBlock>
    </>
  );
}
const bounded=(raw:string,max:number)=>{const value=Number(raw);return Number.isFinite(value)?Math.round(Math.max(0,Math.min(max,value))*10000)/10000:0};
const fmt=(value:number)=>new Intl.NumberFormat('ro-MD',{maximumFractionDigits:2}).format(value);
const money=(value:number)=>new Intl.NumberFormat('ro-MD',{maximumFractionDigits:0}).format(value);
const name=(a:string,b:string,fallback:string)=>[a,b].filter(Boolean).join(' ')||fallback;
