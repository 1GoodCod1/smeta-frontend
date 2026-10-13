import { Bolt, Cable, Copy, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { Locale } from '../types';
import { SelectField } from './SelectField';
import {
  ELECTRICAL_LABELS, createElectricalCircuit, createElectricalDevice, electricalId, electricalModules,
  getElectricalProject, type ElectricalCircuit, type ElectricalDeviceType, type ElectricalProject,
  type ElectricalRoom, type ElectricalRoomType,
} from '../electrical';

type Props = { locale: Locale; diagnostic: Record<string, unknown>; onApplyDiagnostic: (value: Record<string, unknown>) => void };
type UndoState = { project: ElectricalProject; message: string } | null;

export function ElectricalToolkit({ locale, diagnostic, onApplyDiagnostic }: Props) {
  const project = useMemo(() => getElectricalProject(diagnostic.electricalProject, locale, diagnostic), [diagnostic, locale]);
  const labels = ELECTRICAL_LABELS[locale];
  const ru = locale === 'ru';
  const [undo, setUndo] = useState<UndoState>(null);

  useEffect(() => {
    if (!diagnostic.electricalProject) onApplyDiagnostic({ ...diagnostic, electricalProject: project, enabledWorkModules: electricalModules(project) });
  }, [diagnostic, onApplyDiagnostic, project]);
  useEffect(() => {
    if (!undo) return;
    const timer = window.setTimeout(() => setUndo(null), 10_000);
    return () => window.clearTimeout(timer);
  }, [undo]);

  const commit = (next: ElectricalProject) => onApplyDiagnostic({ ...diagnostic, electricalProject: next, enabledWorkModules: electricalModules(next) });
  const patch = (value: Partial<ElectricalProject>) => commit({ ...project, ...value });
  const withUndo = (next: ElectricalProject, message: string) => { setUndo({ project, message }); commit(next); };
  const deviceCount = project.rooms.reduce((sum, room) => sum + room.devices.reduce((inner, device) => inner + device.count, 0), 0);
  const cableLength = project.mode === 'professional' ? project.circuits.reduce((sum, circuit) => sum + circuit.lengthM, 0) : project.measuredCableLengthM;

  const addRoom = (type: ElectricalRoomType) => {
    const base = labels.rooms[type];
    const number = project.rooms.filter((room) => room.type === type).length + 1;
    commit({ ...project, rooms: [...project.rooms, { id: electricalId('room'), name: number > 1 ? `${base} ${number}` : base, type, devices: [] }] });
  };
  const updateRoom = (id: string, room: ElectricalRoom) => commit({ ...project, rooms: project.rooms.map((item) => item.id === id ? room : item) });
  const removeRoom = (room: ElectricalRoom) => withUndo({ ...project, rooms: project.rooms.filter((item) => item.id !== room.id), circuits: project.circuits.map((item) => item.roomId === room.id ? { ...item, roomId: '' } : item) }, `${ru ? 'Удалено' : 'Șters'}: ${room.name}`);
  const duplicateRoom = (room: ElectricalRoom) => commit({ ...project, rooms: [...project.rooms, { ...room, id: electricalId('room'), name: `${room.name} · ${ru ? 'копия' : 'copie'}`, devices: room.devices.map((item) => ({ ...item, id: electricalId('device') })) }] });

  return <section className="plumbing-toolkit electrical-toolkit">
    <div className="plumbing-intro electrical-intro">
      <div><span className="plumbing-intro-icon"><Bolt size={23} /></span><span><small>{ru ? 'Конструктор сметы' : 'Constructor deviz'}</small><h2>{ru ? 'Электрика по помещениям' : 'Electricitate pe încăperi'}</h2><p>{ru ? 'Точки, измеренные кабели и щит. Система не придумывает метры и сечения.' : 'Puncte, cabluri măsurate și tablou. Sistemul nu presupune metri sau secțiuni.'}</p></span></div>
      <div className="plumbing-mode" role="group" aria-label={ru ? 'Режим расчёта' : 'Mod de calcul'}>
        <button type="button" className={project.mode === 'simple' ? 'active' : ''} onClick={() => patch({ mode: 'simple' })}>{ru ? 'Lite · Просто' : 'Lite · Simplu'}</button>
        <button type="button" className={project.mode === 'professional' ? 'active' : ''} onClick={() => patch({ mode: 'professional' })}>{ru ? 'Pro · По линиям' : 'Pro · Pe circuite'}</button>
      </div>
    </div>

    <div className="plumbing-stats"><span><b>{project.rooms.length}</b>{ru ? 'помещений' : 'încăperi'}</span><span><b>{deviceCount}</b>{ru ? 'точек / приборов' : 'puncte / aparate'}</span><span><b>{Math.round(cableLength * 10) / 10}</b>{ru ? 'м кабеля' : 'm cablu'}</span></div>
    <p className="plumbing-lite-note">{project.mode === 'simple'
      ? (ru ? 'Lite: укажите реальные общие длины после замера. Выделенная линия не добавляет кабель автоматически.' : 'Lite: indicați lungimile totale măsurate. O linie dedicată nu adaugă automat cablu.')
      : (ru ? 'Pro: каждая линия задаётся отдельно. Фаза, сечение и защита должны быть подтверждены квалифицированным электриком.' : 'Pro: fiecare circuit se introduce separat. Faza, secțiunea și protecția trebuie confirmate de un electrician calificat.')}</p>

    <section className="plumbing-project-settings">
      <h3>{ru ? 'Объект и питание' : 'Obiect și alimentare'}</h3>
      <div className="plumbing-setting-grid">
        <ToolkitSelect label={ru ? 'Тип объекта' : 'Tip obiect'} value={project.objectType} options={ru ? [['apartment','Квартира'],['house','Частный дом'],['commercial','Коммерческое помещение']] : [['apartment','Apartament'],['house','Casă privată'],['commercial','Spațiu comercial']]} onChange={(objectType) => patch({ objectType: objectType as ElectricalProject['objectType'] })} />
        <ToolkitSelect label={ru ? 'Тип работ' : 'Tip lucrări'} value={project.workType} options={ru ? [['new','Новый монтаж'],['replacement','Замена проводки'],['repair','Ремонт / добавление']] : [['new','Instalație nouă'],['replacement','Înlocuirea instalației'],['repair','Reparație / extindere']]} onChange={(workType) => patch({ workType: workType as ElectricalProject['workType'] })} />
        <ToolkitSelect label={ru ? 'Граница работ' : 'Limita lucrărilor'} value={project.scope} options={ru ? [['internal','Только внутри объекта'],['new_connection','Новое подключение'],['power_increase','Увеличение мощности']] : [['internal','Doar în interior'],['new_connection','Racordare nouă'],['power_increase','Majorarea puterii']]} onChange={(scope) => patch({ scope: scope as ElectricalProject['scope'] })} />
        <ToolkitSelect label={ru ? 'Питание' : 'Alimentare'} value={project.supplyType} options={ru ? [['unknown','Не подтверждено'],['single_phase','Однофазное'],['three_phase','Трёхфазное']] : [['unknown','Neconfirmat'],['single_phase','Monofazat'],['three_phase','Trifazat']]} onChange={(supplyType) => patch({ supplyType: supplyType as ElectricalProject['supplyType'] })} />
        <label><span>{ru ? 'Населённый пункт' : 'Localitate'}</span><input maxLength={80} value={project.locality} onChange={(event) => patch({ locality: event.target.value })} /></label>
        <NumberInput label={ru ? 'Выезд за город, км' : 'Deplasare în afara orașului, km'} value={project.outsideCityKm} max={1000} onChange={(outsideCityKm) => patch({ outsideCityKm })} />
        <NumberInput label={ru ? 'Разрешённая мощность, кВт' : 'Putere contractată, kW'} value={project.contractedPowerKw} max={10000} step={0.1} onChange={(contractedPowerKw) => patch({ contractedPowerKw })} />
      </div>
      {project.scope !== 'internal' && <p className="electrical-safety-note">{ru ? 'Подключение или увеличение мощности оформляется отдельно по условиям оператора сети. Не включайте это в обычный внутренний монтаж без подтверждённых документов.' : 'Racordarea sau majorarea puterii se tratează separat conform condițiilor operatorului de rețea. Nu o includeți în montajul interior fără acte confirmate.'}</p>}
    </section>

    <div className="plumbing-zone-heading"><div><h3>{ru ? 'Помещения и точки' : 'Încăperi și puncte'}</h3><p>{ru ? 'Добавьте только то, что реально устанавливается.' : 'Adăugați doar ceea ce va fi instalat.'}</p></div><div className="plumbing-add-zone">{(Object.keys(labels.rooms) as ElectricalRoomType[]).map((type) => <button type="button" key={type} onClick={() => addRoom(type)}><Plus size={14} />{labels.rooms[type]}</button>)}</div></div>
    <div className="plumbing-zones">
      {project.rooms.map((room) => <RoomCard key={room.id} room={room} locale={locale} mode={project.mode} onChange={(next) => updateRoom(room.id, next)} onDelete={() => removeRoom(room)} onDuplicate={() => duplicateRoom(room)} onDeleteDevice={(next, message) => withUndo({ ...project, rooms: project.rooms.map((item) => item.id === room.id ? next : item) }, message)} />)}
      {!project.rooms.length && <div className="plumbing-empty"><Bolt size={30} /><strong>{ru ? 'Добавьте первое помещение' : 'Adăugați prima încăpere'}</strong></div>}
    </div>

    {project.mode === 'simple' ? <LiteMeasurements project={project} locale={locale} patch={patch} /> : <CircuitEditor project={project} locale={locale} commit={commit} withUndo={withUndo} />}

    <section className="plumbing-project-settings"><h3>{ru ? 'Щит и завершение' : 'Tablou și finalizare'}</h3><div className="plumbing-setting-grid">
      <NumberInput label={ru ? 'Количество щитов' : 'Număr tablouri'} value={project.panelCount} max={100} integer onChange={(panelCount) => patch({ panelCount })} />
      <NumberInput label={ru ? 'Модулей в щите всего' : 'Module în tablou, total'} value={project.panelModules} max={2000} integer onChange={(panelModules) => patch({ panelModules })} />
      <NumberInput label={ru ? 'Стабилизаторы' : 'Stabilizatoare'} value={project.stabilizerCount} max={100} integer onChange={(stabilizerCount) => patch({ stabilizerCount })} />
      <NumberInput label={ru ? 'Системы заземления' : 'Sisteme de împământare'} value={project.groundingCount} max={100} integer onChange={(groundingCount) => patch({ groundingCount })} />
    </div></section>
    <section className="plumbing-tests">
      <CheckBox checked={project.includeTesting} title={ru ? 'Измерения, тест УЗО и сдача' : 'Măsurători, test RCD și predare'} text={ru ? 'Добавляет отдельную позицию проверки.' : 'Adaugă o poziție separată de verificare.'} onChange={(includeTesting) => patch({ includeTesting })} />
      <CheckBox checked={project.includeDocumentation} title={ru ? 'Схема и документация' : 'Schemă și documentație'} text={ru ? 'Добавляет проектирование схемы отдельной позицией.' : 'Adaugă proiectarea schemei ca poziție separată.'} onChange={(includeDocumentation) => patch({ includeDocumentation })} />
    </section>
    {undo && <div className="plumbing-undo" role="status"><span>{undo.message}</span><button type="button" onClick={() => { commit(undo.project); setUndo(null); }}><RotateCcw size={15} />{ru ? 'Вернуть' : 'Restabilește'}</button></div>}
  </section>;
}

function RoomCard({ room, locale, mode, onChange, onDelete, onDuplicate, onDeleteDevice }: { room: ElectricalRoom; locale: Locale; mode: ElectricalProject['mode']; onChange: (room: ElectricalRoom) => void; onDelete: () => void; onDuplicate: () => void; onDeleteDevice: (room: ElectricalRoom, message: string) => void }) {
  const ru = locale === 'ru'; const labels = ELECTRICAL_LABELS[locale];
  const [deviceType, setDeviceType] = useState<ElectricalDeviceType>('socket');
  const update = (id: string, value: Partial<ElectricalRoom['devices'][number]>) => onChange({ ...room, devices: room.devices.map((item) => item.id === id ? { ...item, ...value } : item) });
  return <article className="plumbing-zone-card"><header><input aria-label={ru ? 'Название помещения' : 'Denumirea încăperii'} value={room.name} maxLength={80} onChange={(event) => onChange({ ...room, name: event.target.value })} /><span>{labels.rooms[room.type]}</span><button type="button" title={ru ? 'Дублировать' : 'Duplică'} onClick={onDuplicate}><Copy size={16} /></button><button type="button" title={ru ? 'Удалить помещение' : 'Șterge încăperea'} onClick={onDelete}><Trash2 size={16} /></button></header>
    <div className="plumbing-zone-block"><div className="plumbing-block-title"><span><Bolt size={16} />{ru ? 'Точки и оборудование' : 'Puncte și echipamente'}</span><div><SelectField className="plumbing-fixture-picker" label={ru ? 'Что добавить' : 'Ce adăugăm'} value={deviceType} options={(Object.keys(labels.devices) as ElectricalDeviceType[]).map((type) => ({ value: type, label: labels.devices[type] }))} onChange={(value) => setDeviceType(value as ElectricalDeviceType)} /><button type="button" onClick={() => onChange({ ...room, devices: [...room.devices, createElectricalDevice(deviceType)] })}><Plus size={14} />{ru ? 'Добавить' : 'Adaugă'}</button></div></div>
      <div className="plumbing-fixture-list">{room.devices.map((device) => <div className="plumbing-fixture electrical-device" key={device.id}><div className="plumbing-fixture-main"><strong>{labels.devices[device.type]}</strong><small>{device.dedicatedLine ? (ru ? 'Отдельная линия' : 'Linie dedicată') : (ru ? 'Общая группа' : 'Grup comun')}</small></div><div className="plumbing-count"><button type="button" onClick={() => update(device.id, { count: Math.max(1, device.count - 1) })}>−</button><input type="number" min="1" max="500" value={device.count} onChange={(event) => update(device.id, { count: Math.max(1, Math.round(bounded(event.target.value, 500))) })} /><button type="button" onClick={() => update(device.id, { count: Math.min(500, device.count + 1) })}>+</button></div><label><input type="checkbox" checked={device.includeInstallation} onChange={(event) => update(device.id, { includeInstallation: event.target.checked })} />{ru ? 'Монтаж' : 'Montaj'}</label><label><input type="checkbox" checked={device.dedicatedLine} onChange={(event) => update(device.id, { dedicatedLine: event.target.checked })} />{ru ? 'Отдельная линия' : 'Linie dedicată'}</label>{mode === 'professional' && <label className="electrical-power"><span>{ru ? 'кВт' : 'kW'}</span><input type="number" min="0" max="1000" step="0.1" value={device.powerKw || ''} placeholder="0" onChange={(event) => update(device.id, { powerKw: bounded(event.target.value, 1000) })} /></label>}<button type="button" className="plumbing-delete" title={ru ? 'Удалить' : 'Șterge'} onClick={() => onDeleteDevice({ ...room, devices: room.devices.filter((item) => item.id !== device.id) }, `${ru ? 'Удалено' : 'Șters'}: ${labels.devices[device.type]}`)}><Trash2 size={15} /></button></div>)}{!room.devices.length && <p className="plumbing-inline-empty">{ru ? 'Точек пока нет.' : 'Nu sunt puncte adăugate.'}</p>}</div>
    </div></article>;
}

function LiteMeasurements({ project, locale, patch }: { project: ElectricalProject; locale: Locale; patch: (value: Partial<ElectricalProject>) => void }) {
  const ru = locale === 'ru';
  return <section className="plumbing-project-settings"><h3>{ru ? 'Измеренные объёмы' : 'Cantități măsurate'}</h3><p className="electrical-section-help">{ru ? 'Не знаете длину — оставьте 0 и уточните после выезда. Ничего не рассчитывается по числу розеток автоматически.' : 'Dacă lungimea nu este cunoscută, lăsați 0 și confirmați după vizită. Nimic nu se calculează automat din numărul prizelor.'}</p><div className="plumbing-setting-grid"><NumberInput label={ru ? 'Кабель, всего м' : 'Cablu, total m'} value={project.measuredCableLengthM} max={20000} step={0.1} onChange={(measuredCableLengthM) => patch({ measuredCableLengthM })} /><NumberInput label={ru ? 'Штробление, м' : 'Ștrobire, m'} value={project.measuredChasingLengthM} max={20000} step={0.1} onChange={(measuredChasingLengthM) => patch({ measuredChasingLengthM })} /><NumberInput label={ru ? 'Демонтаж старого кабеля, м' : 'Demontare cablu vechi, m'} value={project.demolitionLengthM} max={20000} step={0.1} onChange={(demolitionLengthM) => patch({ demolitionLengthM })} /><NumberInput label={ru ? 'Сквозные отверстия, шт.' : 'Găuri traversante, buc.'} value={project.coreDrillingCount} max={1000} integer onChange={(coreDrillingCount) => patch({ coreDrillingCount })} /></div></section>;
}

function CircuitEditor({ project, locale, commit, withUndo }: { project: ElectricalProject; locale: Locale; commit: (value: ElectricalProject) => void; withUndo: (value: ElectricalProject, message: string) => void }) {
  const ru = locale === 'ru';
  const update = (id: string, value: Partial<ElectricalCircuit>) => commit({ ...project, circuits: project.circuits.map((item) => item.id === id ? { ...item, ...value } : item) });
  return <section className="plumbing-project-settings electrical-circuits"><div className="electrical-section-title"><div><h3>{ru ? 'Линии и кабели' : 'Circuite și cabluri'}</h3><p>{ru ? 'Сечение и защиту не подбираем автоматически — внесите данные проекта.' : 'Secțiunea și protecția nu sunt alese automat — introduceți datele proiectului.'}</p></div><button type="button" onClick={() => commit({ ...project, circuits: [...project.circuits, createElectricalCircuit(project.rooms[0]?.id)] })}><Plus size={14} />{ru ? 'Добавить линию' : 'Adaugă circuit'}</button></div>
    <div className="plumbing-route-list">{project.circuits.map((circuit) => <div className="plumbing-route electrical-circuit" key={circuit.id}><label><span>{ru ? 'Название линии' : 'Denumire circuit'}</span><input value={circuit.name} maxLength={80} onChange={(event) => update(circuit.id, { name: event.target.value })} /></label><ToolkitSelect label={ru ? 'Помещение' : 'Încăpere'} value={circuit.roomId} options={[['', ru ? 'Общая / не выбрано' : 'General / neales'], ...project.rooms.map((room) => [room.id, room.name] as const)]} onChange={(roomId) => update(circuit.id, { roomId })} /><ToolkitSelect label={ru ? 'Назначение' : 'Destinație'} value={circuit.purpose} options={ru ? [['sockets','Розетки'],['lighting','Освещение'],['dedicated','Выделенная линия'],['other','Другое']] : [['sockets','Prize'],['lighting','Iluminat'],['dedicated','Linie dedicată'],['other','Altul']]} onChange={(purpose) => update(circuit.id, { purpose: purpose as ElectricalCircuit['purpose'] })} /><ToolkitSelect label={ru ? 'Фаза' : 'Fază'} value={circuit.phase} options={[['unknown',ru ? 'Не подтверждена' : 'Neconfirmată'],['l1','L1'],['l2','L2'],['l3','L3'],['three_phase','3P']]} onChange={(phase) => update(circuit.id, { phase: phase as ElectricalCircuit['phase'] })} /><NumberInput label={ru ? 'Длина кабеля, м' : 'Lungime cablu, m'} value={circuit.lengthM} max={20000} step={0.1} onChange={(lengthM) => update(circuit.id, { lengthM })} /><label><span>{ru ? 'Марка кабеля' : 'Tip cablu'}</span><input value={circuit.cableType} placeholder={ru ? 'По проекту' : 'Conform proiectului'} maxLength={40} onChange={(event) => update(circuit.id, { cableType: event.target.value })} /></label><NumberInput label={ru ? 'Жил' : 'Conductoare'} value={circuit.cableCores} max={12} integer onChange={(cableCores) => update(circuit.id, { cableCores })} /><NumberInput label={ru ? 'Сечение, мм²' : 'Secțiune, mm²'} value={circuit.cableSectionMm2} max={300} step={0.1} onChange={(cableSectionMm2) => update(circuit.id, { cableSectionMm2 })} /><NumberInput label={ru ? 'Штробление, м' : 'Ștrobire, m'} value={circuit.chasingLengthM} max={20000} step={0.1} onChange={(chasingLengthM) => update(circuit.id, { chasingLengthM })} /><NumberInput label={ru ? 'Демонтаж, м' : 'Demontare, m'} value={circuit.demolitionLengthM} max={20000} step={0.1} onChange={(demolitionLengthM) => update(circuit.id, { demolitionLengthM })} /><div className="electrical-circuit-actions"><button type="button" title={ru ? 'Дублировать линию' : 'Duplică circuitul'} onClick={() => commit({ ...project, circuits: [...project.circuits, { ...circuit, id: electricalId('circuit'), name: `${circuit.name} · ${ru ? 'копия' : 'copie'}` }] })}><Copy size={16} /></button><button type="button" className="plumbing-delete" title={ru ? 'Удалить линию' : 'Șterge circuitul'} onClick={() => withUndo({ ...project, circuits: project.circuits.filter((item) => item.id !== circuit.id) }, `${ru ? 'Удалено' : 'Șters'}: ${circuit.name}`)}><Trash2 size={16} /></button></div></div>)}{!project.circuits.length && <div className="plumbing-empty"><Cable size={28} /><strong>{ru ? 'Добавьте первую измеренную линию' : 'Adăugați primul circuit măsurat'}</strong></div>}</div>
    <div className="electrical-core-drilling"><NumberInput label={ru ? 'Сквозные отверстия, шт.' : 'Găuri traversante, buc.'} value={project.coreDrillingCount} max={1000} integer onChange={(coreDrillingCount) => commit({ ...project, coreDrillingCount })} /></div>
  </section>;
}

function ToolkitSelect({ label, value, options, onChange }: { label: string; value: string; options: Array<readonly [string,string]>; onChange: (value: string) => void }) {
  return <SelectField className="plumbing-toolkit-select" label={label} value={value} options={options.map(([key, text]) => ({ value: key, label: text }))} onChange={onChange} />;
}
function NumberInput({ label, value, max, step = 1, integer, onChange }: { label: string; value: number; max: number; step?: number; integer?: boolean; onChange: (value: number) => void }) {
  return <label><span>{label}</span><input type="number" min="0" max={max} step={step} value={value || ''} placeholder="0" onChange={(event) => { const value = bounded(event.target.value, max); onChange(integer ? Math.round(value) : value); }} /></label>;
}
function CheckBox({ checked, title, text, onChange }: { checked: boolean; title: string; text: string; onChange: (value: boolean) => void }) {
  return <label><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} /><span><strong>{title}</strong><small>{text}</small></span></label>;
}
function bounded(raw: string, max: number): number { const value = Number(raw); return Number.isFinite(value) ? Math.max(0, Math.min(max, value)) : 0; }
