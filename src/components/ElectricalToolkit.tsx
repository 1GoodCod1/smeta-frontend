import { Bolt, Building2, Cable, Copy, FileOutput, ListChecks, Plus, Ruler, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { sectionReachBlock, type CompositionSection } from '../composition';
import {
  ELECTRICAL_LABELS, collectElectricalIssues, createElectricalCircuit, createElectricalDevice, electricalCableLengthM,
  electricalChasingLengthM, electricalDemolitionLengthM, electricalDeviceCount, electricalId, electricalModules,
  electricalSectionAdvanceBlock, getElectricalProject, type ElectricalCircuit, type ElectricalDeviceType,
  type ElectricalProject, type ElectricalRoom, type ElectricalRoomType,
} from '../electrical';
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
  { id: 2, icon: Ruler, ru: 'Помещения', ro: 'Încăperi' },
  { id: 3, icon: Cable, ru: 'Кабель', ro: 'Cablu' },
  { id: 4, icon: ListChecks, ru: 'Линии и щит', ro: 'Circuite și tablou' },
  { id: 5, icon: FileOutput, ru: 'Проверка', ro: 'Verificare' },
];

export function ElectricalToolkit({ locale, diagnostic, onApplyDiagnostic, section, onSectionChange, customItems, onCustomItems, result }: Props) {
  const project = getElectricalProject(diagnostic.electricalProject, locale, diagnostic);
  const labels = ELECTRICAL_LABELS[locale];
  const ru = locale === 'ru';
  const step = section;
  const [selectedId, setSelectedId] = useState(project.rooms[0]?.id ?? '');
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [sectionBlockMessage, setSectionBlockMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!diagnostic.electricalProject) {
      onApplyDiagnostic({ ...diagnostic, electricalProject: project, enabledWorkModules: electricalModules(project) });
    }
  }, [diagnostic, onApplyDiagnostic, project]);
  useEffect(() => {
    if (!project.rooms.some((room) => room.id === selectedId)) setSelectedId(project.rooms[0]?.id ?? '');
  }, [project.rooms, selectedId]);

  const commit = (next: ElectricalProject) => onApplyDiagnostic({
    ...diagnostic,
    electricalProject: next,
    enabledWorkModules: electricalModules(next),
  });
  const patch = (value: Partial<ElectricalProject>) => commit({ ...project, ...value });
  const updateRoom = (id: string, room: ElectricalRoom) => commit({ ...project, rooms: project.rooms.map((item) => item.id === id ? room : item) });
  const selected = project.rooms.find((room) => room.id === selectedId) ?? project.rooms[0];
  const issues = collectElectricalIssues(project, ru);
  const cableM = round1(electricalCableLengthM(project));

  const goToSection = (target: CompositionSection) => {
    if (target === step) return;
    const block = sectionReachBlock(step, target, (current) => electricalSectionAdvanceBlock(project, current, ru));
    if (block) {
      setSectionBlockMessage(block);
      return;
    }
    setSectionBlockMessage(null);
    onSectionChange(target);
  };

  const addRoom = (type: ElectricalRoomType) => {
    const base = labels.rooms[type];
    const number = project.rooms.filter((room) => room.type === type).length + 1;
    const room: ElectricalRoom = { id: electricalId('room'), name: number > 1 ? `${base} ${number}` : base, type, devices: [] };
    commit({ ...project, rooms: [...project.rooms, room] });
    setSelectedId(room.id);
  };

  const duplicateRoom = (room: ElectricalRoom) => {
    const id = electricalId('room');
    commit({
      ...project,
      rooms: [...project.rooms, { ...room, id, name: `${room.name} · ${ru ? 'копия' : 'copie'}`, devices: room.devices.map((item) => ({ ...item, id: electricalId('device') })) }],
    });
    setSelectedId(id);
  };

  return (
    <ToolkitSheet className="electrical-sheet">
      <ToolkitTabs
        locale={locale}
        tabs={STEP_COPY}
        step={step}
        issues={issues}
        blockMessage={sectionBlockMessage}
        reachBlock={(target) => sectionReachBlock(step, target, (current) => electricalSectionAdvanceBlock(project, current, ru))}
        onSelect={goToSection}
        onBlocked={setSectionBlockMessage}
      />

      {step >= 2 && step <= 4 && (
        <ToolkitTotalsBar>
          <ToolkitTotal value={project.rooms.length} label={ru ? 'помещений' : 'încăperi'} />
          <ToolkitTotal value={electricalDeviceCount(project)} label={ru ? 'точек' : 'puncte'} />
          <ToolkitTotal value={cableM} label={ru ? 'м кабеля' : 'm cablu'} accent />
        </ToolkitTotalsBar>
      )}

      <article className="facade-card">
        {step === 1 && (
          <div className="facade-fields">
            <ToolkitSelect label={ru ? 'Тип объекта' : 'Tip obiect'} value={project.objectType} options={ru ? [['apartment', 'Квартира'], ['house', 'Частный дом'], ['commercial', 'Коммерческое помещение']] : [['apartment', 'Apartament'], ['house', 'Casă privată'], ['commercial', 'Spațiu comercial']]} onChange={(objectType) => patch({ objectType: objectType as ElectricalProject['objectType'] })} />
            <ToolkitSelect label={ru ? 'Тип работ' : 'Tip lucrări'} value={project.workType} options={ru ? [['new', 'Новый монтаж'], ['replacement', 'Замена проводки'], ['repair', 'Ремонт / добавление']] : [['new', 'Instalație nouă'], ['replacement', 'Înlocuirea instalației'], ['repair', 'Reparație / extindere']]} onChange={(workType) => patch({ workType: workType as ElectricalProject['workType'] })} />
            <ToolkitSelect label={ru ? 'Граница работ' : 'Limita lucrărilor'} value={project.scope} options={ru ? [['internal', 'Только внутри объекта'], ['new_connection', 'Новое подключение'], ['power_increase', 'Увеличение мощности']] : [['internal', 'Doar în interior'], ['new_connection', 'Racordare nouă'], ['power_increase', 'Majorarea puterii']]} onChange={(scope) => patch({ scope: scope as ElectricalProject['scope'] })} />
            <ToolkitSelect label={ru ? 'Питание' : 'Alimentare'} value={project.supplyType} options={ru ? [['unknown', 'Не подтверждено'], ['single_phase', 'Однофазное'], ['three_phase', 'Трёхфазное']] : [['unknown', 'Neconfirmat'], ['single_phase', 'Monofazat'], ['three_phase', 'Trifazat']]} onChange={(supplyType) => patch({ supplyType: supplyType as ElectricalProject['supplyType'] })} />
            <label><span>{ru ? 'Населённый пункт' : 'Localitate'}</span><input maxLength={80} value={project.locality} onChange={(event) => patch({ locality: event.target.value })} /></label>
            <NumberInput label={ru ? 'Выезд за город, км' : 'Deplasare în afara orașului, km'} value={project.outsideCityKm} max={1000} onChange={(outsideCityKm) => patch({ outsideCityKm })} />
            <NumberInput label={ru ? 'Разрешённая мощность, кВт' : 'Putere contractată, kW'} value={project.contractedPowerKw} max={10000} step={0.1} onChange={(contractedPowerKw) => patch({ contractedPowerKw })} />
            {project.scope !== 'internal' && <p className="electrical-safety-note">{ru ? 'Подключение или увеличение мощности оформляется отдельно по условиям оператора сети.' : 'Racordarea sau majorarea puterii se tratează separat conform condițiilor operatorului de rețea.'}</p>}
          </div>
        )}

        {step === 2 && (
          <div className="facade-master">
            <aside className="facade-zone-list">
              {project.rooms.map((room, index) => (
                <div key={room.id} className={`facade-zone-row ${room.id === selected?.id ? 'active' : ''}`}>
                  <button type="button" onClick={() => setSelectedId(room.id)}>
                    <b>{room.name}</b>
                    <small>{room.devices.reduce((sum, item) => sum + item.count, 0)} {ru ? 'точек' : 'puncte'} · {labels.rooms[room.type]}</small>
                  </button>
                  <span>
                    <button type="button" disabled={index === 0} onClick={() => patch({ rooms: move(project.rooms, index, index - 1) })} aria-label={ru ? 'Выше' : 'Mai sus'}>↑</button>
                    <button type="button" disabled={index === project.rooms.length - 1} onClick={() => patch({ rooms: move(project.rooms, index, index + 1) })} aria-label={ru ? 'Ниже' : 'Mai jos'}>↓</button>
                    <button type="button" onClick={() => duplicateRoom(room)} aria-label={ru ? 'Дублировать' : 'Duplică'}><Copy size={14} /></button>
                    <button type="button" onClick={() => setPendingDelete(room.id)} aria-label={ru ? 'Удалить' : 'Șterge'}><Trash2 size={14} /></button>
                  </span>
                </div>
              ))}
              <div className="plumbing-add-zone">
                {(Object.keys(labels.rooms) as ElectricalRoomType[]).map((type) => (
                  <button type="button" key={type} onClick={() => addRoom(type)}><Plus size={14} />{labels.rooms[type]}</button>
                ))}
              </div>
            </aside>
            <div className="facade-zone-editor">
              {selected ? (
                <RoomDevices room={selected} locale={locale} onChange={(room) => updateRoom(selected.id, room)} />
              ) : (
                <div className="plumbing-empty"><Bolt size={30} /><strong>{ru ? 'Добавьте первое помещение' : 'Adăugați prima încăpere'}</strong></div>
              )}
              {pendingDelete && (
                <div className="facade-confirm">
                  <strong>{ru ? `Удалить «${project.rooms.find((room) => room.id === pendingDelete)?.name ?? ''}»?` : `Ștergeți „${project.rooms.find((room) => room.id === pendingDelete)?.name ?? ''}”?`}</strong>
                  <span>
                    <button type="button" onClick={() => {
                      const room = project.rooms.find((item) => item.id === pendingDelete);
                      if (!room) return;
                      commit({
                        ...project,
                        rooms: project.rooms.filter((item) => item.id !== room.id),
                        circuits: project.circuits.map((item) => item.roomId === room.id ? { ...item, roomId: '' } : item),
                      });
                      setPendingDelete(null);
                    }}>{ru ? 'Удалить' : 'Șterge'}</button>
                    <button type="button" onClick={() => setPendingDelete(null)}>{ru ? 'Отмена' : 'Anulează'}</button>
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="facade-fields">
            <NumberInput label={ru ? 'Кабель, всего м' : 'Cablu, total m'} value={project.measuredCableLengthM} max={20000} step={0.1} onChange={(measuredCableLengthM) => patch({ measuredCableLengthM })} />
            <NumberInput label={ru ? 'Штробление, м' : 'Ștrobire, m'} value={project.measuredChasingLengthM} max={20000} step={0.1} onChange={(measuredChasingLengthM) => patch({ measuredChasingLengthM })} />
            <NumberInput label={ru ? 'Демонтаж старого кабеля, м' : 'Demontare cablu vechi, m'} value={project.demolitionLengthM} max={20000} step={0.1} onChange={(demolitionLengthM) => patch({ demolitionLengthM })} />
            <NumberInput label={ru ? 'Сквозные отверстия, шт.' : 'Găuri traversante, buc.'} value={project.coreDrillingCount} max={1000} integer onChange={(coreDrillingCount) => patch({ coreDrillingCount })} />
          </div>
        )}

        {step === 4 && (
          <>
            <CircuitList project={project} locale={locale} commit={commit} />
            <div className="facade-fields electrical-panel-fields">
              <NumberInput label={ru ? 'Количество щитов' : 'Număr tablouri'} value={project.panelCount} max={100} integer onChange={(panelCount) => patch({ panelCount })} />
              <NumberInput label={ru ? 'Модулей в щите всего' : 'Module în tablou, total'} value={project.panelModules} max={2000} integer onChange={(panelModules) => patch({ panelModules })} />
              <NumberInput label={ru ? 'Стабилизаторы' : 'Stabilizatoare'} value={project.stabilizerCount} max={100} integer onChange={(stabilizerCount) => patch({ stabilizerCount })} />
              <NumberInput label={ru ? 'Системы заземления' : 'Sisteme de împământare'} value={project.groundingCount} max={100} integer onChange={(groundingCount) => patch({ groundingCount })} />
            </div>
            <ToolkitExtrasBlock title={ru ? 'Завершение' : 'Finalizare'}>
              <ToolkitCheckOption checked={project.includeTesting} onChange={() => patch({ includeTesting: !project.includeTesting })} label={ru ? 'Измерения, тест УЗО и сдача' : 'Măsurători, test RCD și predare'} />
              <ToolkitCheckOption checked={project.includeDocumentation} onChange={() => patch({ includeDocumentation: !project.includeDocumentation })} label={ru ? 'Схема и документация' : 'Schemă și documentație'} />
            </ToolkitExtrasBlock>
            <CustomEstimateItems locale={locale} mode="structure" toolkitSection="works" items={customItems} onChange={onCustomItems} />
          </>
        )}

        {step === 5 && (
          <ElectricalReview locale={locale} project={project} result={result} onJump={goToSection} />
        )}
      </article>
    </ToolkitSheet>
  );
}

function RoomDevices({ room, locale, onChange }: { room: ElectricalRoom; locale: Locale; onChange: (room: ElectricalRoom) => void }) {
  const ru = locale === 'ru';
  const labels = ELECTRICAL_LABELS[locale];
  const [deviceType, setDeviceType] = useState<ElectricalDeviceType>('socket');
  const update = (id: string, value: Partial<ElectricalRoom['devices'][number]>) => onChange({ ...room, devices: room.devices.map((item) => item.id === id ? { ...item, ...value } : item) });
  return (
    <article className="plumbing-zone-card facade-zone">
      <header>
        <input aria-label={ru ? 'Название помещения' : 'Denumirea încăperii'} value={room.name} maxLength={80} onChange={(event) => onChange({ ...room, name: event.target.value })} />
        <span>{labels.rooms[room.type]}</span>
      </header>
      <div className="plumbing-zone-block">
        <ToolkitSelect label={ru ? 'Тип помещения' : 'Tip încăpere'} value={room.type} options={(Object.keys(labels.rooms) as ElectricalRoomType[]).map((type) => [type, labels.rooms[type]] as const)} onChange={(type) => onChange({ ...room, type: type as ElectricalRoomType })} />
        <div className="facade-add-work electrical-add-point">
          <SelectField className="plumbing-toolkit-select" label={ru ? 'Что добавить' : 'Ce adăugăm'} value={deviceType} options={(Object.keys(labels.devices) as ElectricalDeviceType[]).map((type) => ({ value: type, label: labels.devices[type] }))} onChange={(value) => setDeviceType(value as ElectricalDeviceType)} />
          <button type="button" onClick={() => onChange({ ...room, devices: [...room.devices, createElectricalDevice(deviceType)] })}><Plus size={14} />{ru ? 'Добавить' : 'Adaugă'}</button>
        </div>
        <div className="facade-table electrical-points">
          {room.devices.map((device) => (
            <div className="facade-line electrical-point" key={device.id}>
              <div className="facade-line-title">
                <strong>{labels.devices[device.type]}</strong>
                <small>{device.dedicatedLine ? (ru ? 'Отдельная линия' : 'Linie dedicată') : (ru ? 'Общая группа' : 'Grup comun')}</small>
              </div>
              <label className="finishing-line-field">
                <span className="finishing-line-label">{ru ? 'Количество' : 'Cantitate'}</span>
                <span className="plumbing-count">
                  <button type="button" onClick={() => update(device.id, { count: Math.max(1, device.count - 1) })}>−</button>
                  <input aria-label={ru ? 'Количество' : 'Cantitate'} type="number" min="1" max="500" value={device.count} onChange={(event) => update(device.id, { count: Math.max(1, Math.round(bounded(event.target.value, 500))) })} />
                  <button type="button" onClick={() => update(device.id, { count: Math.min(500, device.count + 1) })}>+</button>
                </span>
              </label>
              <div className="electrical-point-options">
                <label className="electrical-point-check">
                  <input type="checkbox" checked={device.includeInstallation} onChange={(event) => update(device.id, { includeInstallation: event.target.checked })} />
                  <span>{ru ? 'Монтаж' : 'Montaj'}</span>
                </label>
                <label className="electrical-point-check">
                  <input type="checkbox" checked={device.dedicatedLine} onChange={(event) => update(device.id, { dedicatedLine: event.target.checked })} />
                  <span>{ru ? 'Отдельная линия' : 'Linie dedicată'}</span>
                </label>
              </div>
              <label className="finishing-line-field">
                <span className="finishing-line-label">{ru ? 'Мощность, кВт' : 'Putere, kW'}</span>
                <span className="facade-qty">
                  <input aria-label={ru ? 'Мощность, кВт' : 'Putere, kW'} type="number" min="0" max="1000" step="0.1" value={device.powerKw || ''} placeholder="0" onChange={(event) => update(device.id, { powerKw: bounded(event.target.value, 1000) })} />
                  <b>кВт</b>
                </span>
              </label>
              <button type="button" className="facade-icon-button" aria-label={ru ? 'Удалить' : 'Șterge'} onClick={() => onChange({ ...room, devices: room.devices.filter((item) => item.id !== device.id) })}><Trash2 size={14} /></button>
            </div>
          ))}
          {!room.devices.length && <p className="plumbing-inline-empty">{ru ? 'Точек пока нет.' : 'Nu sunt puncte adăugate.'}</p>}
        </div>
      </div>
    </article>
  );
}

function CircuitList({ project, locale, commit }: { project: ElectricalProject; locale: Locale; commit: (next: ElectricalProject) => void }) {
  const ru = locale === 'ru';
  const update = (id: string, value: Partial<ElectricalCircuit>) => commit({ ...project, circuits: project.circuits.map((item) => item.id === id ? { ...item, ...value } : item) });
  const add = () => {
    const circuit = createElectricalCircuit(project.rooms[0]?.id ?? '');
    const number = project.circuits.length + 1;
    circuit.name = ru ? `Линия ${number}` : `Circuit ${number}`;
    commit({ ...project, circuits: [...project.circuits, circuit] });
  };
  return (
    <section className="electrical-circuits">
      <div className="electrical-section-title">
        <div>
          <h3>{ru ? 'Линии и кабели' : 'Circuite și cabluri'}</h3>
        </div>
        <button type="button" onClick={add}><Plus size={14} />{ru ? 'Добавить линию' : 'Adaugă circuit'}</button>
      </div>
      <div className="electrical-lines">
        {project.circuits.map((circuit) => (
          <article className="electrical-line" key={circuit.id}>
            <header>
              <input aria-label={ru ? 'Название линии' : 'Denumire circuit'} value={circuit.name} maxLength={80} onChange={(event) => update(circuit.id, { name: event.target.value })} />
              <button type="button" aria-label={ru ? 'Дублировать' : 'Duplică'} onClick={() => commit({ ...project, circuits: [...project.circuits, { ...circuit, id: electricalId('circuit'), name: `${circuit.name} · ${ru ? 'копия' : 'copie'}` }] })}><Copy size={14} /></button>
              <button type="button" aria-label={ru ? 'Удалить' : 'Șterge'} onClick={() => commit({ ...project, circuits: project.circuits.filter((item) => item.id !== circuit.id) })}><Trash2 size={14} /></button>
            </header>
            <div className="facade-fields">
              <ToolkitSelect label={ru ? 'Помещение' : 'Încăpere'} value={circuit.roomId} options={[['', ru ? 'Общая / не выбрано' : 'General / neales'], ...project.rooms.map((room) => [room.id, room.name] as const)]} onChange={(roomId) => update(circuit.id, { roomId })} />
              <ToolkitSelect label={ru ? 'Назначение' : 'Destinație'} value={circuit.purpose} options={ru ? [['sockets', 'Розетки'], ['lighting', 'Освещение'], ['dedicated', 'Выделенная линия'], ['other', 'Другое']] : [['sockets', 'Prize'], ['lighting', 'Iluminat'], ['dedicated', 'Linie dedicată'], ['other', 'Altul']]} onChange={(purpose) => update(circuit.id, { purpose: purpose as ElectricalCircuit['purpose'] })} />
              <ToolkitSelect label={ru ? 'Фаза' : 'Fază'} value={circuit.phase} options={[['unknown', ru ? 'Не подтверждена' : 'Neconfirmată'], ['l1', 'L1'], ['l2', 'L2'], ['l3', 'L3'], ['three_phase', '3P']]} onChange={(phase) => update(circuit.id, { phase: phase as ElectricalCircuit['phase'] })} />
              <NumberInput label={ru ? 'Длина кабеля, м' : 'Lungime cablu, m'} value={circuit.lengthM} max={20000} step={0.1} onChange={(lengthM) => update(circuit.id, { lengthM })} />
              <label><span>{ru ? 'Марка кабеля' : 'Tip cablu'}</span><input value={circuit.cableType} placeholder={ru ? 'По проекту' : 'Conform proiectului'} maxLength={40} onChange={(event) => update(circuit.id, { cableType: event.target.value })} /></label>
              <NumberInput label={ru ? 'Жил' : 'Conductoare'} value={circuit.cableCores} max={12} integer onChange={(cableCores) => update(circuit.id, { cableCores })} />
              <NumberInput label={ru ? 'Сечение, мм²' : 'Secțiune, mm²'} value={circuit.cableSectionMm2} max={300} step={0.1} onChange={(cableSectionMm2) => update(circuit.id, { cableSectionMm2 })} />
              <NumberInput label={ru ? 'Штробление, м' : 'Ștrobire, m'} value={circuit.chasingLengthM} max={20000} step={0.1} onChange={(chasingLengthM) => update(circuit.id, { chasingLengthM })} />
              <NumberInput label={ru ? 'Демонтаж, м' : 'Demontare, m'} value={circuit.demolitionLengthM} max={20000} step={0.1} onChange={(demolitionLengthM) => update(circuit.id, { demolitionLengthM })} />
            </div>
          </article>
        ))}
        {!project.circuits.length && <div className="plumbing-empty"><Cable size={28} /><strong>{ru ? 'Линий пока нет.' : 'Nu sunt circuite.'}</strong></div>}
      </div>
    </section>
  );
}

function ElectricalReview({ locale, project, result, onJump }: { locale: Locale; project: ElectricalProject; result?: EstimateResult | null; onJump: (section: CompositionSection) => void }) {
  const ru = locale === 'ru';
  const labels = ELECTRICAL_LABELS[locale];
  const localIssues = collectElectricalIssues(project, ru);
  const apiIssues = (result?.warnings ?? []).map((warning) => ({
    level: warning.severity === 'warning' ? 'warning' as const : 'info' as const,
    text: warning.message,
    step: 5 as CompositionSection,
  }));
  const issues = [...localIssues, ...apiIssues];
  const objectLabel = ru
    ? ({ apartment: 'Квартира', house: 'Частный дом', commercial: 'Коммерческое помещение' } as const)[project.objectType]
    : ({ apartment: 'Apartament', house: 'Casă privată', commercial: 'Spațiu comercial' } as const)[project.objectType];
  const cableM = round1(electricalCableLengthM(project));
  const chasingM = round1(electricalChasingLengthM(project));
  const demolitionM = round1(electricalDemolitionLengthM(project));
  return (
    <div className="facade-review">
      <section>
        <h3>{ru ? 'Обзор' : 'Rezumat'}</h3>
        <div className="facade-metrics">
          <span><b>{objectLabel}</b><small>{project.locality}{project.outsideCityKm > 0 ? ` · ${project.outsideCityKm} km` : ''}</small></span>
          <span><b>{project.rooms.length}</b><small>{ru ? 'помещений' : 'încăperi'}</small></span>
          <span><b>{electricalDeviceCount(project)}</b><small>{ru ? 'точек' : 'puncte'}</small></span>
          <span><b>{cableM}</b><small>{ru ? 'м кабеля' : 'm cablu'}</small></span>
          <span><b>{project.panelCount}</b><small>{ru ? 'щитов' : 'tablouri'}</small></span>
        </div>
        <p className="finishing-calc-note">{ru ? 'Штробление' : 'Ștrobire'}: {chasingM} м · {ru ? 'Демонтаж' : 'Demontare'}: {demolitionM} м</p>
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
          {project.rooms.map((room) => (
            <div key={room.id} className="facade-line">
              <div className="facade-line-title">
                <strong>{room.name}</strong>
                <small>{labels.rooms[room.type]} · {room.devices.reduce((sum, device) => sum + device.count, 0)} {ru ? 'точек' : 'puncte'}</small>
              </div>
              <span className="facade-line-source">
                {room.devices.length
                  ? room.devices.map((device) => `${labels.devices[device.type]} × ${device.count}`).join(', ')
                  : (ru ? 'без точек' : 'fără puncte')}
              </span>
            </div>
          ))}
          {!project.rooms.length && <p className="plumbing-inline-empty">{ru ? 'Помещений нет.' : 'Nu sunt încăperi.'}</p>}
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
