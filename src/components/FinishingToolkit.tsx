import { Calculator, Copy, Layers3, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { Locale } from '../types';
import { SelectField } from './SelectField';
import {
  FINISHING_LABELS, createFinishingRoom, createFinishingWork, finishingId, finishingModules,
  getFinishingProject, quantityForSurface, type FinishingProject, type FinishingRoom,
  type FinishingRoomType, type FinishingSurface, type FinishingWork, type FinishingWorkType,
} from '../finishing';

type Props = { locale: Locale; diagnostic: Record<string, unknown>; onApplyDiagnostic: (value: Record<string, unknown>) => void };
type UndoState = { project: FinishingProject; message: string } | null;

export function FinishingToolkit({ locale, diagnostic, onApplyDiagnostic }: Props) {
  const project = useMemo(() => getFinishingProject(diagnostic.finishingProject, locale, diagnostic), [diagnostic, locale]);
  const labels = FINISHING_LABELS[locale];
  const ru = locale === 'ru';
  const [undo, setUndo] = useState<UndoState>(null);
  useEffect(() => {
    if (!diagnostic.finishingProject) onApplyDiagnostic({ ...diagnostic, finishingProject: project, enabledWorkModules: finishingModules(project) });
  }, [diagnostic, onApplyDiagnostic, project]);
  useEffect(() => {
    if (!undo) return;
    const timer = window.setTimeout(() => setUndo(null), 10_000);
    return () => window.clearTimeout(timer);
  }, [undo]);

  const commit = (next: FinishingProject, extra: Record<string, unknown> = {}) => onApplyDiagnostic({ ...diagnostic, ...extra, finishingProject: next, enabledWorkModules: finishingModules(next) });
  const patch = (value: Partial<FinishingProject>) => commit({ ...project, ...value });
  const withUndo = (next: FinishingProject, message: string) => { setUndo({ project, message }); commit(next); };
  const updateRoom = (id: string, room: FinishingRoom) => commit({ ...project, rooms: project.rooms.map((item) => item.id === id ? room : item) });
  const workCount = project.rooms.reduce((sum, room) => sum + room.works.length, 0);
  const totalFloor = project.rooms.reduce((sum, room) => sum + room.floorAreaM2, 0);
  const addRoom = (type: FinishingRoomType) => {
    const number = project.rooms.filter((room) => room.type === type).length + 1;
    const base = labels.rooms[type];
    commit({ ...project, rooms: [...project.rooms, createFinishingRoom(type, locale, number > 1 ? `${base} ${number}` : base)] });
  };
  const duplicateRoom = (room: FinishingRoom) => commit({ ...project, rooms: [...project.rooms, { ...room, id: finishingId('room'), name: `${room.name} · ${ru ? 'копия' : 'copie'}`, works: room.works.map((work) => ({ ...work, id: finishingId('work') })) }] });

  return <section className="plumbing-toolkit finishing-toolkit">
    <div className="plumbing-intro finishing-intro"><div><span className="plumbing-intro-icon"><Layers3 size={23} /></span><span><small>{ru ? 'Конструктор отделки' : 'Constructor finisaje'}</small><h2>{ru ? 'Отделка по помещениям' : 'Finisaje pe încăperi'}</h2><p>{ru ? 'Каждый слой и финиш привязан к реальному помещению. Скрытых площадей нет.' : 'Fiecare strat și finisaj este legat de o încăpere reală. Nu există suprafețe ascunse.'}</p></span></div><div className="plumbing-mode"><button type="button" className={project.mode === 'simple' ? 'active' : ''} onClick={() => patch({ mode: 'simple' })}>{ru ? 'Lite · Комплекты' : 'Lite · Seturi'}</button><button type="button" className={project.mode === 'professional' ? 'active' : ''} onClick={() => patch({ mode: 'professional' })}>{ru ? 'Pro · По слоям' : 'Pro · Pe straturi'}</button></div></div>
    <div className="plumbing-stats"><span><b>{project.rooms.length}</b>{ru ? 'помещений' : 'încăperi'}</span><span><b>{workCount}</b>{ru ? 'позиций работ' : 'poziții de lucru'}</span><span><b>{round(totalFloor)}</b>{ru ? 'м² пола' : 'm² pardoseală'}</span></div>
    <p className="plumbing-lite-note">{project.mode === 'simple' ? (ru ? 'Lite добавляет понятные комплекты только по нажатию. Их состав и объём можно сразу изменить.' : 'Lite adaugă seturi clare numai la apăsare. Componența și cantitatea pot fi modificate imediat.') : (ru ? 'Pro позволяет задать каждый слой, поверхность и объём отдельно.' : 'Pro permite definirea separată a fiecărui strat, suprafețe și cantități.')}</p>

    <section className="plumbing-project-settings"><h3>{ru ? 'Объект и фактические расходы' : 'Obiect și costuri reale'}</h3><div className="plumbing-setting-grid">
      <ToolkitSelect label={ru ? 'Тип объекта' : 'Tip obiect'} value={project.objectType} options={ru ? [['apartment','Квартира'],['house','Частный дом'],['commercial','Коммерческое помещение']] : [['apartment','Apartament'],['house','Casă privată'],['commercial','Spațiu comercial']]} onChange={(objectType) => patch({ objectType: objectType as FinishingProject['objectType'] })} />
      <ToolkitSelect label={ru ? 'Тип работ' : 'Tip lucrări'} value={project.workType} options={ru ? [['new','Новая отделка'],['renovation','Полный ремонт'],['repair','Локальный ремонт']] : [['new','Finisare nouă'],['renovation','Renovare completă'],['repair','Reparație locală']]} onChange={(workType) => patch({ workType: workType as FinishingProject['workType'] })} />
      <label><span>{ru ? 'Населённый пункт' : 'Localitate'}</span><input maxLength={80} value={project.locality} onChange={(event) => patch({ locality: event.target.value })} /></label>
      <NumberInput label={ru ? 'Выезд за город, км' : 'Deplasare în afara orașului, km'} value={project.outsideCityKm} max={1000} onChange={(outsideCityKm) => patch({ outsideCityKm })} />
      <MoneyInput label={ru ? 'Материалы по предложению поставщика' : 'Materiale conform ofertei furnizorului'} value={num(diagnostic.finishMaterialsQuoteCost)} onChange={(value) => commit(project, { finishMaterialsQuoteCost: value })} />
      <MoneyInput label={ru ? 'Доставка и подъём материалов' : 'Livrare și manipulare materiale'} value={num(diagnostic.finishingDeliveryCost)} onChange={(value) => commit(project, { finishingDeliveryCost: value })} />
      <MoneyInput label={ru ? 'Вывоз строительных отходов' : 'Evacuarea deșeurilor de construcție'} value={num(diagnostic.debrisDisposalCost)} onChange={(value) => commit(project, { debrisDisposalCost: value })} />
    </div></section>

    <div className="plumbing-zone-heading"><div><h3>{ru ? 'Помещения, площади и слои' : 'Încăperi, suprafețe și straturi'}</h3><p>{ru ? 'Введите измеренные площади или явно рассчитайте их из размеров.' : 'Introduceți suprafețele măsurate sau calculați-le explicit din dimensiuni.'}</p></div><div className="plumbing-add-zone">{(Object.keys(labels.rooms) as FinishingRoomType[]).map((type) => <button type="button" key={type} onClick={() => addRoom(type)}><Plus size={14} />{labels.rooms[type]}</button>)}</div></div>
    <div className="plumbing-zones">{project.rooms.map((room) => <FinishingRoomCard key={room.id} room={room} locale={locale} mode={project.mode} onChange={(next) => updateRoom(room.id, next)} onDuplicate={() => duplicateRoom(room)} onDelete={() => withUndo({ ...project, rooms: project.rooms.filter((item) => item.id !== room.id) }, `${ru ? 'Удалено' : 'Șters'}: ${room.name}`)} onDeleteWork={(next, message) => withUndo({ ...project, rooms: project.rooms.map((item) => item.id === room.id ? next : item) }, message)} />)}{!project.rooms.length && <div className="plumbing-empty"><Layers3 size={30} /><strong>{ru ? 'Добавьте первое помещение' : 'Adăugați prima încăpere'}</strong></div>}</div>
    {undo && <div className="plumbing-undo" role="status"><span>{undo.message}</span><button type="button" onClick={() => { commit(undo.project); setUndo(null); }}><RotateCcw size={15} />{ru ? 'Вернуть' : 'Restabilește'}</button></div>}
  </section>;
}

function FinishingRoomCard({ room, locale, mode, onChange, onDuplicate, onDelete, onDeleteWork }: { room: FinishingRoom; locale: Locale; mode: FinishingProject['mode']; onChange: (room: FinishingRoom) => void; onDuplicate: () => void; onDelete: () => void; onDeleteWork: (room: FinishingRoom, message: string) => void }) {
  const ru = locale === 'ru'; const labels = FINISHING_LABELS[locale];
  const [workType, setWorkType] = useState<FinishingWorkType>('preparation');
  const calculate = () => {
    const floor = round(room.lengthM * room.widthM); const perimeter = round(2 * (room.lengthM + room.widthM));
    onChange({ ...room, floorAreaM2: floor, ceilingAreaM2: floor, perimeterM: perimeter, wallAreaM2: round(Math.max(0, perimeter * room.heightM - room.openingsAreaM2)) });
  };
  const updateWork = (id: string, patch: Partial<FinishingWork>) => onChange({ ...room, works: room.works.map((work) => work.id === id ? { ...work, ...patch } : work) });
  const addWork = (type: FinishingWorkType) => {
    const work = createFinishingWork(type);
    onChange({ ...room, works: [...room.works, { ...work, quantity: quantityForSurface(room, work.surface) }] });
  };
  const addPackage = (items: Array<[FinishingWorkType, FinishingSurface]>) => {
    const next = [...room.works];
    for (const [type, surface] of items) {
      const quantity = quantityForSurface(room, surface);
      const index = next.findIndex((work) => work.type === type && work.surface === surface);
      if (index >= 0 && next[index].quantity <= 0) next[index] = { ...next[index], quantity };
      else next.push(createFinishingWork(type, quantity, surface));
    }
    onChange({ ...room, works: next });
  };
  return <article className="plumbing-zone-card finishing-room"><header><input aria-label={ru ? 'Название помещения' : 'Denumirea încăperii'} value={room.name} maxLength={80} onChange={(event) => onChange({ ...room, name: event.target.value })} /><span>{labels.rooms[room.type]}</span><button type="button" title={ru ? 'Дублировать' : 'Duplică'} onClick={onDuplicate}><Copy size={16} /></button><button type="button" title={ru ? 'Удалить помещение' : 'Șterge încăperea'} onClick={onDelete}><Trash2 size={16} /></button></header>
    <div className="plumbing-zone-block"><div className="plumbing-block-title"><span><Calculator size={16} />{ru ? 'Измерения' : 'Măsurări'}</span><button type="button" onClick={calculate}><Calculator size={14} />{ru ? 'Рассчитать из размеров' : 'Calculează din dimensiuni'}</button></div><div className="finishing-measure-grid"><NumberInput label={ru ? 'Длина, м' : 'Lungime, m'} value={room.lengthM} max={1000} step={0.01} onChange={(lengthM) => onChange({ ...room, lengthM })} /><NumberInput label={ru ? 'Ширина, м' : 'Lățime, m'} value={room.widthM} max={1000} step={0.01} onChange={(widthM) => onChange({ ...room, widthM })} /><NumberInput label={ru ? 'Высота, м' : 'Înălțime, m'} value={room.heightM} max={100} step={0.01} onChange={(heightM) => onChange({ ...room, heightM })} /><NumberInput label={ru ? 'Окна и двери, м²' : 'Goluri ferestre/uși, m²'} value={room.openingsAreaM2} max={10000} step={0.01} onChange={(openingsAreaM2) => onChange({ ...room, openingsAreaM2 })} /></div><div className="finishing-surface-grid"><NumberInput label={ru ? 'Стены, м²' : 'Pereți, m²'} value={room.wallAreaM2} max={100000} step={0.01} onChange={(wallAreaM2) => onChange({ ...room, wallAreaM2 })} /><NumberInput label={ru ? 'Пол, м²' : 'Pardoseală, m²'} value={room.floorAreaM2} max={100000} step={0.01} onChange={(floorAreaM2) => onChange({ ...room, floorAreaM2 })} /><NumberInput label={ru ? 'Потолок, м²' : 'Tavan, m²'} value={room.ceilingAreaM2} max={100000} step={0.01} onChange={(ceilingAreaM2) => onChange({ ...room, ceilingAreaM2 })} /><NumberInput label={ru ? 'Периметр, м' : 'Perimetru, m'} value={room.perimeterM} max={100000} step={0.01} onChange={(perimeterM) => onChange({ ...room, perimeterM })} /></div><p className="finishing-calc-note">{ru ? 'Кнопка только заполняет поля: площади остаются редактируемыми и не меняются скрыто.' : 'Butonul doar completează câmpurile: suprafețele rămân editabile și nu se modifică ascuns.'}</p></div>
    {mode === 'simple' && <div className="plumbing-zone-block"><div className="plumbing-block-title"><span><Layers3 size={16} />{ru ? 'Быстрые комплекты' : 'Seturi rapide'}</span></div><div className="finishing-packages"><button type="button" onClick={() => addPackage([['preparation','walls'],['putty','walls'],['paint','walls']])}>{ru ? 'Стены под покраску' : 'Pereți pentru vopsire'}</button><button type="button" onClick={() => addPackage([['preparation','walls'],['plaster','walls'],['putty','walls'],['paint','walls']])}>{ru ? 'Штукатурка + покраска' : 'Tencuială + vopsire'}</button><button type="button" onClick={() => addPackage([['preparation','walls'],['putty','walls'],['wallpaper','walls']])}>{ru ? 'Стены под обои' : 'Pereți cu tapet'}</button><button type="button" onClick={() => addPackage([['waterproofing','floor'],['tile','floor']])}>{ru ? 'Плитка пола с гидроизоляцией' : 'Gresie cu hidroizolație'}</button><button type="button" onClick={() => addPackage([['tile','walls']])}>{ru ? 'Плитка на стенах' : 'Faianță pe pereți'}</button><button type="button" onClick={() => addPackage([['flooring','floor'],['baseboards','linear']])}>{ru ? 'Ламинат и плинтус' : 'Laminat și plinte'}</button><button type="button" onClick={() => addPackage([['ceiling_finish','ceiling']])}>{ru ? 'Покраска потолка' : 'Finisare tavan'}</button><button type="button" onClick={() => addPackage([['stretch_ceiling','ceiling']])}>{ru ? 'Натяжной потолок' : 'Tavan tensionat'}</button><button type="button" onClick={() => addPackage([['cleaning','floor']])}>{ru ? 'Финальная уборка' : 'Curățenie finală'}</button></div></div>}
    <div className="plumbing-zone-block"><div className="plumbing-block-title"><span><Layers3 size={16} />{ru ? 'Состав работ' : 'Componența lucrărilor'}</span><div><SelectField className="plumbing-fixture-picker" label={ru ? 'Работа' : 'Lucrare'} value={workType} options={(Object.keys(labels.works) as FinishingWorkType[]).map((type) => ({ value: type, label: labels.works[type] }))} onChange={(value) => setWorkType(value as FinishingWorkType)} /><button type="button" onClick={() => addWork(workType)}><Plus size={14} />{ru ? 'Добавить' : 'Adaugă'}</button></div></div><div className="plumbing-route-list">{room.works.map((work) => <WorkRow key={work.id} work={work} locale={locale} professional={mode === 'professional'} onChange={(patch) => updateWork(work.id, patch)} onDelete={() => onDeleteWork({ ...room, works: room.works.filter((item) => item.id !== work.id) }, `${ru ? 'Удалено' : 'Șters'}: ${labels.works[work.type]}`)} />)}{!room.works.length && <p className="plumbing-inline-empty">{ru ? 'Добавьте комплект или отдельную работу.' : 'Adăugați un set sau o lucrare separată.'}</p>}</div></div>
  </article>;
}

function WorkRow({ work, locale, professional, onChange, onDelete }: { work: FinishingWork; locale: Locale; professional: boolean; onChange: (patch: Partial<FinishingWork>) => void; onDelete: () => void }) {
  const ru = locale === 'ru'; const labels = FINISHING_LABELS[locale]; const linear = work.type === 'baseboards' || work.type === 'slopes';
  const surfaces: FinishingSurface[] = linear ? ['linear'] : ['walls','floor','ceiling','other'];
  return <div className="plumbing-route finishing-work"><div className="plumbing-fixture-main"><strong>{labels.works[work.type]}</strong><small>{labels.surfaces[work.surface]}</small></div>{professional && <ToolkitSelect label={ru ? 'Поверхность' : 'Suprafață'} value={work.surface} options={surfaces.map((surface) => [surface, labels.surfaces[surface]])} onChange={(surface) => onChange({ surface: surface as FinishingSurface })} />}<label><span>{ru ? 'Объём' : 'Cantitate'}</span><div className="plumbing-unit-input"><input type="number" min="0" max="100000" step="0.01" value={work.quantity || ''} placeholder="0" onChange={(event) => onChange({ quantity: bounded(event.target.value, 100000) })} /><b>{linear ? 'м' : 'м²'}</b></div></label>{professional && <label><span>{ru ? 'Примечание' : 'Notă'}</span><input value={work.note} maxLength={160} placeholder={ru ? 'Необязательно' : 'Opțional'} onChange={(event) => onChange({ note: event.target.value })} /></label>}<button type="button" className="plumbing-delete" title={ru ? 'Удалить работу' : 'Șterge lucrarea'} onClick={onDelete}><Trash2 size={16} /></button></div>;
}

function ToolkitSelect({ label, value, options, onChange }: { label: string; value: string; options: Array<readonly [string,string]>; onChange: (value: string) => void }) { return <SelectField className="plumbing-toolkit-select" label={label} value={value} options={options.map(([key, text]) => ({ value: key, label: text }))} onChange={onChange} />; }
function NumberInput({ label, value, max, step = 1, onChange }: { label: string; value: number; max: number; step?: number; onChange: (value: number) => void }) { return <label><span>{label}</span><input type="number" min="0" max={max} step={step} value={value || ''} placeholder="0" onChange={(event) => onChange(bounded(event.target.value, max))} /></label>; }
function MoneyInput({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) { return <label><span>{label}</span><div className="plumbing-unit-input"><input type="number" min="0" max="100000000" step="0.01" value={value || ''} placeholder="0" onChange={(event) => onChange(bounded(event.target.value, 100000000))} /><b>MDL</b></div></label>; }
function bounded(raw: string, max: number): number { const value = Number(raw); return Number.isFinite(value) ? round(Math.max(0, Math.min(max, value))) : 0; }
function round(value: number): number { return Math.round(value * 100) / 100; }
function num(value: unknown): number { return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0; }
