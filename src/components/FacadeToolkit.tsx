import { Building2, Copy, FileOutput, Layers3, ListChecks, Plus, Ruler, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { CalculationSettings, EstimateResult, Locale } from '../types';
import { displayUnit } from '../units';
import { SelectField } from './SelectField';
import {
  FACADE_LABELS, FACADE_SYSTEMS, applyFacadeSystem, applyManualNetFromGeometry, createFacadeWork, createFacadeZone,
  createFourFacadeZonesTemplate, facadeAggregateAreas, facadeAreas, facadeId,
  collectFacadeIssues, defaultFacadeSystemForWorkType, facadeModules, facadeRound, facadeSectionReachBlock, facadeWorkMeasure, generatedWorkId, geometryQuantity, getFacadeProject, suggestSlopesLengthM, syncFacadeProject, syncZoneGeometry,
  syncZoneWorkQuantities,
  type FacadeIssue,
  type FacadeFastenerMode, type FacadeOpening, type FacadeProject, type FacadeSection, type FacadeSystemKey,
  type FacadeWorkType, type FacadeZone, type FacadeZoneType,
} from '../facade';
import type { WorkModule } from '../types';
import {
  ToolkitCheckOption, ToolkitExtrasBlock, ToolkitSheet, ToolkitTotal, ToolkitTotalsBar,
} from './toolkit/ToolkitLayout';
import { ToolkitTabs } from './toolkit/ToolkitTabs';

type Props = {
  locale: Locale;
  diagnostic: Record<string, unknown>;
  onApplyDiagnostic: (value: Record<string, unknown>) => void;
  projectTitle?: string;
  onProjectTitle?: (value: string) => void;
  settings?: CalculationSettings;
  onSettings?: (settings: CalculationSettings) => void;
  result?: EstimateResult | null;
  savedAt?: string;
  onLeave?: () => void;
  onExport?: () => void;
  section: FacadeSection;
  onSectionChange: (section: FacadeSection) => void;
  workModules?: WorkModule[];
};
type Step = FacadeSection;

const GROUPS: Array<{ key: string; ru: string; ro: string; types: FacadeWorkType[] }> = [
  { key: 'scaffold', ru: 'Леса', ro: 'Schelă', types: ['scaffolding'] },
  { key: 'prep', ru: 'Подготовка', ro: 'Pregătire', types: ['demolition', 'preparation', 'repairs'] },
  { key: 'insulation', ru: 'Утепление', ro: 'Termoizolație', types: ['insulation'] },
  { key: 'mesh', ru: 'Армирование', ro: 'Armare', types: ['mesh'] },
  { key: 'finish', ru: 'Декоративная отделка', ro: 'Finisaj decorativ', types: ['decorative_plaster', 'plinth'] },
  { key: 'paint', ru: 'Покраска', ro: 'Vopsire', types: ['painting'] },
  { key: 'linear', ru: 'Отливы и доборы', ro: 'Glafuri și accesorii', types: ['slopes', 'window_sills', 'drip_edge'] },
];

const STEP_COPY: Array<{ id: Step; icon: typeof Building2; ru: string; ro: string }> = [
  { id: 1, icon: Building2, ru: 'Объект', ro: 'Obiect' },
  { id: 2, icon: Ruler, ru: 'Зоны и замеры', ro: 'Zone și măsurători' },
  { id: 3, icon: Layers3, ru: 'Система', ro: 'Sistem' },
  { id: 4, icon: ListChecks, ru: 'Работы', ro: 'Lucrări' },
  { id: 5, icon: FileOutput, ru: 'Проверка', ro: 'Verificare' },
];

const ONBOARDING_KEY = 'forma-facade-onboarding-v1';

export function FacadeToolkit({ locale, diagnostic, onApplyDiagnostic, projectTitle = '', onProjectTitle, settings, result, section, onSectionChange, workModules = [] }: Props) {
  const project = useMemo(() => getFacadeProject(diagnostic.facadeProject, locale, diagnostic), [diagnostic, locale]);
  const labels = FACADE_LABELS[locale];
  const ru = locale === 'ru';
  const step = section;
  const setStep = onSectionChange;
  const [selectedId, setSelectedId] = useState(project.zones[0]?.id ?? '');
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [systemKey, setSystemKey] = useState<FacadeSystemKey>(() => defaultFacadeSystemForWorkType(project.workType));
  const [applyScope, setApplyScope] = useState<'current' | 'selected' | 'all'>('current');
  const [picked, setPicked] = useState<string[]>([]);
  const [replacePrompt, setReplacePrompt] = useState(false);
  const [thickness, setThickness] = useState(10);
  const [rate, setRate] = useState(6);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [sectionBlockMessage, setSectionBlockMessage] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(() => {
    try { return localStorage.getItem(ONBOARDING_KEY) !== '1'; } catch { return true; }
  });
  const [extraDemolition, setExtraDemolition] = useState(false);
  const [extraScaffolding, setExtraScaffolding] = useState(false);
  const moduleHelp = useMemo(() => new Map(workModules.map((module) => [module.key, module.helpText ?? ''])), [workModules]);

  useEffect(() => {
    if (!diagnostic.facadeProject) onApplyDiagnostic({ ...diagnostic, facadeProject: project, enabledWorkModules: facadeModules(project) });
  }, [diagnostic, onApplyDiagnostic, project]);
  useEffect(() => {
    setSystemKey(defaultFacadeSystemForWorkType(project.workType));
  }, [project.workType]);
  useEffect(() => {
    const title = projectTitle.trim();
    if (!title || project.title === title) return;
    patch({ title });
  }, [projectTitle, project.title]);
  useEffect(() => {
    if (!project.zones.some((zone) => zone.id === selectedId)) setSelectedId(project.zones[0]?.id ?? '');
  }, [project.zones, selectedId]);

  const commit = (next: FacadeProject, extra: Record<string, unknown> = {}) => {
    const synced = syncFacadeProject(next);
    const totals = facadeAggregateAreas(synced);
    onApplyDiagnostic({
      ...diagnostic,
      ...extra,
      facadeProject: synced,
      enabledWorkModules: facadeModules(synced),
      facadeArea: totals.net,
    });
  };
  const patch = (value: Partial<FacadeProject>) => commit({ ...project, ...value });
  const updateZone = (id: string, zone: FacadeZone) => commit({
    ...project,
    zones: project.zones.map((item) => item.id === id ? syncZoneWorkQuantities(zone) : item),
  });
  const aggregate = useMemo(() => facadeAggregateAreas(project), [project]);
  const gross = aggregate.gross;
  const openings = aggregate.openings;
  const net = aggregate.net;
  const recommendedSystem = defaultFacadeSystemForWorkType(project.workType);
  const selected = project.zones.find((zone) => zone.id === selectedId) ?? project.zones[0];
  const issues = collectFacadeIssues(project, ru);
  const goToSection = (target: Step) => {
    if (target === step) return;
    const block = facadeSectionReachBlock(project, step, target, ru);
    if (block) {
      setSectionBlockMessage(block);
      return;
    }
    setSectionBlockMessage(null);
    setStep(target);
  };

  const dismissOnboarding = () => {
    setShowOnboarding(false);
    try { localStorage.setItem(ONBOARDING_KEY, '1'); } catch { /* ignore */ }
  };

  const applyFourSidesTemplate = () => {
    const template = createFourFacadeZonesTemplate(locale);
    commit({ ...project, zones: template });
    setSelectedId(template[0]?.id ?? '');
  };

  const applyExtraWorks = (zones: FacadeZone[], ids: Set<string>, types: readonly FacadeWorkType[]) => {
    let next = zones;
    for (const type of types) {
      next = next.map((zone) => (ids.has(zone.id) ? applyFacadeSystem(zone, [type], 'keep') : zone));
    }
    return next;
  };

  const addZone = (type: FacadeZoneType) => {
    const number = project.zones.filter((zone) => zone.type === type).length + 1;
    const base = labels.zones[type];
    const zone = createFacadeZone(type, locale, number > 1 ? `${base} ${number}` : base);
    commit({ ...project, zones: [...project.zones, zone] });
    setSelectedId(zone.id);
  };
  const duplicateZone = (zone: FacadeZone) => {
    const id = facadeId('facade');
    const copy: FacadeZone = {
      ...zone, id, name: `${zone.name} · ${ru ? 'копия' : 'copie'}`,
      openings: (zone.openings ?? []).map((opening) => ({ ...opening, id: facadeId('opening') })),
      works: zone.works.map((work) => ({ ...work, id: work.generated ? generatedWorkId(id, work.type) : facadeId('work'), generated: work.generated })),
    };
    commit({ ...project, zones: [...project.zones, copy] });
    setSelectedId(id);
  };
  const targets = () => {
    if (applyScope === 'all') return project.zones;
    if (applyScope === 'selected') return project.zones.filter((zone) => picked.includes(zone.id));
    return selected ? [selected] : [];
  };
  const applySystem = (mode: 'replace' | 'keep') => {
    const ids = new Set(targets().map((zone) => zone.id));
    const types: readonly FacadeWorkType[] = FACADE_SYSTEMS[systemKey];
    const zones = project.zones.map((zone) => {
      if (!ids.has(zone.id)) return zone;
      const next = applyFacadeSystem(zone, types, mode);
      if (!types.includes('insulation')) return next;
      return { ...next, insulationThicknessCm: thickness, dowelQty: project.fastenerMode === 'zone' ? next.dowelQty : Math.round(facadeAreas(next).net * rate) };
    });
    const extras: FacadeWorkType[] = [
      ...(extraDemolition ? (['demolition'] as const) : []),
      ...(extraScaffolding ? (['scaffolding'] as const) : []),
    ];
    const withExtras = extras.length
      ? applyExtraWorks(zones, ids, extras)
      : zones;
    patch({
      zones: withExtras,
      ...(types.includes('insulation') ? { fastenerMode: project.fastenerMode === 'project' ? 'project' : 'rate', fastenerRatePerM2: rate } : {}),
    });
    setReplacePrompt(false);
  };
  const requestApply = () => {
    const types: readonly FacadeWorkType[] = FACADE_SYSTEMS[systemKey];
    const conflict = targets().some((zone) => zone.works.some((work) => types.includes(work.type)));
    if (conflict) setReplacePrompt(true);
    else applySystem('replace');
  };

  return <ToolkitSheet>
    <ToolkitTabs
      locale={locale}
      tabs={STEP_COPY}
      step={step}
      issues={issues}
      blockMessage={sectionBlockMessage}
      reachBlock={(target) => facadeSectionReachBlock(project, step, target, ru)}
      onSelect={goToSection}
      onBlocked={setSectionBlockMessage}
    />

    {step >= 2 && step <= 4 && (
      <ToolkitTotalsBar>
        <ToolkitTotal value={gross} label={ru ? 'м² валовая' : 'm² brută'} />
        <ToolkitTotal value={openings} label={ru ? 'м² проёмы' : 'm² goluri'} />
        <ToolkitTotal value={net} label={ru ? 'м² чистая' : 'm² netă'} accent />
      </ToolkitTotalsBar>
    )}

    <article className="facade-card">
    {step === 1 && showOnboarding && (
      <div className="facade-onboarding">
        <strong>{ru ? 'Как собрать фасад за несколько минут' : 'Cum compuneți fațada în câteva minute'}</strong>
        <ol>
          <li>{ru ? 'Зоны и размеры (или один фасад для покраски).' : 'Zone și dimensiuni (sau o fațadă pentru vopsire).'}</li>
          <li>{ru ? '«Применить систему» — работы появятся с объёмами из геометрии.' : '«Aplică sistemul» — lucrările apar cu cantități din geometrie.'}</li>
          <li>{ru ? 'Проверка → цены за м² → условия → результат.' : 'Verificare → prețuri pe m² → condiții → rezultat.'}</li>
        </ol>
        <button type="button" onClick={dismissOnboarding}>{ru ? 'Понятно' : 'Am înțeles'}</button>
      </div>
    )}

    {step === 1 && <div className="facade-fields">
      <label><span>{ru ? 'Название проекта' : 'Denumirea proiectului'} <i className="req">*</i></span><input maxLength={120} value={projectTitle} placeholder={ru ? 'например, Утепление фасада — Штефан чел Маре 12' : 'ex. Izolarea fațadei — Ștefan cel Mare 12'} onChange={(event) => onProjectTitle?.(event.target.value)} /></label>
      <label><span>{ru ? 'Заказчик' : 'Beneficiar'}</span><input maxLength={120} value={project.client ?? ''} placeholder={ru ? 'например, Иван Иванов' : 'ex. Ion Popescu'} onChange={(event) => patch({ client: event.target.value })} /></label>
      <ToolkitSelect label={ru ? 'Тип объекта' : 'Tip obiect'} value={project.objectType} options={ru ? [['house','Частный дом'],['apartment_block','Многоквартирный дом'],['commercial','Коммерческое здание'],['other','Другое']] : [['house','Casă privată'],['apartment_block','Bloc locativ'],['commercial','Clădire comercială'],['other','Altul']]} onChange={(objectType) => patch({ objectType: objectType as FacadeProject['objectType'] })} />
      <ToolkitSelect label={ru ? 'Тип работ' : 'Tip lucrări'} value={project.workType} options={ru ? [['new','Полное утепление фасада'],['renovation','Реконструкция фасада'],['repair','Частичный ремонт'],['painting','Покраска фасада']] : [['new','Izolare completă a fațadei'],['renovation','Renovarea fațadei'],['repair','Reparație parțială'],['painting','Vopsirea fațadei']]} onChange={(workType) => patch({ workType: workType as FacadeProject['workType'] })} />
      <label><span>{ru ? 'Город' : 'Localitate'}</span><input maxLength={80} value={project.locality} placeholder={ru ? 'например, Кишинёв' : 'ex. Chișinău'} onChange={(event) => patch({ locality: event.target.value })} /></label>
      <label><span>{ru ? 'Расстояние от города, км' : 'Distanța față de localitate, km'}</span><input type="number" min={0} max={1000} step={1} value={project.outsideCityKm || ''} placeholder="0" onChange={(event) => patch({ outsideCityKm: bounded(event.target.value, 1000) })} /></label>
      <label className="facade-span"><span>{ru ? 'Описание' : 'Descriere'}</span><textarea maxLength={500} rows={4} value={project.description ?? ''} placeholder={ru ? 'Всё важное: состояние стен, доступ, сроки…' : 'Orice relevant: starea pereților, accesul, termenele…'} onChange={(event) => patch({ description: event.target.value })} /></label>
    </div>}

    {step === 2 && <div className="facade-master">
      <div className="facade-template-actions">
        <button type="button" onClick={applyFourSidesTemplate}>{ru ? 'Шаблон: 4 стороны дома' : 'Șablon: 4 laturi casă'}</button>
        <button type="button" onClick={() => {
          const zone = createFacadeZone('other', locale, ru ? 'Фасад 1' : 'Fațada 1');
          commit({ ...project, zones: [zone] });
          setSelectedId(zone.id);
        }}>{ru ? 'Один фасад' : 'O singură fațadă'}</button>
      </div>
      <aside className="facade-zone-list">
        {project.zones.map((zone, index) => {
          const area = facadeAreas(zone);
          const invalid = area.openings > area.gross && area.gross > 0;
          return <div key={zone.id} className={`facade-zone-row ${zone.id === selected?.id ? 'active' : ''}`}>
            <button type="button" onClick={() => setSelectedId(zone.id)}><b>{zone.name}</b><small>{facadeRound(area.net)} м²{invalid ? (ru ? ' · ошибка' : ' · eroare') : ''}</small></button>
            <span>
              <button type="button" disabled={index === 0} onClick={() => patch({ zones: move(project.zones, index, index - 1) })} aria-label={ru ? 'Выше' : 'Mai sus'}>↑</button>
              <button type="button" disabled={index === project.zones.length - 1} onClick={() => patch({ zones: move(project.zones, index, index + 1) })} aria-label={ru ? 'Ниже' : 'Mai jos'}>↓</button>
              <button type="button" onClick={() => duplicateZone(zone)} aria-label={ru ? 'Дублировать зону' : 'Duplică zona'}><Copy size={14} /></button>
              <button type="button" onClick={() => setPendingDelete(zone.id)} aria-label={ru ? 'Удалить зону' : 'Șterge zona'}><Trash2 size={14} /></button>
            </span>
          </div>;
        })}
        <div className="plumbing-add-zone">{(Object.keys(labels.zones) as FacadeZoneType[]).map((type) => <button type="button" key={type} onClick={() => addZone(type)}><Plus size={14} />{labels.zones[type]}</button>)}</div>
      </aside>
      <div className="facade-zone-editor">
        {selected ? <ZoneEditor zone={selected} locale={locale} onChange={(zone) => updateZone(selected.id, zone)} /> : <div className="plumbing-empty"><Building2 size={30} /><strong>{ru ? 'Добавьте зону фасада' : 'Adăugați o zonă'}</strong></div>}
        {pendingDelete && <DeleteNotice locale={locale} zone={project.zones.find((zone) => zone.id === pendingDelete)} onCancel={() => setPendingDelete(null)} onConfirm={() => {
          const zone = project.zones.find((item) => item.id === pendingDelete);
          if (!zone) return;
          commit({ ...project, zones: project.zones.filter((item) => item.id !== zone.id) });
          setPendingDelete(null);
        }} />}
      </div>
    </div>}

    {step === 3 && <section className="facade-system-step">
      <p className="facade-system-recommend">
        {ru ? 'Для выбранного типа работ рекомендуем' : 'Pentru tipul de lucrări selectat recomandăm'}: <b>{systemTitle(recommendedSystem, ru)}</b>
        {systemKey !== recommendedSystem && (
          <button type="button" onClick={() => setSystemKey(recommendedSystem)}>{ru ? 'Выбрать' : 'Alege'}</button>
        )}
      </p>
      <div className="facade-systems">
        {(Object.keys(FACADE_SYSTEMS) as FacadeSystemKey[]).map((key) => <button type="button" key={key} className={systemKey === key ? 'active' : ''} onClick={() => { setSystemKey(key); setReplacePrompt(false); }}><b>{systemTitle(key, ru)}</b><span>{FACADE_SYSTEMS[key].map((type) => labels.works[type]).join(' · ')}</span></button>)}
      </div>
      <div className="plumbing-setting-grid">
        <ToolkitSelect label={ru ? 'Куда применить' : 'Unde se aplică'} value={applyScope} options={ru ? [['current','Текущая зона'],['selected','Выбранные зоны'],['all','Все зоны']] : [['current','Zona curentă'],['selected','Zonele selectate'],['all','Toate zonele']]} onChange={(value) => setApplyScope(value as 'current' | 'selected' | 'all')} />
        {systemKey === 'etics' && <NumberInput label={ru ? 'Толщина, см' : 'Grosime, cm'} value={thickness} max={40} step={0.1} onChange={setThickness} />}
        {systemKey === 'etics' && <NumberInput label={ru ? 'Дюбели, шт/м²' : 'Dibluri, buc/m²'} value={rate} max={40} step={0.1} onChange={setRate} />}
      </div>
      {applyScope === 'selected' && (
        <ToolkitExtrasBlock className="facade-zone-pick" title={ru ? 'Отметьте зоны' : 'Selectați zonele'}>
          {project.zones.map((zone) => (
            <ToolkitCheckOption
              key={zone.id}
              checked={picked.includes(zone.id)}
              onChange={() => setPicked((current) => (current.includes(zone.id) ? current.filter((id) => id !== zone.id) : [...current, zone.id]))}
              label={zone.name}
            />
          ))}
        </ToolkitExtrasBlock>
      )}
      <ToolkitExtrasBlock title={ru ? 'Дополнительно к системе' : 'Suplimentar la sistem'}>
        <ToolkitCheckOption
          checked={extraDemolition}
          onChange={() => setExtraDemolition((value) => !value)}
          label={FACADE_LABELS[locale].works.demolition}
        />
        <ToolkitCheckOption
          checked={extraScaffolding}
          onChange={() => setExtraScaffolding((value) => !value)}
          label={FACADE_LABELS[locale].works.scaffolding}
        />
      </ToolkitExtrasBlock>
      <p className="finishing-calc-note">{ru ? 'Будут затронуты' : 'Vor fi afectate'}: {targets().map((zone) => zone.name).join(', ') || (ru ? 'нет зон' : 'nicio zonă')}</p>
      <div className="facade-system-actions"><button type="button" disabled={!targets().length} onClick={requestApply}>{ru ? 'Применить систему' : 'Aplică sistemul'}</button></div>
      {replacePrompt && <div className="facade-confirm"><strong>{ru ? 'В выбранных зонах уже есть эти работы' : 'Zonele selectate au deja aceste lucrări'}</strong><p>{ru ? 'Замена обновит только автоматически созданные позиции. Ручные позиции останутся.' : 'Înlocuirea actualizează doar pozițiile generate. Pozițiile manuale rămân.'}</p><span><button type="button" onClick={() => applySystem('replace')}>{ru ? 'Заменить сгенерированные' : 'Înlocuiește generatele'}</button><button type="button" onClick={() => applySystem('keep')}>{ru ? 'Оставить существующие' : 'Păstrează existentele'}</button><button type="button" onClick={() => setReplacePrompt(false)}>{ru ? 'Отмена' : 'Anulează'}</button></span></div>}
    </section>}

    {step === 4 && <>
      <WorkComposition project={project} locale={locale} moduleHelp={moduleHelp} collapsed={collapsed} onToggle={(key) => setCollapsed((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key])} onProject={patch} onZone={updateZone} />
      <FastenerEditor project={project} locale={locale} onChange={patch} />
    </>}

    {step === 5 && <Review locale={locale} project={project} projectTitle={projectTitle} gross={gross} openings={openings} net={net} issues={issues} result={result} diagnostic={diagnostic} onJump={goToSection} onCollapseFasteners={() => {
      const value = project.zones.find((zone) => zone.dowelQty > 0)?.dowelQty ?? 0;
      patch({ fastenerMode: 'project', projectDowelQty: value, zones: project.zones.map((zone) => ({ ...zone, dowelQty: 0 })) });
    }} onCollapseLinear={(type) => {
      const value = project.zones.flatMap((zone) => zone.works).find((work) => work.type === type && work.quantity > 0)?.quantity ?? 0;
      patch({ linearScope: { ...project.linearScope, [type]: 'project' }, projectLinear: { ...project.projectLinear, [type]: value }, zones: project.zones.map((zone) => ({ ...zone, works: zone.works.filter((work) => work.type !== type) })) });
    }} />}
    </article>
  </ToolkitSheet>;
}

function ZoneEditor({ zone, locale, onChange }: { zone: FacadeZone; locale: Locale; onChange: (zone: FacadeZone) => void }) {
  const ru = locale === 'ru';
  const labels = FACADE_LABELS[locale];
  const areas = facadeAreas(zone);
  const invalid = areas.gross > 0 && areas.openings > areas.gross;
  const isManual = zone.geometryMode === 'manual';
  const isDetailedOpenings = zone.openingsMode === 'detailed';
  const setMode = (geometryMode: FacadeZone['geometryMode']) => {
    if (geometryMode === 'dimensions') {
      onChange(syncZoneGeometry({ ...zone, geometryMode, manualGrossAreaM2: zone.grossAreaM2, manualNetAreaM2: zone.netAreaM2, manualOpeningsAreaM2: zone.openingsAreaM2 }));
      return;
    }
    onChange({
      ...zone,
      geometryMode: 'manual',
      grossAreaM2: zone.manualGrossAreaM2 ?? zone.grossAreaM2,
      netAreaM2: zone.manualNetAreaM2 ?? zone.netAreaM2,
      openingsAreaM2: zone.manualOpeningsAreaM2 ?? zone.openingsAreaM2,
    });
  };
  const patchManual = (patch: Partial<FacadeZone>) => {
    const next = { ...zone, ...patch };
    onChange({
      ...next,
      manualGrossAreaM2: next.grossAreaM2,
      manualNetAreaM2: next.netAreaM2,
      manualOpeningsAreaM2: next.openingsAreaM2,
    });
  };
  const updateOpening = (id: string, patch: Partial<FacadeOpening>) => {
    const openings = (zone.openings ?? []).map((item) => (item.id === id ? { ...item, ...patch } : item));
    if (isManual) onChange({ ...zone, openings });
    else onChange(syncZoneGeometry({ ...zone, openings }));
  };
  const patchOpeningsList = (openings: FacadeOpening[]) => {
    if (isManual) onChange({ ...zone, openings });
    else onChange(syncZoneGeometry({ ...zone, openings }));
  };
  return <article className="plumbing-zone-card facade-zone">
    <header><input aria-label={ru ? 'Название зоны' : 'Denumirea zonei'} value={zone.name} maxLength={80} onChange={(event) => onChange({ ...zone, name: event.target.value })} /><span>{labels.zones[zone.type]}</span></header>
    <div className="facade-mode-switch">
      <button type="button" className={!isManual ? 'active' : ''} onClick={() => setMode('dimensions')}>{ru ? 'Из длины и высоты' : 'Din lungime și înălțime'}</button>
      <button type="button" className={isManual ? 'active' : ''} onClick={() => setMode('manual')}>{ru ? 'Обмер вручную' : 'Măsurare manuală'}</button>
    </div>
    <div className="facade-measure-grid">
      {!isManual && <>
        <NumberInput label={ru ? 'Длина, м' : 'Lungime, m'} value={zone.lengthM} max={2000} step={0.01} onChange={(lengthM) => onChange(syncZoneGeometry({ ...zone, lengthM }))} />
        <NumberInput label={ru ? 'Высота, м' : 'Înălțime, m'} value={zone.heightM} max={200} step={0.01} onChange={(heightM) => onChange(syncZoneGeometry({ ...zone, heightM }))} />
        <ReadOnlyMeasure label={ru ? 'Валовая, м²' : 'Brută, m²'} value={areas.gross} />
        <ReadOnlyMeasure label={ru ? 'Проёмы, м²' : 'Goluri, m²'} value={areas.openings} />
        <ReadOnlyMeasure label={ru ? 'Чистая, м²' : 'Netă, m²'} value={areas.net} />
      </>}
      {isManual && <>
        <NumberInput label={ru ? 'Валовая, м²' : 'Brută, m²'} value={zone.grossAreaM2} max={100000} step={0.01} onChange={(grossAreaM2) => patchManual({ grossAreaM2 })} />
        {!isDetailedOpenings && (
          <NumberInput label={ru ? 'Проёмы, м²' : 'Goluri, m²'} value={zone.openingsAreaM2} max={100000} step={0.01} onChange={(openingsAreaM2) => patchManual({ openingsAreaM2 })} />
        )}
        <NumberInput label={ru ? 'Чистая, м²' : 'Netă, m²'} value={zone.netAreaM2} max={100000} step={0.01} onChange={(netAreaM2) => patchManual({ netAreaM2 })} />
        <div className="facade-inline-action">
          <button type="button" onClick={() => onChange(applyManualNetFromGeometry(zone))}>{ru ? 'Чистая = валовая − проёмы' : 'Netă = brută − goluri'}</button>
        </div>
      </>}
    </div>
    {!isManual && (
      <p className="finishing-calc-note">
        {`${facadeRound(zone.lengthM)} × ${facadeRound(zone.heightM)} = ${facadeRound(areas.gross)} м² − ${facadeRound(areas.openings)} = ${facadeRound(areas.net)} м²`}
      </p>
    )}
    {invalid && <p className="facade-error">{ru ? 'Площадь проёмов больше валовой площади. Чистая площадь не пойдёт в смету, пока это не исправлено.' : 'Golurile depășesc suprafața brută. Suprafața netă nu intră în deviz până la corectare.'}</p>}
    <div className="facade-mode-switch">
      <button type="button" className={!isDetailedOpenings ? 'active' : ''} onClick={() => onChange(isManual ? { ...zone, openingsMode: 'total' } : syncZoneGeometry({ ...zone, openingsMode: 'total' }))}>{ru ? 'Сумма проёмов' : 'Total goluri'}</button>
      <button type="button" className={isDetailedOpenings ? 'active' : ''} onClick={() => onChange(isManual ? { ...zone, openingsMode: 'detailed' } : syncZoneGeometry({ ...zone, openingsMode: 'detailed' }))}>{ru ? 'Окна и двери' : 'Ferestre și uși'}</button>
    </div>
    {isDetailedOpenings ? <div className="facade-openings">{(zone.openings ?? []).map((opening) => <div key={opening.id} className="facade-opening">
      <ToolkitSelect label={ru ? 'Тип' : 'Tip'} value={opening.kind} options={ru ? [['window','Окно'],['door','Дверь']] : [['window','Fereastră'],['door','Ușă']]} onChange={(kind) => updateOpening(opening.id, { kind: kind as FacadeOpening['kind'] })} />
      <NumberInput label={ru ? 'Ширина, м' : 'Lățime, m'} value={opening.widthM} max={100} step={0.01} onChange={(widthM) => updateOpening(opening.id, { widthM })} />
      <NumberInput label={ru ? 'Высота, м' : 'Înălțime, m'} value={opening.heightM} max={100} step={0.01} onChange={(heightM) => updateOpening(opening.id, { heightM })} />
      <NumberInput label={ru ? 'Шт.' : 'Buc.'} value={opening.quantity} max={10000} onChange={(quantity) => updateOpening(opening.id, { quantity: Math.round(quantity) })} />
      <button type="button" className="facade-icon-button" onClick={() => patchOpeningsList((zone.openings ?? []).filter((item) => item.id !== opening.id))} aria-label={ru ? 'Удалить проём' : 'Șterge golul'}><Trash2 size={14} /></button>
    </div>)}<button type="button" className="facade-add-inline" onClick={() => patchOpeningsList([...(zone.openings ?? []), { id: facadeId('opening'), kind: 'window', widthM: 0, heightM: 0, quantity: 1 }])}><Plus size={14} />{ru ? 'Проём' : 'Gol'}</button>
      {isManual && (zone.openings ?? []).length > 0 && (
        <p className="finishing-calc-note">{ru ? `Сумма проёмов по списку: ${facadeRound(areas.openings)} м² (для проверки; чистую вводите сами).` : `Total goluri din listă: ${facadeRound(areas.openings)} m² (pentru verificare; netă o introduceți dvs.).`}</p>
      )}
      {isDetailedOpenings && suggestSlopesLengthM(zone) > 0 && (
        <p className="finishing-calc-note">{ru ? `Ориентир для откосов (периметр проёмов): ~${suggestSlopesLengthM(zone)} м.` : `Orientare glafuri verticale (perimetrul golurilor): ~${suggestSlopesLengthM(zone)} m.`}</p>
      )}
    </div> : !isManual && (
      <div className="facade-span">
        <NumberInput label={ru ? 'Проёмы, м²' : 'Goluri, m²'} value={zone.openingsAreaM2} max={100000} step={0.01} onChange={(openingsAreaM2) => onChange(syncZoneGeometry({ ...zone, openingsAreaM2 }))} />
      </div>
    )}
  </article>;
}

function WorkComposition({ project, locale, moduleHelp, collapsed, onToggle, onProject, onZone }: { project: FacadeProject; locale: Locale; moduleHelp: Map<string, string>; collapsed: string[]; onToggle: (key: string) => void; onProject: (patch: Partial<FacadeProject>) => void; onZone: (id: string, zone: FacadeZone) => void }) {
  const ru = locale === 'ru';
  const labels = FACADE_LABELS[locale];
  const rows = project.zones.flatMap((zone) => zone.works.map((work) => ({ zone, work })));
  const helpForWork = (type: FacadeWorkType) => moduleHelp.get(facadeWorkMeasure(type).moduleKey);
  return <div className="facade-works">
    <div className="plumbing-setting-grid">
      {(['window_sills', 'drip_edge', 'slopes'] as const).map((type) => <label key={type}><span>{labels.works[type]} · {ru ? 'на весь объект' : 'pe tot obiectul'}, {displayUnit(facadeWorkMeasure(type).unit, locale)}</span><input type="number" min="0" step="0.01" value={project.linearScope?.[type] === 'project' ? (project.projectLinear?.[type] || '') : ''} placeholder="0" onChange={(event) => onProject({ linearScope: { ...project.linearScope, [type]: 'project' }, projectLinear: { ...project.projectLinear, [type]: bounded(event.target.value, 100000) }, zones: project.zones.map((zone) => ({ ...zone, works: zone.works.filter((work) => work.type !== type) })) })} /></label>)}
    </div>
    {GROUPS.map((group) => {
      const items = rows.filter((row) => group.types.includes(row.work.type));
      if (!items.length) return null;
      const open = !collapsed.includes(group.key);
      const groupHelp = group.types.map((type) => helpForWork(type)).filter(Boolean).join(' ');
      return <section key={group.key}><button type="button" className="facade-group" onClick={() => onToggle(group.key)} title={groupHelp || undefined}><b>{ru ? group.ru : group.ro}</b><small>{items.length}</small></button>
        {open && <div className="facade-table">{items.map(({ zone, work }) => {
          const calculated = geometryQuantity(zone, work.type);
          const stale = Boolean(work.manual && calculated > 0 && calculated !== work.quantity);
          return <div key={work.id} className="facade-line">
            <div className="facade-line-title"><strong>{labels.works[work.type]}</strong><small>{zone.name}</small></div>
            <label className="facade-qty"><input aria-label={ru ? 'Объём' : 'Cantitate'} type="number" min="0" step="0.01" value={work.quantity || ''} onChange={(event) => onZone(zone.id, { ...zone, works: zone.works.map((item) => item.id === work.id ? { ...item, quantity: bounded(event.target.value, 100000), manual: true } : item) })} /><b>{displayUnit(facadeWorkMeasure(work.type).unit, locale)}</b></label>
            <small className="facade-line-source">{work.manual ? (ru ? 'Вручную' : 'Manual') : (ru ? 'Из геометрии' : 'Din geometrie')}{stale ? (ru ? ' · устарело' : ' · învechit') : ''}{work.manual && calculated > 0 && <button type="button" onClick={() => onZone(zone.id, { ...zone, works: zone.works.map((item) => item.id === work.id ? { ...item, quantity: calculated, manual: false } : item) })}>{ru ? 'Вернуть' : 'Revino'}</button>}</small>
            <button type="button" className="facade-icon-button" onClick={() => onZone(zone.id, { ...zone, works: zone.works.filter((item) => item.id !== work.id) })} aria-label={ru ? 'Удалить' : 'Șterge'}><Trash2 size={14} /></button>
          </div>;
        })}</div>}
      </section>;
    })}
    <AddWork locale={locale} onAdd={(zoneId, type) => {
      const zone = project.zones.find((item) => item.id === zoneId);
      if (!zone) return;
      onZone(zone.id, { ...zone, works: [...zone.works, { ...createFacadeWork(type, geometryQuantity(zone, type)), generated: false, manual: facadeWorkMeasure(type).unit === 'm' }] });
    }} zones={project.zones} />
  </div>;
}

function AddWork({ locale, zones, onAdd }: { locale: Locale; zones: FacadeZone[]; onAdd: (zoneId: string, type: FacadeWorkType) => void }) {
  const ru = locale === 'ru';
  const labels = FACADE_LABELS[locale];
  const [zoneId, setZoneId] = useState(zones[0]?.id ?? '');
  const [type, setType] = useState<FacadeWorkType>('preparation');
  return <div className="facade-add-work"><ToolkitSelect label={ru ? 'Зона' : 'Zona'} value={zoneId} options={zones.map((zone) => [zone.id, zone.name] as const)} onChange={setZoneId} /><ToolkitSelect label={ru ? 'Работа' : 'Lucrare'} value={type} options={(Object.keys(labels.works) as FacadeWorkType[]).map((item) => [item, labels.works[item]] as const)} onChange={(value) => setType(value as FacadeWorkType)} /><button type="button" disabled={!zoneId} onClick={() => onAdd(zoneId, type)}><Plus size={14} />{ru ? 'Добавить' : 'Adaugă'}</button></div>;
}

function FastenerEditor({ project, locale, onChange }: { project: FacadeProject; locale: Locale; onChange: (patch: Partial<FacadeProject>) => void }) {
  const ru = locale === 'ru';
  const mode = project.fastenerMode ?? 'zone';
  return <div className="facade-fasteners"><h3>{ru ? 'Фасадные дюбели' : 'Dibluri de fațadă'}</h3><div className="facade-mode-switch">{(['zone', 'rate', 'project'] as FacadeFastenerMode[]).map((item) => <button type="button" key={item} className={mode === item ? 'active' : ''} onClick={() => onChange({ fastenerMode: item })}>{item === 'zone' ? (ru ? 'По зонам' : 'Pe zone') : item === 'rate' ? (ru ? 'Норма на м²' : 'Normă pe m²') : (ru ? 'Итог объекта' : 'Total obiect')}</button>)}</div>
    {mode === 'rate' && <NumberInput label={ru ? 'Шт. на м² чистой площади' : 'Buc. pe m² net'} value={project.fastenerRatePerM2 ?? 0} max={40} step={0.1} onChange={(fastenerRatePerM2) => onChange({ fastenerRatePerM2 })} />}
    {mode === 'project' && <NumberInput label={ru ? 'Всего на объект, шт.' : 'Total obiect, buc.'} value={project.projectDowelQty ?? 0} max={1000000} onChange={(projectDowelQty) => onChange({ projectDowelQty: Math.round(projectDowelQty) })} />}
    {mode === 'zone' && <div className="facade-dowels">{project.zones.map((zone) => <div key={zone.id}><strong>{zone.name}</strong><NumberInput label={ru ? 'Шт.' : 'Buc.'} value={zone.dowelQty} max={1000000} onChange={(dowelQty) => onChange({ zones: project.zones.map((item) => item.id === zone.id ? { ...item, dowelQty: Math.round(dowelQty) } : item) })} /></div>)}</div>}
  </div>;
}

function Review({ locale, project, projectTitle, gross, openings, net, issues, result, diagnostic, onJump, onCollapseFasteners, onCollapseLinear }: { locale: Locale; project: FacadeProject; projectTitle: string; gross: number; openings: number; net: number; issues: FacadeIssue[]; result?: EstimateResult | null; diagnostic: Record<string, unknown>; onJump: (step: Step) => void; onCollapseFasteners: () => void; onCollapseLinear: (type: 'window_sills' | 'drip_edge' | 'slopes') => void }) {
  const ru = locale === 'ru';
  const apiIssues: FacadeIssue[] = (result?.warnings ?? []).map((warning) => ({ level: warning.severity === 'warning' ? 'warning' as const : 'info' as const, text: warning.message, step: 5 as Step }));
  const all = [...issues, ...apiIssues];
  return <div className="facade-review">
    <section><h3>{ru ? 'Обзор' : 'Rezumat'}</h3><div className="facade-metrics"><span><b>{projectTitle || (ru ? 'Без названия' : 'Fără titlu')}</b><small>{ru ? 'проект' : 'proiect'}</small></span><span><b>{project.zones.length}</b><small>{ru ? 'зон' : 'zone'}</small></span><span><b>{gross}</b><small>{ru ? 'м² валовая' : 'm² brut'}</small></span><span><b>{openings}</b><small>{ru ? 'м² проёмы' : 'm² goluri'}</small></span><span><b>{net}</b><small>{ru ? 'м² чистая' : 'm² net'}</small></span></div>
      {result && <div className="facade-metrics facade-metrics-money"><span><b>{money(result.totals.laborTotal)}</b><small>{ru ? 'работы' : 'manoperă'}</small></span><span><b>{money(result.resourceTotals?.material ?? result.totals.materialTotal)}</b><small>{ru ? 'материалы' : 'materiale'}</small></span><span><b>{money((result.resourceTotals?.equipment ?? 0) + (result.resourceTotals?.subcontract ?? 0))}</b><small>{ru ? 'прочие' : 'altele'}</small></span><span><b>{money(result.totals.grandTotalWithVat)}</b><small>{ru ? 'итог' : 'total'}</small></span></div>}
      {(num(diagnostic.facadeSystemQuoteCost) > 0 || num(diagnostic.scaffoldingTransportCost) > 0 || num(diagnostic.facadeDisposalCost) > 0) && (
        <p className="finishing-calc-note">{ru ? 'Разовые суммы' : 'Sumă unică'}: {money(num(diagnostic.facadeSystemQuoteCost))} · {ru ? 'леса' : 'schelă'}: {money(num(diagnostic.scaffoldingTransportCost))} · {ru ? 'вывоз' : 'evacuare'}: {money(num(diagnostic.facadeDisposalCost))} MDL</p>
      )}
    </section>
    {result && <section><h3>{ru ? 'Позиции расчёта' : 'Pozițiile calculului'}</h3>{result.stages.map((stage) => <details key={stage.code} open><summary>{stage.name}</summary><div className="facade-table">{stage.lines.map((line) => <div key={line.ruleKey} className="facade-line"><strong>{line.description}</strong><span>{line.qty} {line.unit} × {money(line.unitPrice)}</span><b>{money(line.lineTotal)} MDL</b></div>)}</div></details>)}</section>}
    <section><h3>{ru ? 'Результат проверки' : 'Rezultatul verificării'}</h3><p className="review-privacy-note">{ru ? 'Показан только итог. Внутренние правила расчёта и технические детали скрыты.' : 'Este afișat doar rezultatul. Regulile interne de calcul și detaliile tehnice sunt ascunse.'}</p>{!all.length && <p className="finishing-calc-note">{ru ? 'Критических ошибок геометрии нет.' : 'Nu sunt erori critice de geometrie.'}</p>}{all.map((issue) => <div key={issue.text} className={`facade-issue ${issue.level}`}><b>{issue.level === 'critical' ? (ru ? 'Критично' : 'Critic') : issue.level === 'warning' ? (ru ? 'Внимание' : 'Atenție') : (ru ? 'Информация' : 'Informare')}</b><span>{issue.text}</span>{issue.step < 5 && <button type="button" onClick={() => onJump(issue.step)}>{ru ? 'Исправить' : 'Corectează'}</button>}{issue.collapse === 'fasteners' && <button type="button" onClick={onCollapseFasteners}>{ru ? 'Считать один раз' : 'Numără o singură dată'}</button>}{issue.collapse && issue.collapse !== 'fasteners' && <button type="button" onClick={() => onCollapseLinear(issue.collapse as 'window_sills' | 'drip_edge' | 'slopes')}>{ru ? 'Считать один раз' : 'Numără o singură dată'}</button>}</div>)}</section>
  </div>;
}

function DeleteNotice({ locale, zone, onCancel, onConfirm }: { locale: Locale; zone?: FacadeZone; onCancel: () => void; onConfirm: () => void }) {
  const ru = locale === 'ru';
  if (!zone) return null;
  return <div className="facade-confirm"><strong>{ru ? `Удалить «${zone.name}»?` : `Ștergeți „${zone.name}”?`}</strong><p>{ru ? `Исчезнут ${zone.works.length} позиций этой зоны. Общие отливы и дюбели объекта не удаляются.` : `Dispar ${zone.works.length} poziții ale zonei. Glafurile și diblurile de proiect nu se șterg.`}</p><span><button type="button" onClick={onConfirm}>{ru ? 'Удалить' : 'Șterge'}</button><button type="button" onClick={onCancel}>{ru ? 'Отмена' : 'Anulează'}</button></span></div>;
}

function systemTitle(key: FacadeSystemKey, ru: boolean): string {
  const titles = { etics: ru ? 'Полный ETICS' : 'ETICS complet', paint: ru ? 'Подготовка и покраска' : 'Pregătire și vopsire', reinforce: ru ? 'Армирование и декор' : 'Armare și decorativă', repair: ru ? 'Локальный ремонт' : 'Reparație locală', scaffolding: ru ? 'Только леса' : 'Doar schelă' };
  return titles[key];
}
function move<T>(items: T[], from: number, to: number): T[] { const next = [...items]; const [item] = next.splice(from, 1); next.splice(to, 0, item); return next; }
function ToolkitSelect({ label, value, options, onChange }: { label: string; value: string; options: ReadonlyArray<readonly [string, string]>; onChange: (value: string) => void }) { return <SelectField className="plumbing-toolkit-select" label={label} value={value} options={options.map(([key, text]) => ({ value: key, label: text }))} onChange={onChange} />; }
function NumberInput({ label, value, max, step = 1, onChange }: { label: string; value: number; max: number; step?: number; onChange: (value: number) => void }) { return <label><span>{label}</span><input type="number" min="0" max={max} step={step} value={value || ''} placeholder="0" onChange={(event) => onChange(bounded(event.target.value, max))} /></label>; }
function ReadOnlyMeasure({ label, value }: { label: string; value: number }) {
  return (
    <label className="facade-readonly-measure">
      <span>{label}</span>
      <output>{facadeRound(value) || '0'}</output>
    </label>
  );
}
function bounded(raw: string, max: number): number { const value = Number(raw); return Number.isFinite(value) ? facadeRound(Math.max(0, Math.min(max, value))) : 0; }
function num(value: unknown): number { return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0; }
function money(value: number): string { return new Intl.NumberFormat('ro-MD', { maximumFractionDigits: 2 }).format(value); }
