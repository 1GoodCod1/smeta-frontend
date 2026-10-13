import { Copy, Droplets, Plus, RotateCcw, Route, Trash2, Wrench } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { Locale } from '../types';
import { SelectField } from './SelectField';
import {
  FIXTURE_CONNECTIONS, PLUMBING_LABELS, createFixture, createRoute, getPlumbingProject,
  plumbingId, plumbingModules, type PlumbingFixtureType, type PlumbingProject,
  type PlumbingRoute, type PlumbingRouteSystem, type PlumbingZone, type PlumbingZoneType,
} from '../plumbing';

type Props = {
  locale: Locale;
  diagnostic: Record<string, unknown>;
  onApplyDiagnostic: (diagnostic: Record<string, unknown>) => void;
};

type UndoState = { project: PlumbingProject; message: string } | null;

export function PlumbingToolkit({ locale, diagnostic, onApplyDiagnostic }: Props) {
  const project = useMemo(() => getPlumbingProject(diagnostic.plumbingProject, locale), [diagnostic.plumbingProject, locale]);
  const labels = PLUMBING_LABELS[locale];
  const ru = locale === 'ru';
  const [undo, setUndo] = useState<UndoState>(null);

  useEffect(() => {
    if (!diagnostic.plumbingProject) {
      onApplyDiagnostic({ ...diagnostic, plumbingProject: project, enabledWorkModules: plumbingModules(project) });
    }
  }, [diagnostic, onApplyDiagnostic, project]);

  useEffect(() => {
    if (!undo) return;
    const timer = window.setTimeout(() => setUndo(null), 10_000);
    return () => window.clearTimeout(timer);
  }, [undo]);

  const commit = (next: PlumbingProject) => onApplyDiagnostic({
    ...diagnostic,
    plumbingProject: next,
    enabledWorkModules: plumbingModules(next),
  });
  const patch = (value: Partial<PlumbingProject>) => commit({ ...project, ...value });
  const withUndo = (next: PlumbingProject, message: string) => {
    setUndo({ project, message });
    commit(next);
  };
  const updateZone = (id: string, nextZone: PlumbingZone) => commit({ ...project, zones: project.zones.map((zone) => zone.id === id ? nextZone : zone) });
  const addZone = (type: PlumbingZoneType) => {
    const number = project.zones.filter((zone) => zone.type === type).length + 1;
    const base = labels.zones[type];
    commit({ ...project, zones: [...project.zones, { id: plumbingId('zone'), name: number > 1 ? `${base} ${number}` : base, type, fixtures: [], routes: [] }] });
  };
  const removeZone = (id: string) => {
    const zone = project.zones.find((item) => item.id === id);
    withUndo({ ...project, zones: project.zones.filter((item) => item.id !== id) }, ru ? `Удалено: ${zone?.name ?? ''}` : `Șters: ${zone?.name ?? ''}`);
  };
  const duplicateZone = (zone: PlumbingZone) => {
    const copy: PlumbingZone = {
      ...zone, id: plumbingId('zone'), name: `${zone.name} · ${ru ? 'копия' : 'copie'}`,
      fixtures: zone.fixtures.map((item) => ({ ...item, id: plumbingId('fixture') })),
      routes: zone.routes.map((item) => ({ ...item, id: plumbingId('route') })),
    };
    commit({ ...project, zones: [...project.zones, copy] });
  };

  const fixtureCount = project.zones.reduce((sum, zone) => sum + zone.fixtures.reduce((inner, item) => inner + item.count, 0), 0);
  const routeLength = project.zones.reduce((sum, zone) => sum + zone.routes.reduce((inner, item) => inner + item.lengthM, 0), 0);

  return <section className="plumbing-toolkit">
    <div className="plumbing-intro">
      <div><span className="plumbing-intro-icon"><Droplets size={23} /></span><span><small>{ru ? 'Новый конструктор' : 'Constructor nou'}</small><h2>{ru ? 'Сантехника по помещениям' : 'Instalații pe încăperi'}</h2><p>{ru ? 'Добавьте приборы и реальные трассы. Никакие метры и фитинги не появятся скрыто.' : 'Adăugați obiectele și traseele reale. Niciun metru sau fiting nu este adăugat ascuns.'}</p></span></div>
      <div className="plumbing-mode" role="group" aria-label={ru ? 'Режим расчёта' : 'Mod de calcul'}>
        <button type="button" className={project.mode === 'simple' ? 'active' : ''} onClick={() => patch({ mode: 'simple' })}>{ru ? 'Lite · Простой' : 'Lite · Simplu'}</button>
        <button type="button" className={project.mode === 'professional' ? 'active' : ''} onClick={() => patch({ mode: 'professional' })}>{ru ? 'Pro · Профессиональный' : 'Pro · Profesional'}</button>
      </div>
    </div>

    <div className="plumbing-stats">
      <span><b>{project.zones.length}</b>{ru ? 'помещений' : 'încăperi'}</span>
      <span><b>{fixtureCount}</b>{ru ? 'приборов' : 'obiecte'}</span>
      <span><b>{Math.round(routeLength * 10) / 10}</b>{ru ? 'м трасс' : 'm trasee'}</span>
    </div>

    {project.mode === 'simple' && <p className="plumbing-lite-note">{ru
      ? 'Lite использует понятные стартовые значения: PPR Ø20 для воды и PVC Ø50 для слива. Переключитесь в Pro, чтобы изменить материал, диаметр, демонтаж и точное число фитингов.'
      : 'Lite folosește valori inițiale clare: PPR Ø20 pentru apă și PVC Ø50 pentru scurgere. Treceți în Pro pentru material, diametru, demontare și numărul exact de fitinguri.'}</p>}

    <section className="plumbing-project-settings">
      <h3>{ru ? 'Объект и условия' : 'Obiect și condiții'}</h3>
      <div className="plumbing-setting-grid">
        <ToolkitSelect label={ru ? 'Тип объекта' : 'Tip obiect'} value={project.objectType} options={ru ? [['apartment','Квартира'],['house','Частный дом'],['commercial','Коммерческое помещение']] : [['apartment','Apartament'],['house','Casă privată'],['commercial','Spațiu comercial']]} onChange={(objectType) => patch({ objectType: objectType as PlumbingProject['objectType'] })} />
        <ToolkitSelect label={ru ? 'Тип работ' : 'Tip lucrări'} value={project.workType} options={ru ? [['new','Новое строительство'],['replacement','Полная/частичная замена'],['repair','Ремонт или установка']] : [['new','Construcție nouă'],['replacement','Înlocuire totală/parțială'],['repair','Reparație sau montaj']]} onChange={(workType) => patch({ workType: workType as PlumbingProject['workType'] })} />
        <label><span>{ru ? 'Населённый пункт' : 'Localitate'}</span><input maxLength={80} value={project.locality} onChange={(event) => patch({ locality: event.target.value })} /></label>
        <label><span>{ru ? 'Выезд за город, км' : 'Deplasare în afara orașului, km'}</span><input type="number" min="0" max="1000" step="1" value={project.outsideCityKm} onChange={(event) => patch({ outsideCityKm: bounded(event.target.value, 1000) })} /></label>
        <ToolkitSelect label={ru ? 'Источник воды' : 'Sursa apei'} value={project.waterSource} options={ru ? [['central','Центральная сеть'],['well','Скважина/колодец']] : [['central','Rețea centrală'],['well','Fântână/sondă']]} onChange={(waterSource) => patch({ waterSource: waterSource as PlumbingProject['waterSource'] })} />
        <ToolkitSelect label={ru ? 'Канализация' : 'Canalizare'} value={project.sewerType} options={ru ? [['central','Центральная сеть'],['septic','Септик']] : [['central','Rețea centrală'],['septic','Fosă septică']]} onChange={(sewerType) => patch({ sewerType: sewerType as PlumbingProject['sewerType'] })} />
        <ToolkitSelect label={ru ? 'Горячая вода' : 'Apă caldă'} value={project.hotWaterSource} options={ru ? [['central','Центральная'],['boiler','Электрический бойлер'],['gas_boiler','Газовый котёл']] : [['central','Centralizată'],['boiler','Boiler electric'],['gas_boiler','Cazan pe gaz']]} onChange={(hotWaterSource) => patch({ hotWaterSource: hotWaterSource as PlumbingProject['hotWaterSource'] })} />
      </div>
    </section>

    <div className="plumbing-zone-heading">
      <div><h3>{ru ? 'Помещения и работы' : 'Încăperi și lucrări'}</h3><p>{ru ? 'Сначала помещение, затем приборы и трассы внутри него.' : 'Mai întâi încăperea, apoi obiectele și traseele din ea.'}</p></div>
      <div className="plumbing-add-zone">
        {(Object.keys(labels.zones) as PlumbingZoneType[]).map((type) => <button type="button" key={type} onClick={() => addZone(type)}><Plus size={14} />{labels.zones[type]}</button>)}
      </div>
    </div>

    <div className="plumbing-zones">
      {project.zones.map((zone) => <ZoneCard key={zone.id} zone={zone} mode={project.mode} locale={locale} onChange={(next) => updateZone(zone.id, next)} onDelete={() => removeZone(zone.id)} onDuplicate={() => duplicateZone(zone)} onDeleteItem={(next, message) => withUndo({ ...project, zones: project.zones.map((item) => item.id === zone.id ? next : item) }, message)} />)}
      {project.zones.length === 0 && <div className="plumbing-empty"><Droplets size={30} /><strong>{ru ? 'Добавьте первое помещение' : 'Adăugați prima încăpere'}</strong><p>{ru ? 'Например: ванная, кухня или техническая зона.' : 'De exemplu: baie, bucătărie sau zonă tehnică.'}</p></div>}
    </div>

    <section className="plumbing-tests">
      <label><input type="checkbox" checked={project.includeTesting} onChange={(event) => patch({ includeTesting: event.target.checked })} /><span><strong>{ru ? 'Испытания и проверка герметичности' : 'Probe și verificarea etanșeității'}</strong><small>{ru ? 'Водопровод и канализация проверяются отдельными позициями.' : 'Apa și canalizarea sunt verificate prin poziții separate.'}</small></span></label>
      <label><input type="checkbox" checked={project.includeFlushing} onChange={(event) => patch({ includeFlushing: event.target.checked })} /><span><strong>{ru ? 'Промывка системы' : 'Spălarea instalației'}</strong><small>{ru ? 'Добавляется только при наличии водопровода.' : 'Se adaugă numai dacă există trasee de apă.'}</small></span></label>
    </section>

    {undo && <div className="plumbing-undo" role="status"><span>{undo.message}</span><button type="button" onClick={() => { commit(undo.project); setUndo(null); }}><RotateCcw size={15} />{ru ? 'Вернуть' : 'Restabilește'}</button></div>}
  </section>;
}

