import { BatteryCharging, Building2, Cable, Copy, FileOutput, Gauge, Layers3, ListChecks, PackagePlus, Plus, Ruler, ShieldCheck, Sun, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { sectionReachBlock, type CompositionSection } from '../composition';
import type { EstimateResult, Locale } from '../types';
import { SelectField } from './SelectField';
import {
  applySolarPreset,
  collectSolarIssues,
  createSolarBattery, createSolarInverter, createSolarMilestone, createSolarPanel,
  createSolarProtection, createSolarRoute, createSolarString, createSolarWorkItem, createSolarZone,
  getSolarProject, migrateLegacySolarProject, solarAcPowerKw, solarBatteryUsableKwh, solarDcPowerKwp,
  solarId, solarProjectTotal, solarSectionAdvanceBlock, solarStringValues,
  type SolarBattery, type SolarInverter, type SolarMilestone, type SolarPanel, type SolarPresetKey, type SolarProject,
  type SolarProtection, type SolarRoute, type SolarString, type SolarWorkItem, type SolarZone,
} from '../solar-project';
import { EstimatorPriceList, type EstimatorPriceEntry } from './EstimatorPrices';
import { mergeReviewIssues, ToolkitReviewCalculationStages, ToolkitReviewIssues, ToolkitReviewResultMoney, ToolkitReviewSection, ToolkitReviewShell } from './toolkit/CompositionReview';
import { ToolkitCheckOption, ToolkitExtrasBlock, ToolkitFields, ToolkitSheet, ToolkitTotal, ToolkitTotalsBar } from './toolkit/ToolkitLayout';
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
  const project = useMemo(
    () => (diagnostic.solarProject ? getSolarProject(diagnostic.solarProject) : migrateLegacySolarProject(diagnostic, locale)),
    [diagnostic, locale],
  );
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

  const commit = (next: SolarProject) => onApplyDiagnostic({ ...diagnostic, solarProject: next, enabledWorkModules: [] });
  const patch = (next: Partial<SolarProject>) => commit({ ...project, ...next });
  const remove = <K extends 'zones' | 'panels' | 'inverters' | 'batteries' | 'strings' | 'routes' | 'protections' | 'workItems' | 'milestones'>(key: K, id: string) =>
    commit({ ...project, [key]: project[key].filter((item) => item.id !== id) });

  const dc = solarDcPowerKwp(project);
  const ac = solarAcPowerKw(project);
  const battery = solarBatteryUsableKwh(project);
  const positionCount = project.panels.length + project.inverters.length + project.batteries.length + project.routes.length + project.protections.length + project.workItems.length;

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
      {step >= 2 && step <= 4 && (
        <ToolkitTotalsBar>
          <ToolkitTotal value={fmt(dc)} label="kWp DC" />
          <ToolkitTotal value={fmt(ac)} label="kW AC" />
          <ToolkitTotal value={fmt(battery)} label={ru ? 'kWh накоп.' : 'kWh stocare'} />
          <ToolkitTotal value={String(positionCount)} label={ru ? 'позиций' : 'poziții'} accent />
        </ToolkitTotalsBar>
      )}
      <article className="facade-card">
        {step === 1 && <ObjectStep project={project} locale={locale} onChange={patch} />}
        {step === 2 && (
          <div className="facade-master">
            <aside className="facade-zone-list">
              {project.zones.map((zone, index) => (
                <div key={zone.id} className={`facade-zone-row ${zone.id === selectedZone?.id ? 'active' : ''}`}>
                  <button type="button" onClick={() => setSelectedZoneId(zone.id)}>
                    <b>{zone.name}</b>
                    <small>{fmt(zone.usableAreaM2)} m²</small>
                  </button>
                  <span>
                    <button type="button" disabled={index === 0} onClick={() => patch({ zones: move(project.zones, index, index - 1) })} aria-label={ru ? 'Выше' : 'Mai sus'}>↑</button>
                    <button type="button" disabled={index === project.zones.length - 1} onClick={() => patch({ zones: move(project.zones, index, index + 1) })} aria-label={ru ? 'Ниже' : 'Mai jos'}>↓</button>
                    <button type="button" onClick={() => duplicateZone(zone)} aria-label={ru ? 'Дублировать' : 'Duplică'}><Copy size={14} /></button>
                    <button type="button" onClick={() => setPendingDeleteZone(zone.id)} aria-label={ru ? 'Удалить' : 'Șterge'}><Trash2 size={14} /></button>
                  </span>
                </div>
              ))}
              <div className="plumbing-add-zone">
                <button type="button" onClick={addZone}><Plus size={14} />{ru ? 'Добавить зону' : 'Adaugă zonă'}</button>
              </div>
            </aside>
            <div className="facade-zone-editor">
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
      <p className="finishing-calc-note">
        {ru
          ? 'Цены на оборудование и работы вводятся на шаге мастера «Цены». Режим Pro сохраняется в данных проекта.'
          : 'Prețurile pentru echipamente și lucrări se introduc la pasul „Prețuri”. Modul Pro rămâne în datele proiectului.'}
      </p>
    </ToolkitSheet>
  );
}

function SolarExamplesStep({ locale, project, onApply }: { locale: Locale; project: SolarProject; onApply: (next: SolarProject) => void }) {
  const ru = locale === 'ru';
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
  return (
    <section className="facade-system-step">
      <p className="finishing-calc-note">
        {ru
          ? 'Примеры добавляют зону (если её нет), типовое оборудование и работы. Существующие строки не удаляются.'
          : 'Exemplele adaugă zona (dacă lipsește), echipamente tipice și lucrări. Pozițiile existente nu se șterg.'}
      </p>
      <div className="facade-systems">
        {presets.map((preset) => (
          <button type="button" key={preset.key} onClick={() => onApply(applySolarPreset(project, preset.key, locale))}>
            <b>{preset.title}</b>
            <span>{preset.hint}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function SolarReview({ locale, project, result, onJump }: { locale: Locale; project: SolarProject; result?: EstimateResult | null; onJump: (section: CompositionSection) => void }) {
  const ru = locale === 'ru';
  const reviewIssues = mergeReviewIssues(collectSolarIssues(project, ru), result);
  const panelUnits = project.panels.reduce((sum, item) => sum + item.count, 0);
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
          <span><b>{fmt(solarProjectTotal(project))}</b><small>MDL</small></span>
        </div>
        {result && <ToolkitReviewResultMoney locale={locale} result={result} />}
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
      <div className="solar-handover-block">
        <h3>{ru ? 'Коммерческие условия' : 'Condiții comerciale'}</h3>
        <ToolkitFields>
          <Num label={ru ? 'Срок вручную, дней' : 'Termen manual, zile'} value={project.totalDurationDays} integer onChange={(totalDurationDays) => onChange({ totalDurationDays })} />
          <Num label={ru ? 'Предложение действительно, дней' : 'Valabilitate ofertă, zile'} value={project.quoteValidDays} integer onChange={(quoteValidDays) => onChange({ quoteValidDays })} />
          <Num label={ru ? 'Гарантия на работы, месяцев' : 'Garanție lucrări, luni'} value={project.warrantyMonths} integer onChange={(warrantyMonths) => onChange({ warrantyMonths })} />
        </ToolkitFields>
        <p className="finishing-calc-note">{ru ? 'Срок не рассчитывается автоматически: его подтверждает сметчик.' : 'Termenul nu este calculat automat: este confirmat de devizier.'}</p>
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
      {project.mode === 'pro' && (
        <>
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
        </>
      )}
    </article>
  );
}

function PositionsStep({ project, locale, commit, patch, remove }: { project: SolarProject; locale: Locale; commit: (p: SolarProject) => void; patch: (p: Partial<SolarProject>) => void; remove: <K extends 'zones' | 'panels' | 'inverters' | 'batteries' | 'strings' | 'routes' | 'protections' | 'workItems' | 'milestones'>(key: K, id: string) => void }) {
  const ru = locale === 'ru';
  const defaultZoneId = project.zones[0]?.id ?? '';
  return (
    <div className="roof-positions-master">
      <div className="construction-add-items plumbing-add-zone">
        <button type="button" onClick={() => commit({ ...project, panels: [...project.panels, createSolarPanel(defaultZoneId)] })}><Sun size={14} />{ru ? 'Фотомодуль' : 'Panou'}</button>
        <button type="button" onClick={() => commit({ ...project, inverters: [...project.inverters, createSolarInverter(project.architecture === 'microinverter' ? 'microinverter' : project.connectionMode === 'hybrid' ? 'hybrid' : 'string')] })}><Gauge size={14} />{ru ? 'Инвертор' : 'Invertor'}</button>
        <button type="button" onClick={() => commit({ ...project, batteries: [...project.batteries, createSolarBattery()] })}><BatteryCharging size={14} />{ru ? 'Аккумулятор' : 'Acumulator'}</button>
        <button type="button" onClick={() => commit({ ...project, routes: [...project.routes, createSolarRoute('dc', locale)] })}><Cable size={14} />{ru ? 'Трасса' : 'Traseu'}</button>
        <button type="button" onClick={() => commit({ ...project, protections: [...project.protections, createSolarProtection('dc', locale)] })}><ShieldCheck size={14} />{ru ? 'Защита' : 'Protecție'}</button>
        <button type="button" onClick={() => commit({ ...project, workItems: [...project.workItems, createSolarWorkItem('other', locale)] })}><PackagePlus size={14} />{ru ? 'Работа' : 'Lucrare'}</button>
      </div>
      <EquipmentTab project={project} locale={locale} commit={commit} remove={remove} />
      <ElectricalTab project={project} locale={locale} commit={commit} remove={remove} />
      <EstimateTab project={project} locale={locale} commit={commit} remove={remove} />
      {project.mode === 'pro' && <ComplianceTab project={project} locale={locale} patch={patch} />}
    </div>
  );
}

function EquipmentTab({project,locale,commit,remove}:{project:SolarProject;locale:Locale;commit:(p:SolarProject)=>void;remove:<K extends 'panels'|'inverters'|'batteries'>(key:K,id:string)=>void}){const ru=locale==='ru';const updatePanel=(id:string,next:Partial<SolarPanel>)=>commit({...project,panels:project.panels.map((x)=>x.id===id?{...x,...next}:x)});const updateInv=(id:string,next:Partial<SolarInverter>)=>commit({...project,inverters:project.inverters.map((x)=>x.id===id?{...x,...next}:x)});const updateBattery=(id:string,next:Partial<SolarBattery>)=>commit({...project,batteries:project.batteries.map((x)=>x.id===id?{...x,...next}:x)});return (
    <div className="electrical-lines"><SectionHead title={ru?'Фотомодули':'Panouri fotovoltaice'} action={ru?'Добавить панели':'Adaugă panouri'} onAdd={()=>commit({...project,panels:[...project.panels,createSolarPanel(project.zones[0]?.id)]})}/>{project.panels.map((item)=><article className="electrical-line plumbing-route" key={item.id}><CardHead title={name(item.manufacturer,item.model,ru?'Панели':'Panouri')} onCopy={()=>commit({...project,panels:[...project.panels,{...item,id:solarId('panel')} ]})} onDelete={()=>remove('panels',item.id)}/><div className="facade-fields"><Text label={ru?'Производитель':'Producător'} value={item.manufacturer} onChange={(manufacturer)=>updatePanel(item.id,{manufacturer})}/><Text label={ru?'Модель':'Model'} value={item.model} onChange={(model)=>updatePanel(item.id,{model})}/><Choice label={ru?'Зона':'Zona'} value={item.zoneId} options={project.zones.map((x)=>[x.id,x.name])} onChange={(zoneId)=>updatePanel(item.id,{zoneId})}/><Num label={ru?'Количество, шт.':'Cantitate, buc.'} value={item.count} integer onChange={(count)=>updatePanel(item.id,{count})}/><Num label={ru?'Мощность панели, W':'Putere panou, W'} value={item.powerW} onChange={(powerW)=>updatePanel(item.id,{powerW})}/><Money label={ru?'Поставка / шт.':'Furnizare / buc.'} value={item.supplyUnitPriceMdl} onChange={(supplyUnitPriceMdl)=>updatePanel(item.id,{supplyUnitPriceMdl})}/><Money label={ru?'Монтаж / шт.':'Montaj / buc.'} value={item.installationUnitPriceMdl} onChange={(installationUnitPriceMdl)=>updatePanel(item.id,{installationUnitPriceMdl})}/><div className="hardware-sale"><span>{ru?'Итого':'Total'}</span><b>{fmt(item.count*(item.supplyUnitPriceMdl+item.installationUnitPriceMdl))} MDL</b></div></div>{project.mode==='pro'&&<><div className="facade-fields"><Num label="Voc, V" value={item.vocV} onChange={(vocV)=>updatePanel(item.id,{vocV})}/><Num label="Vmp, V" value={item.vmpV} onChange={(vmpV)=>updatePanel(item.id,{vmpV})}/><Num label="Isc, A" value={item.iscA} onChange={(iscA)=>updatePanel(item.id,{iscA})}/><Num label="Imp, A" value={item.impA} onChange={(impA)=>updatePanel(item.id,{impA})}/><SignedNum label="β Voc, %/°C" value={item.tempCoeffVocPctC} onChange={(tempCoeffVocPctC)=>updatePanel(item.id,{tempCoeffVocPctC})}/><SignedNum label="β Vmp, %/°C" value={item.tempCoeffVmpPctC} onChange={(tempCoeffVmpPctC)=>updatePanel(item.id,{tempCoeffVmpPctC})}/></div><Evidence supplier={item.supplier} quoteDate={item.quoteDate} warranty={item.warrantyYears} documents={item.documentsConfirmed} ru={ru} onChange={(next)=>updatePanel(item.id,next)}/></>}</article>)}
  <SectionHead title={ru?'Инверторы':'Invertoare'} action={ru?'Добавить инвертор':'Adaugă invertor'} onAdd={()=>commit({...project,inverters:[...project.inverters,createSolarInverter(project.architecture==='microinverter'?'microinverter':project.connectionMode==='hybrid'?'hybrid':'string')]})}/>{project.inverters.map((item)=><article className="electrical-line plumbing-route" key={item.id}><CardHead title={name(item.manufacturer,item.model,ru?'Инвертор':'Invertor')} onCopy={()=>commit({...project,inverters:[...project.inverters,{...item,id:solarId('inverter')}]})} onDelete={()=>remove('inverters',item.id)}/><div className="facade-fields"><Choice label={ru?'Тип':'Tip'} value={item.kind} options={ru?[['string','String'],['hybrid','Гибридный'],['microinverter','Микроинвертор']]:[['string','String'],['hybrid','Hibrid'],['microinverter','Microinvertor']]} onChange={(kind)=>updateInv(item.id,{kind:kind as SolarInverter['kind']})}/><Text label={ru?'Производитель':'Producător'} value={item.manufacturer} onChange={(manufacturer)=>updateInv(item.id,{manufacturer})}/><Text label={ru?'Модель':'Model'} value={item.model} onChange={(model)=>updateInv(item.id,{model})}/><Num label={ru?'Количество':'Cantitate'} value={item.count} integer onChange={(count)=>updateInv(item.id,{count})}/><Num label={ru?'AC мощность / шт., kW':'Putere AC / buc., kW'} value={item.acPowerKw} onChange={(acPowerKw)=>updateInv(item.id,{acPowerKw})}/><Money label={ru?'Поставка / шт.':'Furnizare / buc.'} value={item.supplyUnitPriceMdl} onChange={(supplyUnitPriceMdl)=>updateInv(item.id,{supplyUnitPriceMdl})}/><Money label={ru?'Монтаж / шт.':'Montaj / buc.'} value={item.installationUnitPriceMdl} onChange={(installationUnitPriceMdl)=>updateInv(item.id,{installationUnitPriceMdl})}/></div>{project.mode==='pro'&&<><div className="facade-fields"><Num label="DC max, V" value={item.maxDcVoltageV} onChange={(maxDcVoltageV)=>updateInv(item.id,{maxDcVoltageV})}/><Num label="MPPT min, V" value={item.mpptMinV} onChange={(mpptMinV)=>updateInv(item.id,{mpptMinV})}/><Num label="MPPT max, V" value={item.mpptMaxV} onChange={(mpptMaxV)=>updateInv(item.id,{mpptMaxV})}/><Num label="I max / MPPT, A" value={item.maxInputCurrentA} onChange={(maxInputCurrentA)=>updateInv(item.id,{maxInputCurrentA})}/><Num label="MPPT" value={item.mpptCount} integer onChange={(mpptCount)=>updateInv(item.id,{mpptCount})}/><Num label={ru?'Входов / MPPT':'Intrări / MPPT'} value={item.inputsPerMppt} integer onChange={(inputsPerMppt)=>updateInv(item.id,{inputsPerMppt})}/></div><Evidence supplier={item.supplier} quoteDate={item.quoteDate} warranty={item.warrantyYears} documents={item.documentsConfirmed} ru={ru} onChange={(next)=>updateInv(item.id,next)}/><ToolkitExtrasBlock title={ru?'Подтверждения':'Confirmări'}><Check label={ru?'Сетевой код / настройки подтверждены':'Cod rețea / setări confirmate'} checked={item.gridCodeConfirmed} onChange={(gridCodeConfirmed)=>updateInv(item.id,{gridCodeConfirmed})}/></ToolkitExtrasBlock></>}</article>)}
  <SectionHead title={ru?'Аккумуляторы':'Acumulatoare'} action={ru?'Добавить аккумулятор':'Adaugă acumulator'} onAdd={()=>commit({...project,batteries:[...project.batteries,createSolarBattery()]})}/>{project.batteries.map((item)=><article className="electrical-line plumbing-route" key={item.id}><CardHead title={name(item.manufacturer,item.model,ru?'Аккумулятор':'Acumulator')} onCopy={()=>commit({...project,batteries:[...project.batteries,{...item,id:solarId('battery')}]})} onDelete={()=>remove('batteries',item.id)}/><div className="facade-fields"><Text label={ru?'Производитель':'Producător'} value={item.manufacturer} onChange={(manufacturer)=>updateBattery(item.id,{manufacturer})}/><Text label={ru?'Модель':'Model'} value={item.model} onChange={(model)=>updateBattery(item.id,{model})}/><Num label={ru?'Количество':'Cantitate'} value={item.count} integer onChange={(count)=>updateBattery(item.id,{count})}/><Num label={ru?'Полезная ёмкость / шт., kWh':'Capacitate utilă / buc., kWh'} value={item.usableCapacityKwh} onChange={(usableCapacityKwh)=>updateBattery(item.id,{usableCapacityKwh})}/><Money label={ru?'Поставка / шт.':'Furnizare / buc.'} value={item.supplyUnitPriceMdl} onChange={(supplyUnitPriceMdl)=>updateBattery(item.id,{supplyUnitPriceMdl})}/><Money label={ru?'Монтаж / шт.':'Montaj / buc.'} value={item.installationUnitPriceMdl} onChange={(installationUnitPriceMdl)=>updateBattery(item.id,{installationUnitPriceMdl})}/></div>{project.mode==='pro'&&<><div className="facade-fields"><Text label={ru?'Химия':'Chimie'} value={item.chemistry} onChange={(chemistry)=>updateBattery(item.id,{chemistry})}/><Num label={ru?'Номинальная ёмкость, kWh':'Capacitate nominală, kWh'} value={item.nominalCapacityKwh} onChange={(nominalCapacityKwh)=>updateBattery(item.id,{nominalCapacityKwh})}/><Num label={ru?'Мощность заряда, kW':'Putere încărcare, kW'} value={item.chargePowerKw} onChange={(chargePowerKw)=>updateBattery(item.id,{chargePowerKw})}/><Num label={ru?'Мощность разряда, kW':'Putere descărcare, kW'} value={item.dischargePowerKw} onChange={(dischargePowerKw)=>updateBattery(item.id,{dischargePowerKw})}/></div><ToolkitExtrasBlock title={ru?'Подтверждения':'Confirmări'}><Check label="BMS" checked={item.bmsIncluded} onChange={(bmsIncluded)=>updateBattery(item.id,{bmsIncluded})}/><Check label={ru?'Резервный выход / EPS':'Ieșire rezervă / EPS'} checked={item.backupIncluded} onChange={(backupIncluded)=>updateBattery(item.id,{backupIncluded})}/><Check label={ru?'Совместимость с инвертором подтверждена':'Compatibilitate cu invertorul confirmată'} checked={item.compatibleWithInverter} onChange={(compatibleWithInverter)=>updateBattery(item.id,{compatibleWithInverter})}/></ToolkitExtrasBlock></>}</article>)}</div>
  );
}

function ElectricalTab({project,locale,commit,remove}:{project:SolarProject;locale:Locale;commit:(p:SolarProject)=>void;remove:<K extends 'strings'|'routes'|'protections'>(key:K,id:string)=>void}){const ru=locale==='ru';const us=(id:string,next:Partial<SolarString>)=>commit({...project,strings:project.strings.map((x)=>x.id===id?{...x,...next}:x)});const ur=(id:string,next:Partial<SolarRoute>)=>commit({...project,routes:project.routes.map((x)=>x.id===id?{...x,...next}:x)});const up=(id:string,next:Partial<SolarProtection>)=>commit({...project,protections:project.protections.map((x)=>x.id===id?{...x,...next}:x)});return (
    <div className="electrical-lines">{project.mode==='pro'&&project.architecture!=='microinverter'&&<><SectionHead title="String / MPPT" action={ru?'Добавить string':'Adaugă string'} onAdd={()=>commit({...project,strings:[...project.strings,createSolarString(project.panels[0]?.id,project.inverters[0]?.id,project.zones[0]?.id,locale)]})}/>{project.strings.map((item)=>{const values=solarStringValues(project,item);const invalid=Boolean(values.inverter&&(values.vocColdV>values.inverter.maxDcVoltageV||values.vmpHotV<values.inverter.mpptMinV||values.vmpHotV>values.inverter.mpptMaxV||values.currentA>values.inverter.maxInputCurrentA));return <article className={`electrical-line plumbing-route${invalid ? ' solar-string-invalid' : ''}`} key={item.id}><CardHead title={item.name||'String'} onDelete={()=>remove('strings',item.id)}/><div className="facade-fields"><Text label={ru?'Название':'Denumire'} value={item.name} onChange={(name)=>us(item.id,{name})}/><Choice label={ru?'Панель':'Panou'} value={item.panelId} options={project.panels.map((x)=>[x.id,name(x.manufacturer,x.model,'Panel')])} onChange={(panelId)=>us(item.id,{panelId})}/><Choice label={ru?'Инвертор':'Invertor'} value={item.inverterId} options={project.inverters.map((x)=>[x.id,name(x.manufacturer,x.model,'Invertor')])} onChange={(inverterId)=>us(item.id,{inverterId})}/><Num label={ru?'Панелей в string':'Panouri / string'} value={item.panelCount} integer onChange={(panelCount)=>us(item.id,{panelCount})}/><Num label="MPPT №" value={item.mpptNumber} integer onChange={(mpptNumber)=>us(item.id,{mpptNumber})}/><Num label={ru?'Параллельных string':'Stringuri paralele'} value={item.parallelStrings} integer onChange={(parallelStrings)=>us(item.id,{parallelStrings})}/><SignedNum label={ru?'Мин. температура, °C':'Temperatură min., °C'} value={item.minDesignTempC} onChange={(minDesignTempC)=>us(item.id,{minDesignTempC})}/><Num label={ru?'Макс. температура ячейки, °C':'Temperatură max. celulă, °C'} value={item.maxCellTempC} max={150} onChange={(maxCellTempC)=>us(item.id,{maxCellTempC})}/></div><div className="finishing-calc-note solar-string-summary"><span>Voc cold <b>{fmt(values.vocColdV)} V</b></span><span>Vmp hot <b>{fmt(values.vmpHotV)} V</b></span><span>Isc <b>{fmt(values.currentA)} A</b></span>{invalid&&<em>{ru?'Проверьте пределы инвертора':'Verificați limitele invertorului'}</em>}</div></article>})}</>}
  <SectionHead title={ru?'Кабельные трассы':'Trasee de cablu'} action={ru?'Добавить трассу':'Adaugă traseu'} onAdd={()=>commit({...project,routes:[...project.routes,createSolarRoute('dc',locale)]})}/>{project.routes.map((item)=><article className="electrical-line plumbing-route" key={item.id}><CardHead title={item.name||'—'} onDelete={()=>remove('routes',item.id)}/><div className="facade-fields"><Text label={ru?'Название':'Denumire'} value={item.name} onChange={(name)=>ur(item.id,{name})}/><Choice label={ru?'Тип':'Tip'} value={item.kind} options={[['dc','DC'],['ac','AC'],['grounding',ru?'Заземление':'Împământare'],['communication',ru?'Связь':'Comunicație']]} onChange={(kind)=>ur(item.id,{kind:kind as SolarRoute['kind']})}/><Num label={ru?'Длина, m':'Lungime, m'} value={item.lengthM} onChange={(lengthM)=>ur(item.id,{lengthM})}/><Num label={ru?'Сечение, mm²':'Secțiune, mm²'} value={item.sectionMm2} onChange={(sectionMm2)=>ur(item.id,{sectionMm2})}/><Money label={ru?'Материал / m':'Material / m'} value={item.materialUnitPriceMdl} onChange={(materialUnitPriceMdl)=>ur(item.id,{materialUnitPriceMdl})}/><Money label={ru?'Прокладка / m':'Pozare / m'} value={item.laborUnitPriceMdl} onChange={(laborUnitPriceMdl)=>ur(item.id,{laborUnitPriceMdl})}/>{project.mode==='pro'&&<><Num label={ru?'Расчётный ток, A':'Curent calculat, A'} value={item.designCurrentA} onChange={(designCurrentA)=>ur(item.id,{designCurrentA})}/><Num label={ru?'Падение напряжения, %':'Cădere tensiune, %'} value={item.voltageDropPct} max={100} onChange={(voltageDropPct)=>ur(item.id,{voltageDropPct})}/><Text label={ru?'Способ прокладки':'Mod de pozare'} value={item.installationMethod} onChange={(installationMethod)=>ur(item.id,{installationMethod})}/></>}</div></article>)}
  <SectionHead title={ru?'Защита и безопасность':'Protecție și siguranță'} action={ru?'Добавить защиту':'Adaugă protecție'} onAdd={()=>commit({...project,protections:[...project.protections,createSolarProtection('dc',locale)]})}/>{project.protections.map((item)=><article className="electrical-line plumbing-route" key={item.id}><CardHead title={item.name||'—'} onDelete={()=>remove('protections',item.id)}/><div className="facade-fields"><Text label={ru?'Название':'Denumire'} value={item.name} onChange={(name)=>up(item.id,{name})}/><Choice label={ru?'Сторона':'Parte'} value={item.side} options={[['dc','DC'],['ac','AC'],['grounding',ru?'Заземление':'Împământare'],['fire',ru?'Пожарная':'Incendiu']]} onChange={(side)=>up(item.id,{side:side as SolarProtection['side']})}/><Text label={ru?'Тип устройства':'Tip dispozitiv'} value={item.protectionType} onChange={(protectionType)=>up(item.id,{protectionType})}/><Text label={ru?'Номинал / класс':'Nominal / clasă'} value={item.rating} onChange={(rating)=>up(item.id,{rating})}/><Num label={ru?'Количество':'Cantitate'} value={item.count} integer onChange={(count)=>up(item.id,{count})}/><Money label={ru?'Материал / шт.':'Material / buc.'} value={item.materialUnitPriceMdl} onChange={(materialUnitPriceMdl)=>up(item.id,{materialUnitPriceMdl})}/><Money label={ru?'Монтаж / шт.':'Montaj / buc.'} value={item.installationUnitPriceMdl} onChange={(installationUnitPriceMdl)=>up(item.id,{installationUnitPriceMdl})}/></div></article>)}</div>
  );
}

function EstimateTab({project,locale,commit,remove}:{project:SolarProject;locale:Locale;commit:(p:SolarProject)=>void;remove:<K extends 'workItems'|'milestones'>(key:K,id:string)=>void}){const ru=locale==='ru';const uw=(id:string,next:Partial<SolarWorkItem>)=>commit({...project,workItems:project.workItems.map((x)=>x.id===id?{...x,...next}:x)});const um=(id:string,next:Partial<SolarMilestone>)=>commit({...project,milestones:project.milestones.map((x)=>x.id===id?{...x,...next}:x)});const phases=ru?[['survey','Обследование'],['design','Проектирование'],['permits','Документы'],['mounting','Конструкция'],['grid','Подключение'],['monitoring','Мониторинг'],['commissioning','Испытания'],['handover','Сдача'],['logistics','Логистика'],['other','Другое']]:[['survey','Inspectare'],['design','Proiectare'],['permits','Documente'],['mounting','Structură'],['grid','Racordare'],['monitoring','Monitorizare'],['commissioning','Testare'],['handover','Predare'],['logistics','Logistică'],['other','Altele']];return (
    <div className="electrical-lines"><SectionHead title={ru?'Работы и дополнительные расходы':'Lucrări și cheltuieli suplimentare'} action={ru?'Добавить позицию':'Adaugă poziție'} onAdd={()=>commit({...project,workItems:[...project.workItems,createSolarWorkItem('other',locale)]})}/><div className="facade-template-actions">{(['survey','design','permits','mounting','commissioning','handover','logistics'] as const).map((phase)=><button type="button" key={phase} onClick={()=>commit({...project,workItems:[...project.workItems,createSolarWorkItem(phase,locale)]})}><Plus/>{phases.find(([key])=>key===phase)?.[1]}</button>)}</div>{project.workItems.map((item)=><article className="electrical-line plumbing-route" key={item.id}><CardHead title={item.name||'—'} onCopy={()=>commit({...project,workItems:[...project.workItems,{...item,id:solarId('work')}]})} onDelete={()=>remove('workItems',item.id)}/><div className="facade-fields"><Text label={ru?'Название':'Denumire'} value={item.name} onChange={(name)=>uw(item.id,{name})}/><Choice label={ru?'Раздел':'Capitol'} value={item.phase} options={phases} onChange={(phase)=>uw(item.id,{phase:phase as SolarWorkItem['phase']})}/><Choice label={ru?'Ресурс':'Resursă'} value={item.resourceType} options={ru?[['labor','Работа'],['material','Материал'],['equipment','Оборудование'],['subcontract','Субподряд']]:[['labor','Manoperă'],['material','Material'],['equipment','Utilaj'],['subcontract','Subcontract']]} onChange={(resourceType)=>uw(item.id,{resourceType:resourceType as SolarWorkItem['resourceType']})}/><Choice label={ru?'Единица':'Unitate'} value={item.unit} options={[['pcs',ru?'шт.':'buc.'],['m','m'],['m2','m²'],['kg','kg'],['hours',ru?'ч':'ore'],['days',ru?'дн.':'zile'],['trip',ru?'рейс':'cursă'],['set',ru?'компл.':'set'],['lump',ru?'поз.':'lot']]} onChange={(unit)=>uw(item.id,{unit:unit as SolarWorkItem['unit']})}/><Num label={ru?'Количество':'Cantitate'} value={item.quantity} onChange={(quantity)=>uw(item.id,{quantity})}/><Money label={ru?'Цена / ед.':'Preț / unit.'} value={item.unitPriceMdl} onChange={(unitPriceMdl)=>uw(item.id,{unitPriceMdl})}/>{project.mode==='pro'&&<><Text label={ru?'Поставщик / подрядчик':'Furnizor / antreprenor'} value={item.supplier} onChange={(supplier)=>uw(item.id,{supplier})}/><DateField label={ru?'Дата цены':'Data prețului'} value={item.quoteDate} onChange={(quoteDate)=>uw(item.id,{quoteDate})}/><Text label={ru?'Критерий приёмки':'Criteriu acceptare'} value={item.acceptanceCriteria} onChange={(acceptanceCriteria)=>uw(item.id,{acceptanceCriteria})}/></>}</div><div className="hardware-sale"><span>{ru?'Итого':'Total'}</span><b>{fmt(item.quantity*item.unitPriceMdl)} MDL</b></div></article>)}<SolarMilestonesBlock project={project} locale={locale} commit={commit} updateMilestone={um} /></div>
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
      <h3>{ru ? 'Подключение и документы' : 'Racordare și documente'}</h3>
      <p className="finishing-calc-note">{ru ? 'Статусы не заменяют проверку требований оператора сети.' : 'Statuturile nu înlocuiesc verificarea cerințelor operatorului de rețea.'}</p>
      <ToolkitFields>{fields.map(([key, label]) => <Choice key={key} label={label} value={String(project[key])} options={statuses} onChange={(value) => patch({ [key]: value } as Partial<SolarProject>)} />)}</ToolkitFields>
      <h3>{ru ? 'Безопасность и передача' : 'Siguranță și predare'}</h3>
      <ToolkitExtrasBlock title={ru ? 'Подтверждения' : 'Confirmări'}>
        {checks.map(([key, label]) => <Check key={key} label={label} checked={project[key] === true} onChange={(value) => patch({ [key]: value } as Partial<SolarProject>)} />)}
      </ToolkitExtrasBlock>
      <p className="finishing-calc-note">{ru ? 'Расчёт string, защиты и сечения кабелей должны быть подтверждены проектировщиком.' : 'Calculul stringurilor, protecțiile și secțiunile cablurilor trebuie confirmate de proiectant.'}</p>
    </div>
  );
}

export function SolarPricingEditor({locale,diagnostic,onApplyDiagnostic}:{locale:Locale;diagnostic:Record<string,unknown>;onApplyDiagnostic:(value:Record<string,unknown>)=>void}){
  const ru=locale==='ru';
  const project=getSolarProject(diagnostic.solarProject);
  const commit=(next:SolarProject)=>onApplyDiagnostic({...diagnostic,solarProject:next,enabledWorkModules:[]});
  const entries:EstimatorPriceEntry[]=[];
  const values:Record<string,number>={};
  const add=(key:string,description:string,unit:string,kind:'labor'|'material',value:number)=>{entries.push({key,description,unit,kind});if(value>0)values[key]=value;};
  project.panels.filter((item)=>item.count>0).forEach((item)=>{const label=name(item.manufacturer,item.model,ru?'Фотомодуль':'Panou fotovoltaic');add(`panel:${item.id}:supply`,`${label} — ${ru?'поставка':'furnizare'}`,'buc','material',item.supplyUnitPriceMdl);add(`panel:${item.id}:install`,`${label} — ${ru?'монтаж':'montaj'}`,'buc','labor',item.installationUnitPriceMdl);});
  project.inverters.filter((item)=>item.count>0).forEach((item)=>{const label=name(item.manufacturer,item.model,ru?'Инвертор':'Invertor');add(`inverter:${item.id}:supply`,`${label} — ${ru?'поставка':'furnizare'}`,'buc','material',item.supplyUnitPriceMdl);add(`inverter:${item.id}:install`,`${label} — ${ru?'монтаж':'montaj'}`,'buc','labor',item.installationUnitPriceMdl);});
  project.batteries.filter((item)=>item.count>0).forEach((item)=>{const label=name(item.manufacturer,item.model,ru?'Аккумулятор':'Acumulator');add(`battery:${item.id}:supply`,`${label} — ${ru?'поставка':'furnizare'}`,'buc','material',item.supplyUnitPriceMdl);add(`battery:${item.id}:install`,`${label} — ${ru?'монтаж':'montaj'}`,'buc','labor',item.installationUnitPriceMdl);});
  project.routes.filter((item)=>item.lengthM>0).forEach((item)=>{const label=item.name||(ru?'Кабельная трасса':'Traseu de cablu');add(`route:${item.id}:material`,`${label} — ${ru?'материал':'material'}`,'m','material',item.materialUnitPriceMdl);add(`route:${item.id}:labor`,`${label} — ${ru?'прокладка':'pozare'}`,'m','labor',item.laborUnitPriceMdl);});
  project.protections.filter((item)=>item.count>0).forEach((item)=>{const label=item.name||(ru?'Защита':'Protecție');add(`protection:${item.id}:material`,`${label} — ${ru?'материал':'material'}`,'buc','material',item.materialUnitPriceMdl);add(`protection:${item.id}:install`,`${label} — ${ru?'монтаж':'montaj'}`,'buc','labor',item.installationUnitPriceMdl);});
  project.workItems.filter((item)=>item.quantity>0).forEach((item)=>add(`work:${item.id}`,item.name||'—',solarPriceUnit(item.unit),item.resourceType==='material'||item.resourceType==='equipment'?'material':'labor',item.unitPriceMdl));
  const apply=(next:Record<string,number>)=>commit({...project,
    panels:project.panels.map((item)=>({...item,supplyUnitPriceMdl:next[`panel:${item.id}:supply`]??0,installationUnitPriceMdl:next[`panel:${item.id}:install`]??0})),
    inverters:project.inverters.map((item)=>({...item,supplyUnitPriceMdl:next[`inverter:${item.id}:supply`]??0,installationUnitPriceMdl:next[`inverter:${item.id}:install`]??0})),
    batteries:project.batteries.map((item)=>({...item,supplyUnitPriceMdl:next[`battery:${item.id}:supply`]??0,installationUnitPriceMdl:next[`battery:${item.id}:install`]??0})),
    routes:project.routes.map((item)=>({...item,materialUnitPriceMdl:next[`route:${item.id}:material`]??0,laborUnitPriceMdl:next[`route:${item.id}:labor`]??0})),
    protections:project.protections.map((item)=>({...item,materialUnitPriceMdl:next[`protection:${item.id}:material`]??0,installationUnitPriceMdl:next[`protection:${item.id}:install`]??0})),
    workItems:project.workItems.map((item)=>({...item,unitPriceMdl:next[`work:${item.id}`]??0})),
  });
  return <EstimatorPriceList categorySlug="panouri-solare" locale={locale} entries={entries} values={values} onChange={apply}/>;
}

function solarPriceUnit(unit:SolarWorkItem['unit']){return ({pcs:'buc',m:'m',m2:'m2',kg:'kg',hours:'ore',days:'zi',trip:'cursa',set:'set',lump:'lot'} as const)[unit]}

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
function Evidence({supplier,quoteDate,warranty,documents,ru,onChange}:{supplier:string;quoteDate:string;warranty:number;documents:boolean;ru:boolean;onChange:(next:{supplier?:string;quoteDate?:string;warrantyYears?:number;documentsConfirmed?:boolean})=>void}){return <div className="facade-fields"><Text label={ru?'Поставщик':'Furnizor'} value={supplier} onChange={(value)=>onChange({supplier:value})}/><DateField label={ru?'Дата предложения':'Data ofertei'} value={quoteDate} onChange={(value)=>onChange({quoteDate:value})}/><Num label={ru?'Гарантия, лет':'Garanție, ani'} value={warranty} max={100} onChange={(value)=>onChange({warrantyYears:value})}/><Check label={ru?'Документы подтверждены':'Documente confirmate'} checked={documents} onChange={(value)=>onChange({documentsConfirmed:value})}/></div>}
const bounded=(raw:string,max:number)=>{const value=Number(raw);return Number.isFinite(value)?Math.round(Math.max(0,Math.min(max,value))*10000)/10000:0};
const fmt=(value:number)=>new Intl.NumberFormat('ro-MD',{maximumFractionDigits:2}).format(value);
const name=(a:string,b:string,fallback:string)=>[a,b].filter(Boolean).join(' ')||fallback;
