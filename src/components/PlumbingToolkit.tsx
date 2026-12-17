import { Building2, Copy, Droplets, FileOutput, ListChecks, Plus, Route, Ruler, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { sectionReachBlock, type CompositionSection } from '../composition';
import {
  FIXTURE_CONNECTIONS, PLUMBING_LABELS, collectPlumbingIssues, createFixture, createRoute, getPlumbingProject,
  plumbingDemolitionLengthM, plumbingFixtureCount, plumbingId, plumbingModules, plumbingRouteLengthM,
  plumbingSectionAdvanceBlock, type PlumbingFixtureType, type PlumbingPipeMaterial, type PlumbingProject,
  type PlumbingRoute, type PlumbingRouteSystem, type PlumbingZone, type PlumbingZoneType,
} from '../plumbing';
import type { CustomEstimateItem, EstimateResult, Locale } from '../types';
import { CustomEstimateItems } from './CustomEstimateItems';
import { FixtureIcon } from './plumbing/FixtureIcon';
import { PlumbingRoom3D } from './plumbing/PlumbingRoom3D';
import { SelectField } from './SelectField';
import { ToolkitCheckOption, ToolkitExtrasBlock, ToolkitSheet, ToolkitTotal, ToolkitTotalsBar } from './toolkit/ToolkitLayout';
import { ToolkitTabs } from './toolkit/ToolkitTabs';

type Props = {
  locale: Locale;
  diagnostic: Record<string, unknown>;
  onApplyDiagnostic: (diagnostic: Record<string, unknown>) => void;
  section: CompositionSection;
  onSectionChange: (section: CompositionSection) => void;
  customItems: CustomEstimateItem[];
  onCustomItems: (items: CustomEstimateItem[]) => void;
  result?: EstimateResult | null;
};

const STEP_COPY: Array<{ id: CompositionSection; icon: typeof Building2; ru: string; ro: string }> = [
  { id: 1, icon: Building2, ru: 'Объект', ro: 'Obiect' },
  { id: 2, icon: Ruler, ru: 'Помещения', ro: 'Încăperi' },
  { id: 3, icon: Route, ru: 'Трассы', ro: 'Trasee' },
  { id: 4, icon: ListChecks, ru: 'Сдача', ro: 'Predare' },
  { id: 5, icon: FileOutput, ru: 'Проверка', ro: 'Verificare' },
];

export function PlumbingToolkit({ locale, diagnostic, onApplyDiagnostic, section, onSectionChange, customItems, onCustomItems, result }: Props) {
  const project = getPlumbingProject(diagnostic.plumbingProject, locale);
  const labels = PLUMBING_LABELS[locale];
  const ru = locale === 'ru';
  const step = section;
  const [selectedId, setSelectedId] = useState(project.zones[0]?.id ?? '');
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [sectionBlockMessage, setSectionBlockMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!diagnostic.plumbingProject) {
      onApplyDiagnostic({ ...diagnostic, plumbingProject: project, enabledWorkModules: plumbingModules(project) });
    }
  }, [diagnostic, onApplyDiagnostic, project]);
  useEffect(() => {
    if (!project.zones.some((zone) => zone.id === selectedId)) setSelectedId(project.zones[0]?.id ?? '');
  }, [project.zones, selectedId]);

  const commit = (next: PlumbingProject) => onApplyDiagnostic({
    ...diagnostic,
    plumbingProject: next,
    enabledWorkModules: plumbingModules(next),
  });
  const patch = (value: Partial<PlumbingProject>) => commit({ ...project, ...value });
  const updateZone = (id: string, zone: PlumbingZone) => commit({ ...project, zones: project.zones.map((item) => item.id === id ? zone : item) });
  const selected = project.zones.find((zone) => zone.id === selectedId) ?? project.zones[0];
  const issues = collectPlumbingIssues(project, ru);

  const goToSection = (target: CompositionSection) => {
    if (target === step) return;
    const block = sectionReachBlock(step, target, (current) => plumbingSectionAdvanceBlock(project, current, ru));
    if (block) {
      setSectionBlockMessage(block);
      return;
    }
    setSectionBlockMessage(null);
    onSectionChange(target);
  };

  const addZone = (type: PlumbingZoneType) => {
    const number = project.zones.filter((zone) => zone.type === type).length + 1;
    const base = labels.zones[type];
    const zone: PlumbingZone = { id: plumbingId('zone'), name: number > 1 ? `${base} ${number}` : base, type, fixtures: [], routes: [] };
    commit({ ...project, zones: [...project.zones, zone] });
    setSelectedId(zone.id);
  };

  const duplicateZone = (zone: PlumbingZone) => {
    const id = plumbingId('zone');
    commit({
      ...project,
      zones: [...project.zones, {
        ...zone,
        id,
        name: `${zone.name} · ${ru ? 'копия' : 'copie'}`,
        fixtures: zone.fixtures.map((item) => ({ ...item, id: plumbingId('fixture') })),
        routes: zone.routes.map((item) => ({ ...item, id: plumbingId('route') })),
      }],
    });
    setSelectedId(id);
  };

  return (
    <ToolkitSheet className="plumbing-sheet">
      <ToolkitTabs
        locale={locale}
        tabs={STEP_COPY}
        step={step}
        issues={issues}
        blockMessage={sectionBlockMessage}
        reachBlock={(target) => sectionReachBlock(step, target, (current) => plumbingSectionAdvanceBlock(project, current, ru))}
        onSelect={goToSection}
        onBlocked={setSectionBlockMessage}
      />

      {step >= 2 && step <= 4 && (
        <ToolkitTotalsBar>
          <ToolkitTotal value={project.zones.length} label={ru ? 'помещений' : 'încăperi'} />
          <ToolkitTotal value={plumbingFixtureCount(project)} label={ru ? 'приборов' : 'obiecte'} />
          <ToolkitTotal value={round1(plumbingRouteLengthM(project))} label={ru ? 'м трасс' : 'm trasee'} accent />
        </ToolkitTotalsBar>
      )}

      <article className="facade-card">
        {step === 1 && (
          <div className="facade-fields">
            <ToolkitSelect label={ru ? 'Тип объекта' : 'Tip obiect'} value={project.objectType} options={ru ? [['apartment', 'Квартира'], ['house', 'Частный дом'], ['commercial', 'Коммерческое помещение']] : [['apartment', 'Apartament'], ['house', 'Casă privată'], ['commercial', 'Spațiu comercial']]} onChange={(objectType) => patch({ objectType: objectType as PlumbingProject['objectType'] })} />
            <ToolkitSelect label={ru ? 'Тип работ' : 'Tip lucrări'} value={project.workType} options={ru ? [['new', 'Новое строительство'], ['replacement', 'Полная/частичная замена'], ['repair', 'Ремонт или установка']] : [['new', 'Construcție nouă'], ['replacement', 'Înlocuire totală/parțială'], ['repair', 'Reparație sau montaj']]} onChange={(workType) => patch({ workType: workType as PlumbingProject['workType'] })} />
            <label><span>{ru ? 'Населённый пункт' : 'Localitate'}</span><input maxLength={80} value={project.locality} onChange={(event) => patch({ locality: event.target.value })} /></label>
            <NumberInput label={ru ? 'Выезд за город, км' : 'Deplasare în afara orașului, km'} value={project.outsideCityKm} max={1000} onChange={(outsideCityKm) => patch({ outsideCityKm })} />
            <ToolkitSelect label={ru ? 'Источник воды' : 'Sursa apei'} value={project.waterSource} options={ru ? [['central', 'Центральная сеть'], ['well', 'Скважина/колодец']] : [['central', 'Rețea centrală'], ['well', 'Fântână/sondă']]} onChange={(waterSource) => patch({ waterSource: waterSource as PlumbingProject['waterSource'] })} />
            <ToolkitSelect label={ru ? 'Канализация' : 'Canalizare'} value={project.sewerType} options={ru ? [['central', 'Центральная сеть'], ['septic', 'Септик']] : [['central', 'Rețea centrală'], ['septic', 'Fosă septică']]} onChange={(sewerType) => patch({ sewerType: sewerType as PlumbingProject['sewerType'] })} />
            <ToolkitSelect label={ru ? 'Горячая вода' : 'Apă caldă'} value={project.hotWaterSource} options={ru ? [['central', 'Центральная'], ['boiler', 'Электрический бойлер'], ['gas_boiler', 'Газовый котёл']] : [['central', 'Centralizată'], ['boiler', 'Boiler electric'], ['gas_boiler', 'Cazan pe gaz']]} onChange={(hotWaterSource) => patch({ hotWaterSource: hotWaterSource as PlumbingProject['hotWaterSource'] })} />
          </div>
        )}

        {(step === 2 || step === 3) && (
          <div className="facade-master">
            <aside className="facade-zone-list">
              {project.zones.map((zone, index) => (
                <div key={zone.id} className={`facade-zone-row ${zone.id === selected?.id ? 'active' : ''}`}>
                  <button type="button" onClick={() => setSelectedId(zone.id)}>
                    <b>{zone.name}</b>
                    <small>
                      {step === 2
                        ? `${zone.fixtures.reduce((sum, item) => sum + item.count, 0)} ${ru ? 'приборов' : 'obiecte'}`
                        : `${round1(zone.routes.reduce((sum, item) => sum + item.lengthM, 0))} ${ru ? 'м' : 'm'}`}
                      {' · '}{labels.zones[zone.type]}
                    </small>
                  </button>
                  <span>
                    <button type="button" disabled={index === 0} onClick={() => patch({ zones: move(project.zones, index, index - 1) })} aria-label={ru ? 'Выше' : 'Mai sus'}>↑</button>
                    <button type="button" disabled={index === project.zones.length - 1} onClick={() => patch({ zones: move(project.zones, index, index + 1) })} aria-label={ru ? 'Ниже' : 'Mai jos'}>↓</button>
                    <button type="button" onClick={() => duplicateZone(zone)} aria-label={ru ? 'Дублировать' : 'Duplică'}><Copy size={14} /></button>
                    <button type="button" onClick={() => setPendingDelete(zone.id)} aria-label={ru ? 'Удалить' : 'Șterge'}><Trash2 size={14} /></button>
                  </span>
                </div>
              ))}
              <div className="plumbing-add-zone">
                {(Object.keys(labels.zones) as PlumbingZoneType[]).map((type) => (
                  <button type="button" key={type} onClick={() => addZone(type)}><Plus size={14} />{labels.zones[type]}</button>
                ))}
              </div>
            </aside>
            <div className="facade-zone-editor">
              {selected ? (
                step === 2
                  ? <ZoneFixtures zone={selected} locale={locale} onChange={(zone) => updateZone(selected.id, zone)} />
                  : <ZoneRoutes zone={selected} locale={locale} onChange={(zone) => updateZone(selected.id, zone)} />
              ) : (
                <div className="plumbing-empty"><Droplets size={30} /><strong>{ru ? 'Добавьте первое помещение' : 'Adăugați prima încăpere'}</strong></div>
              )}
              {pendingDelete && (
                <div className="facade-confirm">
                  <strong>{ru ? `Удалить «${project.zones.find((zone) => zone.id === pendingDelete)?.name ?? ''}»?` : `Ștergeți „${project.zones.find((zone) => zone.id === pendingDelete)?.name ?? ''}”?`}</strong>
                  <span>
                    <button type="button" onClick={() => {
                      commit({ ...project, zones: project.zones.filter((item) => item.id !== pendingDelete) });
                      setPendingDelete(null);
                    }}>{ru ? 'Удалить' : 'Șterge'}</button>
                    <button type="button" onClick={() => setPendingDelete(null)}>{ru ? 'Отмена' : 'Anulează'}</button>
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 4 && (
          <>
            <ToolkitExtrasBlock title={ru ? 'Проверки' : 'Verificări'}>
              <ToolkitCheckOption checked={project.includeTesting} onChange={() => patch({ includeTesting: !project.includeTesting })} label={ru ? 'Испытания и проверка герметичности' : 'Probe și verificarea etanșeității'} />
              <ToolkitCheckOption checked={project.includeFlushing} onChange={() => patch({ includeFlushing: !project.includeFlushing })} label={ru ? 'Промывка системы' : 'Spălarea instalației'} />
            </ToolkitExtrasBlock>
            <CustomEstimateItems locale={locale} mode="structure" toolkitSection="works" items={customItems} onChange={onCustomItems} />
          </>
        )}

        {step === 5 && (
          <PlumbingReview locale={locale} project={project} result={result} onJump={goToSection} />
        )}
      </article>
    </ToolkitSheet>
  );
}

function ZoneFixtures({ zone, locale, onChange }: { zone: PlumbingZone; locale: Locale; onChange: (zone: PlumbingZone) => void }) {
  const ru = locale === 'ru';
  const labels = PLUMBING_LABELS[locale];
  const [fixtureType, setFixtureType] = useState<PlumbingFixtureType>('basin');
  const update = (id: string, value: Partial<PlumbingZone['fixtures'][number]>) => onChange({ ...zone, fixtures: zone.fixtures.map((item) => item.id === id ? { ...item, ...value } : item) });
  return (
    <article className="plumbing-zone-card facade-zone">
      <header>
        <input aria-label={ru ? 'Название помещения' : 'Denumirea încăperii'} value={zone.name} maxLength={80} onChange={(event) => onChange({ ...zone, name: event.target.value })} />
        <span>{labels.zones[zone.type]}</span>
      </header>
      <div className="plumbing-zone-block">
        <PlumbingRoom3D zone={zone} locale={locale} />
        <ToolkitSelect label={ru ? 'Тип помещения' : 'Tip încăpere'} value={zone.type} options={(Object.keys(labels.zones) as PlumbingZoneType[]).map((type) => [type, labels.zones[type]] as const)} onChange={(type) => onChange({ ...zone, type: type as PlumbingZoneType })} />
        <div className="facade-add-work plumbing-add-fixture">
          <SelectField className="plumbing-toolkit-select" label={ru ? 'Что добавить' : 'Ce adăugăm'} value={fixtureType} options={(Object.keys(labels.fixtures) as PlumbingFixtureType[]).map((type) => ({ value: type, label: labels.fixtures[type], icon: <FixtureIcon type={type} size={34} /> }))} onChange={(value) => setFixtureType(value as PlumbingFixtureType)} />
          <button type="button" onClick={() => onChange({ ...zone, fixtures: [...zone.fixtures, createFixture(fixtureType)] })}><Plus size={14} />{ru ? 'Добавить' : 'Adaugă'}</button>
        </div>
        <div className="facade-table plumbing-fixtures">
          {zone.fixtures.map((fixture) => {
            const connections = FIXTURE_CONNECTIONS[fixture.type];
            return (
              <div className="facade-line plumbing-fixture" key={fixture.id}>
                <div className="facade-line-title plumbing-fixture-title">
                  <span className="plumbing-fixture-icon" aria-hidden="true"><FixtureIcon type={fixture.type} size={40} /></span>
                  <strong>{labels.fixtures[fixture.type]}</strong>
                  <small>{fixture.includeConnections ? `${ru ? 'Предлагается' : 'Propus'}: ${connections.water} × ${ru ? 'вода' : 'apă'}, ${connections.drain} × ${ru ? 'слив' : 'scurgere'}` : (ru ? 'Без подготовки точек' : 'Fără pregătirea punctelor')}</small>
                </div>
                <label className="finishing-line-field">
                  <span className="finishing-line-label">{ru ? 'Количество' : 'Cantitate'}</span>
                  <span className="plumbing-count">
                    <button type="button" onClick={() => update(fixture.id, { count: Math.max(1, fixture.count - 1) })}>−</button>
                    <input aria-label={ru ? 'Количество' : 'Cantitate'} type="number" min="1" max="100" value={fixture.count} onChange={(event) => update(fixture.id, { count: Math.max(1, Math.round(bounded(event.target.value, 100))) })} />
                    <button type="button" onClick={() => update(fixture.id, { count: Math.min(100, fixture.count + 1) })}>+</button>
                  </span>
                </label>
                <div className="plumbing-fixture-options">
                  <label className="electrical-point-check">
                    <input type="checkbox" checked={fixture.includeInstallation} onChange={(event) => update(fixture.id, { includeInstallation: event.target.checked })} />
                    <span>{ru ? 'Монтаж' : 'Montaj'}</span>
                  </label>
                  <label className="electrical-point-check">
                    <input type="checkbox" checked={fixture.includeConnections} onChange={(event) => update(fixture.id, { includeConnections: event.target.checked })} />
                    <span>{ru ? 'Точки' : 'Puncte'}</span>
                  </label>
                  {(connections.mixer || fixture.includeMixer) && (
                    <label className="electrical-point-check">
                      <input type="checkbox" checked={fixture.includeMixer} onChange={(event) => update(fixture.id, { includeMixer: event.target.checked })} />
                      <span>{ru ? 'Смеситель' : 'Baterie'}</span>
                    </label>
                  )}
                </div>
                <button type="button" className="facade-icon-button" aria-label={ru ? 'Удалить' : 'Șterge'} onClick={() => onChange({ ...zone, fixtures: zone.fixtures.filter((item) => item.id !== fixture.id) })}><Trash2 size={14} /></button>
              </div>
            );
          })}
          {!zone.fixtures.length && <p className="plumbing-inline-empty">{ru ? 'Приборов пока нет.' : 'Nu sunt obiecte adăugate.'}</p>}
        </div>
      </div>
    </article>
  );
}

function ZoneRoutes({ zone, locale, onChange }: { zone: PlumbingZone; locale: Locale; onChange: (zone: PlumbingZone) => void }) {
  const ru = locale === 'ru';
  const labels = PLUMBING_LABELS[locale];
  const update = (id: string, value: Partial<PlumbingRoute>) => onChange({ ...zone, routes: zone.routes.map((item) => item.id === id ? { ...item, ...value } : item) });
  const add = (system: PlumbingRouteSystem) => onChange({ ...zone, routes: [...zone.routes, createRoute(system)] });
  return (
    <section className="plumbing-routes">
      <div className="electrical-section-title">
        <div><h3>{zone.name}</h3></div>
      </div>
      <div className="plumbing-add-zone plumbing-route-actions">
        {(Object.keys(labels.systems) as PlumbingRouteSystem[]).map((system) => (
          <button type="button" key={system} onClick={() => add(system)}><Plus size={14} />{labels.systems[system]}</button>
        ))}
      </div>
      <div className="electrical-lines">
        {zone.routes.map((route) => (
          <RouteCard key={route.id} route={route} locale={locale} onChange={(value) => update(route.id, value)} onCopy={() => onChange({ ...zone, routes: [...zone.routes, { ...route, id: plumbingId('route') }] })} onDelete={() => onChange({ ...zone, routes: zone.routes.filter((item) => item.id !== route.id) })} />
        ))}
        {!zone.routes.length && <div className="plumbing-empty"><Route size={28} /><strong>{ru ? 'Трасс пока нет.' : 'Nu sunt trasee.'}</strong></div>}
      </div>
    </section>
  );
}

function RouteCard({ route, locale, onChange, onCopy, onDelete }: { route: PlumbingRoute; locale: Locale; onChange: (value: Partial<PlumbingRoute>) => void; onCopy: () => void; onDelete: () => void }) {
  const ru = locale === 'ru';
  const labels = PLUMBING_LABELS[locale];
  const drain = route.system === 'drain';
  const materials: PlumbingPipeMaterial[] = drain ? ['pvc', 'pp', 'other'] : ['ppr', 'pex', 'multilayer', 'copper', 'other'];
  return (
    <article className="electrical-line plumbing-route">
      <header>
        <strong>{labels.systems[route.system]}</strong>
        <button type="button" aria-label={ru ? 'Дублировать' : 'Duplică'} onClick={onCopy}><Copy size={14} /></button>
        <button type="button" aria-label={ru ? 'Удалить' : 'Șterge'} onClick={onDelete}><Trash2 size={14} /></button>
      </header>
      <div className="facade-fields">
        <ToolkitSelect label={ru ? 'Система' : 'Sistem'} value={route.system} options={(Object.keys(labels.systems) as PlumbingRouteSystem[]).map((key) => [key, labels.systems[key]] as const)} onChange={(system) => {
          const nextDrain = system === 'drain';
          onChange({ system: system as PlumbingRouteSystem, material: nextDrain ? 'pvc' : 'ppr', diameterMm: nextDrain ? 50 : 20 });
        }} />
        <NumberInput label={ru ? 'Длина, м' : 'Lungime, m'} value={route.lengthM} max={5000} step={0.1} onChange={(lengthM) => onChange({ lengthM })} />
        <ToolkitSelect label={ru ? 'Монтаж' : 'Montaj'} value={route.installation} options={ru ? [['exposed', 'Открытый'], ['concealed', 'Скрытый']] : [['exposed', 'Aparent'], ['concealed', 'Îngropat']]} onChange={(installation) => onChange({ installation: installation as PlumbingRoute['installation'], wallMaterial: installation === 'concealed' ? (route.wallMaterial === 'none' ? 'brick' : route.wallMaterial) : 'none' })} />
        <ToolkitSelect label={ru ? 'Материал' : 'Material'} value={route.material} options={materials.map((item) => [item, materialLabel(item, ru)] as const)} onChange={(material) => onChange({ material: material as PlumbingRoute['material'] })} />
        <NumberInput label={ru ? 'Диаметр, мм' : 'Diametru, mm'} value={route.diameterMm} max={500} integer onChange={(diameterMm) => onChange({ diameterMm })} />
        {!drain && (
          <label className="plumbing-fittings">
            <span>{ru ? 'Фитинги, шт.' : 'Fitinguri, buc.'}</span>
            <span className="plumbing-fittings-row">
              <input type="number" min="0" max="10000" step="1" value={route.fittingsCount || ''} placeholder="0" onChange={(event) => onChange({ fittingsCount: Math.round(bounded(event.target.value, 10000)) })} />
              <button type="button" onClick={() => onChange({ fittingsCount: Math.ceil(route.lengthM * 0.8) })}>{ru ? 'Подсказать' : 'Sugerează'}</button>
            </span>
          </label>
        )}
        <NumberInput label={ru ? 'Демонтаж, м' : 'Demontare, m'} value={route.demolitionLengthM} max={5000} step={0.1} onChange={(demolitionLengthM) => onChange({ demolitionLengthM })} />
        {route.installation === 'concealed' && (
          <ToolkitSelect label={ru ? 'Стена' : 'Perete'} value={route.wallMaterial === 'none' ? 'brick' : route.wallMaterial} options={ru ? [['brick', 'Кирпич'], ['concrete', 'Бетон'], ['bca', 'Газоблок'], ['drywall', 'Гипсокартон']] : [['brick', 'Cărămidă'], ['concrete', 'Beton'], ['bca', 'BCA'], ['drywall', 'Gips-carton']]} onChange={(wallMaterial) => onChange({ wallMaterial: wallMaterial as PlumbingRoute['wallMaterial'] })} />
        )}
      </div>
    </article>
  );
}

function PlumbingReview({ locale, project, result, onJump }: { locale: Locale; project: PlumbingProject; result?: EstimateResult | null; onJump: (section: CompositionSection) => void }) {
  const ru = locale === 'ru';
  const labels = PLUMBING_LABELS[locale];
  const localIssues = collectPlumbingIssues(project, ru);
  const apiIssues = (result?.warnings ?? []).map((warning) => ({
    level: warning.severity === 'warning' ? 'warning' as const : 'info' as const,
    text: warning.message,
    step: 5 as CompositionSection,
  }));
  const issues = [...localIssues, ...apiIssues];
  const objectLabel = ru
    ? ({ apartment: 'Квартира', house: 'Частный дом', commercial: 'Коммерческое помещение' } as const)[project.objectType]
    : ({ apartment: 'Apartament', house: 'Casă privată', commercial: 'Spațiu comercial' } as const)[project.objectType];
  return (
    <div className="facade-review">
      <section>
        <h3>{ru ? 'Обзор' : 'Rezumat'}</h3>
        <div className="facade-metrics">
          <span><b>{objectLabel}</b><small>{project.locality}{project.outsideCityKm > 0 ? ` · ${project.outsideCityKm} km` : ''}</small></span>
          <span><b>{project.zones.length}</b><small>{ru ? 'помещений' : 'încăperi'}</small></span>
          <span><b>{plumbingFixtureCount(project)}</b><small>{ru ? 'приборов' : 'obiecte'}</small></span>
          <span><b>{round1(plumbingRouteLengthM(project))}</b><small>{ru ? 'м трасс' : 'm trasee'}</small></span>
          <span><b>{round1(plumbingDemolitionLengthM(project))}</b><small>{ru ? 'м демонтажа' : 'm demontare'}</small></span>
        </div>
        <p className="finishing-calc-note">{ru ? 'Испытания' : 'Probe'}: {project.includeTesting ? (ru ? 'да' : 'da') : (ru ? 'нет' : 'nu')} · {ru ? 'Промывка' : 'Spălare'}: {project.includeFlushing ? (ru ? 'да' : 'da') : (ru ? 'нет' : 'nu')}</p>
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
        <h3>{ru ? 'Помещения' : 'Încăperi'}</h3>
        <div className="facade-table">
          {project.zones.map((zone) => (
            <div key={zone.id} className="facade-line">
              <div className="facade-line-title">
                <strong>{zone.name}</strong>
                <small>{labels.zones[zone.type]} · {zone.fixtures.reduce((sum, item) => sum + item.count, 0)} {ru ? 'приборов' : 'obiecte'}</small>
              </div>
              <span className="facade-line-source">
                {zone.fixtures.length
                  ? zone.fixtures.map((item) => `${labels.fixtures[item.type]} × ${item.count}`).join(', ')
                  : (ru ? 'без приборов' : 'fără obiecte')}
                {zone.routes.length ? ` · ${zone.routes.map((item) => `${labels.systems[item.system]} ${round1(item.lengthM)} м`).join(', ')}` : ''}
              </span>
            </div>
          ))}
          {!project.zones.length && <p className="plumbing-inline-empty">{ru ? 'Помещений нет.' : 'Nu sunt încăperi.'}</p>}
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

function materialLabel(material: PlumbingPipeMaterial, ru: boolean): string {
  if (material === 'multilayer') return ru ? 'Многослойная' : 'Multistrat';
  if (material === 'copper') return ru ? 'Медь' : 'Cupru';
  if (material === 'other') return ru ? 'Другое' : 'Altul';
  return material.toUpperCase();
}

function ToolkitSelect({ label, value, options, onChange }: { label: string; value: string; options: Array<readonly [string, string]>; onChange: (value: string) => void }) {
  return <SelectField className="plumbing-toolkit-select" label={label} value={value} options={options.map(([key, text]) => ({ value: key, label: text }))} onChange={onChange} />;
}

function NumberInput({ label, value, max, step = 1, integer, onChange }: { label: string; value: number; max: number; step?: number; integer?: boolean; onChange: (value: number) => void }) {
  return <label><span>{label}</span><input type="number" min="0" max={max} step={step} value={value || ''} placeholder="0" onChange={(event) => { const next = bounded(event.target.value, max); onChange(integer ? Math.round(next) : next); }} /></label>;
}

function bounded(raw: string, max: number): number {
  const value = Number(raw);
  return Number.isFinite(value) ? Math.max(0, Math.min(max, value)) : 0;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function money(value: number): string {
  return new Intl.NumberFormat('ro-MD', { maximumFractionDigits: 2 }).format(value);
}

function move<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  if (item === undefined) return items;
  next.splice(to, 0, item);
  return next;
}