function ZoneCard({ zone, mode, locale, onChange, onDelete, onDuplicate, onDeleteItem }: { zone: PlumbingZone; mode: PlumbingProject['mode']; locale: Locale; onChange: (zone: PlumbingZone) => void; onDelete: () => void; onDuplicate: () => void; onDeleteItem: (zone: PlumbingZone, message: string) => void }) {
  const ru = locale === 'ru';
  const labels = PLUMBING_LABELS[locale];
  const [fixtureType, setFixtureType] = useState<PlumbingFixtureType>('basin');
  const addFixture = () => onChange({ ...zone, fixtures: [...zone.fixtures, createFixture(fixtureType)] });
  const addRoute = (system: PlumbingRouteSystem) => onChange({ ...zone, routes: [...zone.routes, createRoute(system)] });
  const updateFixture = (id: string, patch: Partial<(typeof zone.fixtures)[number]>) => onChange({ ...zone, fixtures: zone.fixtures.map((item) => item.id === id ? { ...item, ...patch } : item) });
  const updateRoute = (id: string, patch: Partial<PlumbingRoute>) => onChange({ ...zone, routes: zone.routes.map((item) => item.id === id ? { ...item, ...patch } : item) });

  return <article className="plumbing-zone-card">
    <header>
      <input aria-label={ru ? 'Название помещения' : 'Denumirea încăperii'} maxLength={80} value={zone.name} onChange={(event) => onChange({ ...zone, name: event.target.value })} />
      <span>{labels.zones[zone.type]}</span>
      <button type="button" title={ru ? 'Дублировать' : 'Duplică'} onClick={onDuplicate}><Copy size={16} /></button>
      <button type="button" title={ru ? 'Удалить помещение' : 'Șterge încăperea'} onClick={onDelete}><Trash2 size={16} /></button>
    </header>

    <div className="plumbing-zone-block">
      <div className="plumbing-block-title"><span><Wrench size={16} />{ru ? 'Приборы' : 'Obiecte sanitare'}</span><div><SelectField className="plumbing-fixture-picker" label={ru ? 'Выберите прибор' : 'Alegeți obiectul'} value={fixtureType} options={(Object.keys(labels.fixtures) as PlumbingFixtureType[]).map((type) => ({ value: type, label: labels.fixtures[type] }))} onChange={(value) => setFixtureType(value as PlumbingFixtureType)} /><button type="button" onClick={addFixture}><Plus size={14} />{ru ? 'Добавить' : 'Adaugă'}</button></div></div>
      <div className="plumbing-fixture-list">
        {zone.fixtures.map((fixture) => {
          const connections = FIXTURE_CONNECTIONS[fixture.type];
          return <div className="plumbing-fixture" key={fixture.id}>
            <div className="plumbing-fixture-main"><strong>{labels.fixtures[fixture.type]}</strong><small>{fixture.includeConnections ? `${ru ? 'Предлагается' : 'Propus'}: ${connections.water} × ${ru ? 'вода' : 'apă'}, ${connections.drain} × ${ru ? 'слив' : 'scurgere'}` : (ru ? 'Без подготовки точек' : 'Fără pregătirea punctelor')}</small></div>
            <div className="plumbing-count"><button type="button" onClick={() => updateFixture(fixture.id, { count: Math.max(1, fixture.count - 1) })}>−</button><input type="number" min="1" max="100" value={fixture.count} onChange={(event) => updateFixture(fixture.id, { count: Math.max(1, Math.round(bounded(event.target.value, 100))) })} /><button type="button" onClick={() => updateFixture(fixture.id, { count: Math.min(100, fixture.count + 1) })}>+</button></div>
            <label><input type="checkbox" checked={fixture.includeInstallation} onChange={(event) => updateFixture(fixture.id, { includeInstallation: event.target.checked })} />{ru ? 'Монтаж' : 'Montaj'}</label>
            <label><input type="checkbox" checked={fixture.includeConnections} onChange={(event) => updateFixture(fixture.id, { includeConnections: event.target.checked })} />{ru ? 'Точки' : 'Puncte'}</label>
            {connections.mixer && <label><input type="checkbox" checked={fixture.includeMixer} onChange={(event) => updateFixture(fixture.id, { includeMixer: event.target.checked })} />{ru ? 'Смеситель' : 'Baterie'}</label>}
            <button type="button" className="plumbing-delete" title={ru ? 'Удалить' : 'Șterge'} onClick={() => onDeleteItem({ ...zone, fixtures: zone.fixtures.filter((item) => item.id !== fixture.id) }, `${ru ? 'Удалено' : 'Șters'}: ${labels.fixtures[fixture.type]}`)}><Trash2 size={15} /></button>
          </div>;
        })}
        {zone.fixtures.length === 0 && <p className="plumbing-inline-empty">{ru ? 'Приборов пока нет.' : 'Nu sunt obiecte adăugate.'}</p>}
      </div>
    </div>

    <div className="plumbing-zone-block">
      <div className="plumbing-block-title"><span><Route size={16} />{ru ? 'Трассы' : 'Trasee'}</span><div className="route-shortcuts">{(['cold','hot','drain'] as PlumbingRouteSystem[]).map((system) => <button type="button" key={system} onClick={() => addRoute(system)}><Plus size={13} />{labels.systems[system]}</button>)}</div></div>
      <div className="plumbing-route-list">
        {zone.routes.map((route) => <RouteRow key={route.id} route={route} mode={mode} locale={locale} onChange={(patch) => updateRoute(route.id, patch)} onDelete={() => onDeleteItem({ ...zone, routes: zone.routes.filter((item) => item.id !== route.id) }, `${ru ? 'Удалена трасса' : 'Traseu șters'}: ${labels.systems[route.system]}`)} />)}
        {zone.routes.length === 0 && <p className="plumbing-inline-empty">{ru ? 'Добавьте измеренную длину трубы. Нулевые трассы в смету не попадут.' : 'Adăugați lungimea măsurată. Traseele cu zero nu intră în deviz.'}</p>}
      </div>
    </div>
  </article>;
}

