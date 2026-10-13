import { Building2, Calculator, Copy, Layers3, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { Locale } from '../types';
import { SelectField } from './SelectField';
import {
  FACADE_LABELS, createFacadeWork, createFacadeZone, facadeId, facadeModules, facadeUnit,
  getFacadeProject, type FacadeProject, type FacadeWork, type FacadeWorkType,
  type FacadeZone, type FacadeZoneType,
} from '../facade';

type Props = { locale: Locale; diagnostic: Record<string, unknown>; workModules?: unknown; onApplyDiagnostic: (value: Record<string, unknown>) => void };
type UndoState = { project: FacadeProject; message: string } | null;

export function FacadeToolkit({ locale, diagnostic, onApplyDiagnostic }: Props) {
  const project = useMemo(() => getFacadeProject(diagnostic.facadeProject, locale, diagnostic), [diagnostic, locale]);
  const labels = FACADE_LABELS[locale]; const ru = locale === 'ru';
  const [undo, setUndo] = useState<UndoState>(null);
  useEffect(() => {
    if (!diagnostic.facadeProject) onApplyDiagnostic({ ...diagnostic, facadeProject: project, enabledWorkModules: facadeModules(project) });
  }, [diagnostic, onApplyDiagnostic, project]);
  useEffect(() => { if (!undo) return; const timer = window.setTimeout(() => setUndo(null), 10_000); return () => window.clearTimeout(timer); }, [undo]);

  const commit = (next: FacadeProject, extra: Record<string, unknown> = {}) => onApplyDiagnostic({ ...diagnostic, ...extra, facadeProject: next, enabledWorkModules: facadeModules(next) });
  const patch = (value: Partial<FacadeProject>) => commit({ ...project, ...value });
  const withUndo = (next: FacadeProject, message: string) => { setUndo({ project, message }); commit(next); };
  const updateZone = (id: string, zone: FacadeZone) => commit({ ...project, zones: project.zones.map((item) => item.id === id ? zone : item) });
  const totalArea = project.zones.reduce((sum, zone) => sum + zone.netAreaM2, 0);
  const workCount = project.zones.reduce((sum, zone) => sum + zone.works.length, 0);
  const addZone = (type: FacadeZoneType) => {
    const number = project.zones.filter((zone) => zone.type === type).length + 1; const base = labels.zones[type];
    commit({ ...project, zones: [...project.zones, createFacadeZone(type, locale, number > 1 ? `${base} ${number}` : base)] });
  };
  const duplicateZone = (zone: FacadeZone) => commit({ ...project, zones: [...project.zones, { ...zone, id: facadeId('facade'), name: `${zone.name} · ${ru ? 'копия' : 'copie'}`, works: zone.works.map((work) => ({ ...work, id: facadeId('work') })) }] });

  return <section className="plumbing-toolkit facade-structured-toolkit">
    <div className="plumbing-intro facade-structured-intro"><div><span className="plumbing-intro-icon"><Building2 size={23} /></span><span><small>{ru ? 'Конструктор фасада' : 'Constructor fațadă'}</small><h2>{ru ? 'Фасад по сторонам и зонам' : 'Fațadă pe laturi și zone'}</h2><p>{ru ? 'Каждый слой привязан к измеренной зоне. Никаких скрытых объёмов и креплений.' : 'Fiecare strat este legat de o zonă măsurată. Fără cantități sau fixări ascunse.'}</p></span></div><div className="plumbing-mode"><button type="button" className={project.mode === 'simple' ? 'active' : ''} onClick={() => patch({ mode: 'simple' })}>{ru ? 'Lite · Комплекты' : 'Lite · Seturi'}</button><button type="button" className={project.mode === 'professional' ? 'active' : ''} onClick={() => patch({ mode: 'professional' })}>{ru ? 'Pro · По слоям' : 'Pro · Pe straturi'}</button></div></div>
    <div className="plumbing-stats"><span><b>{project.zones.length}</b>{ru ? 'зон фасада' : 'zone de fațadă'}</span><span><b>{workCount}</b>{ru ? 'позиций работ' : 'poziții de lucru'}</span><span><b>{round(totalArea)}</b>{ru ? 'м² чистой площади' : 'm² suprafață netă'}</span></div>
    <p className="plumbing-lite-note">{project.mode === 'simple' ? (ru ? 'Lite добавляет готовые системы только по нажатию. Все объёмы можно исправить сразу.' : 'Lite adaugă sisteme gata numai la apăsare. Toate cantitățile pot fi corectate.') : (ru ? 'Pro показывает примечание к каждой позиции и оставляет каждый слой отдельным.' : 'Pro afișează nota fiecărei poziții și păstrează fiecare strat separat.')}</p>

    <section className="plumbing-project-settings"><h3>{ru ? 'Объект и фактические расходы' : 'Obiect și costuri reale'}</h3><div className="plumbing-setting-grid">
      <ToolkitSelect label={ru ? 'Тип объекта' : 'Tip obiect'} value={project.objectType} options={ru ? [['house','Частный дом'],['apartment_block','Многоквартирный дом'],['commercial','Коммерческое здание']] : [['house','Casă privată'],['apartment_block','Bloc locativ'],['commercial','Clădire comercială']]} onChange={(objectType) => patch({ objectType: objectType as FacadeProject['objectType'] })} />
      <ToolkitSelect label={ru ? 'Тип работ' : 'Tip lucrări'} value={project.workType} options={ru ? [['new','Новый фасад'],['renovation','Полная реконструкция'],['repair','Локальный ремонт']] : [['new','Fațadă nouă'],['renovation','Renovare completă'],['repair','Reparație locală']]} onChange={(workType) => patch({ workType: workType as FacadeProject['workType'] })} />
      <label><span>{ru ? 'Населённый пункт' : 'Localitate'}</span><input maxLength={80} value={project.locality} onChange={(event) => patch({ locality: event.target.value })} /></label>
      <NumberInput label={ru ? 'Выезд за город, км' : 'Deplasare în afara orașului, km'} value={project.outsideCityKm} max={1000} onChange={(outsideCityKm) => patch({ outsideCityKm })} />
      <MoneyInput label={ru ? 'Фасадная система по предложению' : 'Sistem fațadă conform ofertei'} value={num(diagnostic.facadeSystemQuoteCost)} onChange={(value) => commit(project, { facadeSystemQuoteCost: value })} />
      <MoneyInput label={ru ? 'Аренда, доставка и защита лесов' : 'Chirie, transport și protecții schelă'} value={num(diagnostic.scaffoldingTransportCost)} onChange={(value) => commit(project, { scaffoldingTransportCost: value })} />
      <MoneyInput label={ru ? 'Вывоз фасадных отходов' : 'Evacuarea deșeurilor de fațadă'} value={num(diagnostic.facadeDisposalCost)} onChange={(value) => commit(project, { facadeDisposalCost: value })} />
      <label className="facade-handover"><span>{ru ? 'Приёмка и передача' : 'Control și predare'}</span><button type="button" role="switch" aria-checked={project.handoverIncluded} className={`switch ${project.handoverIncluded ? 'on' : ''}`} onClick={() => patch({ handoverIncluded: !project.handoverIncluded })}><span /><b>{project.handoverIncluded ? (ru ? 'Да' : 'Da') : (ru ? 'Нет' : 'Nu')}</b></button></label>
    </div></section>

    <div className="plumbing-zone-heading"><div><h3>{ru ? 'Стороны, площади и слои' : 'Laturi, suprafețe și straturi'}</h3><p>{ru ? 'Измерьте каждую сторону отдельно — так проёмы и финиш не посчитаются дважды.' : 'Măsurați separat fiecare latură pentru a evita dublarea golurilor și finisajelor.'}</p></div><div className="plumbing-add-zone">{(Object.keys(labels.zones) as FacadeZoneType[]).map((type) => <button type="button" key={type} onClick={() => addZone(type)}><Plus size={14} />{labels.zones[type]}</button>)}</div></div>
    <div className="plumbing-zones">{project.zones.map((zone) => <FacadeZoneCard key={zone.id} zone={zone} locale={locale} mode={project.mode} onChange={(next) => updateZone(zone.id, next)} onDuplicate={() => duplicateZone(zone)} onDelete={() => withUndo({ ...project, zones: project.zones.filter((item) => item.id !== zone.id) }, `${ru ? 'Удалено' : 'Șters'}: ${zone.name}`)} onDeleteWork={(next, message) => withUndo({ ...project, zones: project.zones.map((item) => item.id === zone.id ? next : item) }, message)} />)}{!project.zones.length && <div className="plumbing-empty"><Building2 size={30} /><strong>{ru ? 'Добавьте первую сторону фасада' : 'Adăugați prima latură a fațadei'}</strong></div>}</div>
    {undo && <div className="plumbing-undo" role="status"><span>{undo.message}</span><button type="button" onClick={() => { commit(undo.project); setUndo(null); }}><RotateCcw size={15} />{ru ? 'Вернуть' : 'Restabilește'}</button></div>}
  </section>;
}

function FacadeZoneCard({ zone, locale, mode, onChange, onDuplicate, onDelete, onDeleteWork }: { zone: FacadeZone; locale: Locale; mode: FacadeProject['mode']; onChange: (zone: FacadeZone) => void; onDuplicate: () => void; onDelete: () => void; onDeleteWork: (zone: FacadeZone, message: string) => void }) {
  const ru = locale === 'ru'; const labels = FACADE_LABELS[locale]; const [workType, setWorkType] = useState<FacadeWorkType>('preparation');
  const hasInsulation = zone.works.some((work) => work.type === 'insulation');
  const calculate = () => { const gross = round(zone.lengthM * zone.heightM); onChange({ ...zone, grossAreaM2: gross, netAreaM2: round(Math.max(0, gross - zone.openingsAreaM2)) }); };
  const updateWork = (id: string, patch: Partial<FacadeWork>) => onChange({ ...zone, works: zone.works.map((work) => work.id === id ? { ...work, ...patch } : work) });
  const defaultQuantity = (type: FacadeWorkType) => facadeUnit(type) === 'м' ? 0 : type === 'scaffolding' ? zone.grossAreaM2 : zone.netAreaM2;
  const addWork = (type: FacadeWorkType) => onChange({ ...zone, works: [...zone.works, createFacadeWork(type, defaultQuantity(type))] });
  const addPackage = (types: FacadeWorkType[]) => {
    const next = [...zone.works];
    for (const type of types) {
      const index = next.findIndex((work) => work.type === type);
      if (index < 0) next.push(createFacadeWork(type, defaultQuantity(type)));
      else if (next[index].quantity <= 0) next[index] = { ...next[index], quantity: defaultQuantity(type) };
    }
    onChange({ ...zone, works: next });
  };
  return <article className="plumbing-zone-card facade-zone"><header><input aria-label={ru ? 'Название фасадной зоны' : 'Denumirea zonei de fațadă'} value={zone.name} maxLength={80} onChange={(event) => onChange({ ...zone, name: event.target.value })} /><span>{labels.zones[zone.type]}</span><button type="button" title={ru ? 'Дублировать' : 'Duplică'} onClick={onDuplicate}><Copy size={16} /></button><button type="button" title={ru ? 'Удалить зону' : 'Șterge zona'} onClick={onDelete}><Trash2 size={16} /></button></header>
    <div className="plumbing-zone-block"><div className="plumbing-block-title"><span><Calculator size={16} />{ru ? 'Измерения зоны' : 'Măsurarea zonei'}</span><button type="button" onClick={calculate}><Calculator size={14} />{ru ? 'Рассчитать площадь' : 'Calculează suprafața'}</button></div><div className="facade-measure-grid"><NumberInput label={ru ? 'Длина, м' : 'Lungime, m'} value={zone.lengthM} max={2000} step={0.01} onChange={(lengthM) => onChange({ ...zone, lengthM })} /><NumberInput label={ru ? 'Высота, м' : 'Înălțime, m'} value={zone.heightM} max={200} step={0.01} onChange={(heightM) => onChange({ ...zone, heightM })} /><NumberInput label={ru ? 'Окна и двери, м²' : 'Ferestre și uși, m²'} value={zone.openingsAreaM2} max={100000} step={0.01} onChange={(openingsAreaM2) => onChange({ ...zone, openingsAreaM2 })} /><NumberInput label={ru ? 'Валовая площадь, м²' : 'Suprafață brută, m²'} value={zone.grossAreaM2} max={100000} step={0.01} onChange={(grossAreaM2) => onChange({ ...zone, grossAreaM2 })} /><NumberInput label={ru ? 'Чистая площадь, м²' : 'Suprafață netă, m²'} value={zone.netAreaM2} max={100000} step={0.01} onChange={(netAreaM2) => onChange({ ...zone, netAreaM2 })} /></div><p className="finishing-calc-note">{ru ? 'Площадь меняется только по кнопке или вручную. Изменение длины и высоты не перезаписывает смету.' : 'Suprafața se schimbă doar prin buton sau manual. Dimensiunile nu rescriu devizul.'}</p></div>
    {mode === 'simple' && <div className="plumbing-zone-block"><div className="plumbing-block-title"><span><Layers3 size={16} />{ru ? 'Быстрые системы' : 'Sisteme rapide'}</span></div><div className="finishing-packages"><button type="button" onClick={() => addPackage(['preparation','insulation','mesh','decorative_plaster'])}>{ru ? 'Полный ETICS' : 'ETICS complet'}</button><button type="button" onClick={() => addPackage(['preparation','painting'])}>{ru ? 'Подготовка + покраска' : 'Pregătire + vopsire'}</button><button type="button" onClick={() => addPackage(['preparation','mesh','decorative_plaster'])}>{ru ? 'Армирование + декор' : 'Armare + decorativă'}</button><button type="button" onClick={() => addPackage(['scaffolding'])}>{ru ? 'Леса по валовой площади' : 'Schelă pe suprafața brută'}</button></div></div>}
    {hasInsulation && <div className="plumbing-zone-block facade-etics-settings"><div className="plumbing-block-title"><span><Layers3 size={16} />{ru ? 'Параметры утепления этой зоны' : 'Parametrii termoizolației zonei'}</span></div><div className="facade-insulation-grid"><NumberInput label={ru ? 'Проектная толщина, см' : 'Grosime proiectată, cm'} value={zone.insulationThicknessCm} max={40} step={0.1} onChange={(insulationThicknessCm) => onChange({ ...zone, insulationThicknessCm })} /><NumberInput label={ru ? 'Всего дюбелей, шт.' : 'Total dibluri, buc.'} value={zone.dowelQty} max={1000000} onChange={(dowelQty) => onChange({ ...zone, dowelQty: Math.round(dowelQty) })} /></div><p className="finishing-calc-note">{ru ? 'Толщина берётся из проекта, количество креплений — из схемы системы. Автоподстановки нет.' : 'Grosimea vine din proiect, iar fixările din schema sistemului. Nu se completează automat.'}</p></div>}
    <div className="plumbing-zone-block"><div className="plumbing-block-title"><span><Layers3 size={16} />{ru ? 'Состав работ' : 'Componența lucrărilor'}</span><div><SelectField className="plumbing-fixture-picker" label={ru ? 'Работа' : 'Lucrare'} value={workType} options={(Object.keys(labels.works) as FacadeWorkType[]).map((type) => ({ value: type, label: labels.works[type] }))} onChange={(value) => setWorkType(value as FacadeWorkType)} /><button type="button" onClick={() => addWork(workType)}><Plus size={14} />{ru ? 'Добавить' : 'Adaugă'}</button></div></div><div className="plumbing-route-list">{zone.works.map((work) => <WorkRow key={work.id} work={work} locale={locale} professional={mode === 'professional'} onChange={(patch) => updateWork(work.id, patch)} onDelete={() => onDeleteWork({ ...zone, works: zone.works.filter((item) => item.id !== work.id) }, `${ru ? 'Удалено' : 'Șters'}: ${labels.works[work.type]}`)} />)}{!zone.works.length && <p className="plumbing-inline-empty">{ru ? 'Добавьте систему или отдельный слой.' : 'Adăugați un sistem sau un strat separat.'}</p>}</div></div>
  </article>;
}

function WorkRow({ work, locale, professional, onChange, onDelete }: { work: FacadeWork; locale: Locale; professional: boolean; onChange: (patch: Partial<FacadeWork>) => void; onDelete: () => void }) {
  const ru = locale === 'ru'; const labels = FACADE_LABELS[locale];
  return <div className={`plumbing-route facade-work ${professional ? 'professional' : ''}`}><div className="plumbing-fixture-main"><strong>{labels.works[work.type]}</strong><small>{facadeUnit(work.type) === 'м' ? (ru ? 'Погонная длина' : 'Lungime liniară') : (ru ? 'Площадь работы' : 'Suprafața lucrării')}</small></div><label><span>{ru ? 'Объём' : 'Cantitate'}</span><div className="plumbing-unit-input"><input type="number" min="0" max="100000" step="0.01" value={work.quantity || ''} placeholder="0" onChange={(event) => onChange({ quantity: bounded(event.target.value, 100000) })} /><b>{facadeUnit(work.type)}</b></div></label>{professional && <label><span>{ru ? 'Примечание' : 'Notă'}</span><input value={work.note} maxLength={160} placeholder={ru ? 'Материал, состояние, участок' : 'Material, stare, sector'} onChange={(event) => onChange({ note: event.target.value })} /></label>}<button type="button" className="plumbing-delete" title={ru ? 'Удалить работу' : 'Șterge lucrarea'} onClick={onDelete}><Trash2 size={16} /></button></div>;
}

function ToolkitSelect({ label, value, options, onChange }: { label: string; value: string; options: Array<readonly [string,string]>; onChange: (value: string) => void }) { return <SelectField className="plumbing-toolkit-select" label={label} value={value} options={options.map(([key, text]) => ({ value: key, label: text }))} onChange={onChange} />; }
function NumberInput({ label, value, max, step = 1, onChange }: { label: string; value: number; max: number; step?: number; onChange: (value: number) => void }) { return <label><span>{label}</span><input type="number" min="0" max={max} step={step} value={value || ''} placeholder="0" onChange={(event) => onChange(bounded(event.target.value, max))} /></label>; }
function MoneyInput({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) { return <label><span>{label}</span><div className="plumbing-unit-input"><input type="number" min="0" max="100000000" step="0.01" value={value || ''} placeholder="0" onChange={(event) => onChange(bounded(event.target.value, 100000000))} /><b>MDL</b></div></label>; }
function bounded(raw: string, max: number): number { const value = Number(raw); return Number.isFinite(value) ? round(Math.max(0, Math.min(max, value))) : 0; }
function round(value: number): number { return Math.round(value * 100) / 100; }
function num(value: unknown): number { return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0; }