function RouteRow({ route, mode, locale, onChange, onDelete }: { route: PlumbingRoute; mode: PlumbingProject['mode']; locale: Locale; onChange: (patch: Partial<PlumbingRoute>) => void; onDelete: () => void }) {
  const ru = locale === 'ru';
  const labels = PLUMBING_LABELS[locale];
  const drain = route.system === 'drain';
  const materialOptions = drain ? ['pvc','pp','other'] : ['ppr','pex','multilayer','copper','other'];
  return <div className="plumbing-route">
    <ToolkitSelect label={ru ? 'Система' : 'Sistem'} value={route.system} options={(Object.keys(labels.systems) as PlumbingRouteSystem[]).map((key) => [key, labels.systems[key]])} onChange={(system) => {
      const nextDrain = system === 'drain';
      onChange({ system: system as PlumbingRouteSystem, material: nextDrain ? 'pvc' : 'ppr', diameterMm: nextDrain ? 50 : 20 });
    }} />
    <label><span>{ru ? 'Длина' : 'Lungime'}</span><div className="plumbing-unit-input"><input type="number" min="0" max="5000" step="0.1" value={route.lengthM || ''} placeholder="0" onChange={(event) => onChange({ lengthM: bounded(event.target.value, 5000) })} /><b>м</b></div></label>
    <ToolkitSelect label={ru ? 'Монтаж' : 'Montaj'} value={route.installation} options={ru ? [['exposed','Открытый'],['concealed','Скрытый']] : [['exposed','Aparent'],['concealed','Îngropat']]} onChange={(installation) => onChange({ installation: installation as PlumbingRoute['installation'], wallMaterial: installation === 'concealed' ? (route.wallMaterial === 'none' ? 'brick' : route.wallMaterial) : 'none' })} />
    {mode === 'simple' && !drain && <div className="plumbing-lite-fitting"><span>{ru ? 'Фитинги' : 'Fitinguri'}: <b>{route.fittingsCount || (ru ? 'не включены' : 'neincluse')}</b></span><button type="button" onClick={() => onChange({ fittingsCount: Math.ceil(route.lengthM * 0.8) })}>{ru ? 'Добавить рекомендуемые' : 'Adaugă recomandarea'}</button></div>}
    {mode === 'professional' && <>
      <ToolkitSelect label={ru ? 'Материал' : 'Material'} value={route.material} options={materialOptions.map((item) => [item, item === 'multilayer' ? (ru ? 'Многослойная' : 'Multistrat') : item.toUpperCase()])} onChange={(material) => onChange({ material: material as PlumbingRoute['material'] })} />
      <label><span>{ru ? 'Диаметр, мм' : 'Diametru, mm'}</span><input type="number" min="0" max="500" step="1" value={route.diameterMm || ''} onChange={(event) => onChange({ diameterMm: bounded(event.target.value, 500) })} /></label>
      {!drain && <label><span>{ru ? 'Фитинги, шт.' : 'Fitinguri, buc.'}</span><div className="fitting-input"><input type="number" min="0" max="10000" step="1" value={route.fittingsCount || ''} placeholder="0" onChange={(event) => onChange({ fittingsCount: Math.round(bounded(event.target.value, 10000)) })} /><button type="button" title={ru ? 'Предложить 0,8 фитинга на метр — значение можно изменить' : 'Propune 0,8 fitinguri pe metru — valoarea poate fi modificată'} onClick={() => onChange({ fittingsCount: Math.ceil(route.lengthM * 0.8) })}>{ru ? 'Подсказать' : 'Sugerează'}</button></div></label>}
      <label><span>{ru ? 'Демонтаж, м' : 'Demontare, m'}</span><input type="number" min="0" max="5000" step="0.1" value={route.demolitionLengthM || ''} placeholder="0" onChange={(event) => onChange({ demolitionLengthM: bounded(event.target.value, 5000) })} /></label>
    </>}
    {route.installation === 'concealed' && <ToolkitSelect label={ru ? 'Стена' : 'Perete'} value={route.wallMaterial} options={ru ? [['brick','Кирпич'],['concrete','Бетон'],['bca','Газоблок'],['drywall','Гипсокартон']] : [['brick','Cărămidă'],['concrete','Beton'],['bca','BCA'],['drywall','Gips-carton']]} onChange={(wallMaterial) => onChange({ wallMaterial: wallMaterial as PlumbingRoute['wallMaterial'] })} />}
    <button type="button" className="plumbing-delete" title={ru ? 'Удалить трассу' : 'Șterge traseul'} onClick={onDelete}><Trash2 size={16} /></button>
  </div>;
}

function ToolkitSelect({ label, value, options, onChange }: { label: string; value: string; options: Array<readonly [string,string]>; onChange: (value: string) => void }) {
  return <SelectField className="plumbing-toolkit-select" label={label} value={value} options={options.map(([key, text]) => ({ value: key, label: text }))} onChange={onChange} />;
}

function bounded(raw: string, max: number): number {
  const value = Number(raw);
  return Number.isFinite(value) ? Math.max(0, Math.min(max, value)) : 0;
}
