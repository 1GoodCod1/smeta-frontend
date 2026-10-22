import { Building2, Copy, FileOutput, Layers3, ListChecks, Plus, Ruler, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { CustomEstimateItem, EstimateResult, Locale } from '../types';
import { displayUnit } from '../units';
import { CustomEstimateItems } from './CustomEstimateItems';
import { SelectField } from './SelectField';
import {
  FINISHING_LABELS, FINISHING_WORK_CATALOG, collectFinishingIssues, createFinishingRoom, createFinishingWork, finishingAggregateStats,
  finishingId, finishingModules, finishingRound, finishingSectionReachBlock, finishingSurfaces,
  FINISHING_PACKAGE_ROOMS, deriveFinishingRoomAreas, finishingPackagesForRoomTypes, getFinishingProject, suggestedFinishingQuantity, type FinishingIssue, type FinishingProject, type FinishingRoom,
  type FinishingRoomType, type FinishingSection, type FinishingSurface, type FinishingWorkType,
} from '../finishing';
import {
  ToolkitCheckOption, ToolkitExtrasBlock, ToolkitSheet,
  ToolkitTotal, ToolkitTotalsBar,
} from './toolkit/ToolkitLayout';
import { ToolkitTabs } from './toolkit/ToolkitTabs';

type Props = {
  locale: Locale;
  diagnostic: Record<string, unknown>;
  onApplyDiagnostic: (value: Record<string, unknown>) => void;
  section: FinishingSection;
  onSectionChange: (section: FinishingSection) => void;
  result?: EstimateResult | null;
  customItems: CustomEstimateItem[];
  onCustomItems: (items: CustomEstimateItem[]) => void;
};
type FinishingPackage = {
  key: string;
  ru: string;
  ro: string;
  items: Array<[FinishingWorkType, FinishingSurface]>;
  rooms?: readonly FinishingRoomType[];
};

const PACKAGE_GROUPS: Array<{ key: string; ru: string; ro: string; packages: FinishingPackage[] }> = [
  {
    key: 'walls',
    ru: 'Стены',
    ro: 'Pereți',
    packages: [
      { key: 'paint-walls', ru: 'Стены под покраску', ro: 'Pereți pentru vopsire', items: [['preparation', 'walls'], ['putty', 'walls'], ['paint', 'walls']] },
      { key: 'plaster-paint', ru: 'Штукатурка и покраска', ro: 'Tencuială și vopsire', items: [['preparation', 'walls'], ['plaster', 'walls'], ['putty', 'walls'], ['paint', 'walls']] },
      { key: 'wallpaper', ru: 'Стены под обои', ro: 'Pereți cu tapet', rooms: FINISHING_PACKAGE_ROOMS.wallpaper, items: [['preparation', 'walls'], ['putty', 'walls'], ['wallpaper', 'walls']] },
      { key: 'decorative', ru: 'Декоративная штукатурка', ro: 'Tencuială decorativă', rooms: FINISHING_PACKAGE_ROOMS.decorative, items: [['preparation', 'walls'], ['putty', 'walls'], ['decorative_plaster', 'walls']] },
      { key: 'partition', ru: 'Перегородка ГК с каркасом', ro: 'Perete GK cu schelet', items: [['partition', 'walls'], ['frame_profile', 'walls']] },
    ],
  },
  {
    key: 'wet',
    ru: 'Мокрые зоны',
    ro: 'Zone umede',
    packages: [
      { key: 'bathroom', ru: 'Санузел: гидроизоляция и плитка', ro: 'Baie: hidroizolație și placare', rooms: FINISHING_PACKAGE_ROOMS.bathroom, items: [['waterproofing', 'floor'], ['waterproofing', 'walls'], ['tile', 'floor'], ['tile', 'walls']] },
      { key: 'floor-tile', ru: 'Плитка пола с гидроизоляцией', ro: 'Gresie cu hidroizolație', rooms: FINISHING_PACKAGE_ROOMS['floor-tile'], items: [['waterproofing', 'floor'], ['tile', 'floor']] },
      { key: 'wall-tile', ru: 'Плитка на стенах', ro: 'Faianță pe pereți', rooms: FINISHING_PACKAGE_ROOMS['wall-tile'], items: [['preparation', 'walls'], ['tile', 'walls']] },
    ],
  },
  {
    key: 'gypsum',
    ru: 'Гипсокартон',
    ro: 'Gips-carton',
    packages: [
      { key: 'drywall-ceiling', ru: 'Потолок из ГК с каркасом', ro: 'Tavan GK cu schelet', items: [['drywall', 'ceiling'], ['frame_profile', 'ceiling'], ['joint_tape', 'ceiling'], ['ceiling_finish', 'ceiling']] },
      { key: 'drywall-walls', ru: 'Обшивка стен ГК с каркасом', ro: 'Placare pereți GK cu schelet', items: [['drywall', 'walls'], ['frame_profile', 'walls'], ['joint_tape', 'walls']] },
      { key: 'ceiling-paint', ru: 'Шпаклёвка и покраска потолка', ro: 'Glet și vopsire tavan', items: [['ceiling_finish', 'ceiling']] },
      { key: 'stretch', ru: 'Натяжной потолок', ro: 'Tavan tensionat', rooms: FINISHING_PACKAGE_ROOMS.stretch, items: [['stretch_ceiling', 'ceiling']] },
    ],
  },
  {
    key: 'floor',
    ru: 'Пол',
    ro: 'Pardoseală',
    packages: [
      { key: 'screed-laminate', ru: 'Стяжка, ламинат и плинтус', ro: 'Șapă, laminat și plinte', rooms: FINISHING_PACKAGE_ROOMS['screed-laminate'], items: [['screed', 'floor'], ['flooring', 'floor'], ['baseboards', 'linear']] },
      { key: 'laminate', ru: 'Ламинат и плинтус', ro: 'Laminat și plinte', rooms: FINISHING_PACKAGE_ROOMS.laminate, items: [['flooring', 'floor'], ['baseboards', 'linear']] },
      { key: 'parquet', ru: 'Паркет и плинтус', ro: 'Parchet și plinte', rooms: FINISHING_PACKAGE_ROOMS.parquet, items: [['parquet', 'floor'], ['baseboards', 'linear']] },
    ],
  },
  {
    key: 'details',
    ru: 'Детали',
    ro: 'Detalii',
    packages: [
      { key: 'joint-tape', ru: 'Бандаж швов ГК', ro: 'Bandă rosturi GK', items: [['joint_tape', 'ceiling']] },
      { key: 'frame-profile', ru: 'Профили каркаса', ro: 'Profile de schelet', items: [['frame_profile', 'ceiling']] },
      { key: 'slopes', ru: 'Откосы окон и дверей', ro: 'Glafuri și spaleți', items: [['slopes', 'linear']] },
      { key: 'demolition', ru: 'Демонтаж отделки стен', ro: 'Demontare finisaje pereți', items: [['demolition', 'walls']] },
      { key: 'cleaning', ru: 'Финальная уборка', ro: 'Curățenie finală', items: [['cleaning', 'floor']] },
    ],
  },
];

const FINISHING_GROUPS: Array<{ key: string; ru: string; ro: string; types: FinishingWorkType[] }> = [
  { key: 'demo', ru: 'Демонтаж', ro: 'Demontare', types: ['demolition'] },
  { key: 'prep', ru: 'Подготовка и выравнивание', ro: 'Pregătire și nivelare', types: ['preparation', 'plaster', 'putty', 'waterproofing'] },
  { key: 'walls', ru: 'Стены', ro: 'Pereți', types: ['paint', 'decorative_plaster', 'wallpaper', 'partition'] },
  { key: 'tile', ru: 'Плитка', ro: 'Gresie / faianță', types: ['tile'] },
  { key: 'ceiling', ru: 'Потолок', ro: 'Tavan', types: ['ceiling_finish', 'drywall', 'stretch_ceiling'] },
  { key: 'floor', ru: 'Пол', ro: 'Pardoseală', types: ['screed', 'flooring', 'parquet', 'cleaning'] },
  { key: 'linear', ru: 'Детали', ro: 'Detalii', types: ['baseboards', 'slopes', 'joint_tape', 'frame_profile'] },
];

const STEP_COPY: Array<{ id: FinishingSection; icon: typeof Building2; ru: string; ro: string }> = [
  { id: 1, icon: Building2, ru: 'Объект', ro: 'Obiect' },
  { id: 2, icon: Ruler, ru: 'Помещения', ro: 'Încăperi' },
  { id: 3, icon: Layers3, ru: 'Комплекты', ro: 'Seturi' },
  { id: 4, icon: ListChecks, ru: 'Работы', ro: 'Lucrări' },
  { id: 5, icon: FileOutput, ru: 'Проверка', ro: 'Verificare' },
];

export function FinishingToolkit({ locale, diagnostic, onApplyDiagnostic, section, onSectionChange, result, customItems, onCustomItems }: Props) {
  const project = useMemo(() => getFinishingProject(diagnostic.finishingProject, locale, diagnostic), [diagnostic, locale]);
  const labels = FINISHING_LABELS[locale];
  const ru = locale === 'ru';
  const step = section;
  const setStep = onSectionChange;
  const [selectedId, setSelectedId] = useState(project.rooms[0]?.id ?? '');
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [applyScope, setApplyScope] = useState<'current' | 'selected' | 'all'>('current');
  const [picked, setPicked] = useState<string[]>([]);
  const [sectionBlockMessage, setSectionBlockMessage] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<string[]>([]);

  useEffect(() => {
    if (!diagnostic.finishingProject) {
      onApplyDiagnostic({ ...diagnostic, finishingProject: { ...project, mode: 'professional' }, enabledWorkModules: finishingModules(project) });
    }
  }, [diagnostic, onApplyDiagnostic, project]);
  useEffect(() => {
    if (!project.rooms.some((room) => room.id === selectedId)) setSelectedId(project.rooms[0]?.id ?? '');
  }, [project.rooms, selectedId]);
  const commit = (next: FinishingProject, extra: Record<string, unknown> = {}) => {
    const normalized = { ...next, mode: 'professional' as const };
    onApplyDiagnostic({ ...diagnostic, ...extra, finishingProject: normalized, enabledWorkModules: finishingModules(normalized) });
  };
  const patch = (value: Partial<FinishingProject>) => commit({ ...project, ...value });
  const updateRoom = (id: string, room: FinishingRoom) => commit({ ...project, rooms: project.rooms.map((item) => item.id === id ? room : item) });
  const stats = useMemo(() => finishingAggregateStats(project), [project]);
  const issues = collectFinishingIssues(project, ru);
  const selected = project.rooms.find((room) => room.id === selectedId) ?? project.rooms[0];

  const goToSection = (target: FinishingSection) => {
    if (target === step) return;
    const block = finishingSectionReachBlock(project, step, target, ru);
    if (block) {
      setSectionBlockMessage(block);
      return;
    }
    setSectionBlockMessage(null);
    setStep(target);
  };

  const addRoom = (type: FinishingRoomType) => {
    const number = project.rooms.filter((room) => room.type === type).length + 1;
    const base = labels.rooms[type];
    const room = createFinishingRoom(type, locale, number > 1 ? `${base} ${number}` : base);
    commit({ ...project, rooms: [...project.rooms, room] });
    setSelectedId(room.id);
  };

  const duplicateRoom = (room: FinishingRoom) => {
    const id = finishingId('room');
    commit({
      ...project,
      rooms: [...project.rooms, {
        ...room,
        id,
        name: `${room.name} · ${ru ? 'копия' : 'copie'}`,
        works: room.works.map((work) => ({ ...work, id: finishingId('work') })),
      }],
    });
    setSelectedId(id);
  };

  const targets = () => {
    if (applyScope === 'all') return project.rooms;
    if (applyScope === 'selected') return project.rooms.filter((room) => picked.includes(room.id));
    return selected ? [selected] : [];
  };
  const scopeRooms = targets();
  const packageGroups = PACKAGE_GROUPS.map((group) => ({
    ...group,
    packages: finishingPackagesForRoomTypes(group.packages, scopeRooms.map((room) => room.type)),
  })).filter((group) => group.packages.length > 0);

  const isPackageApplied = (items: Array<[FinishingWorkType, FinishingSurface]>) => {
    const scope = targets();
    if (!scope.length) return false;
    return scope.every((room) => roomHasPackage(room, items));
  };

  const togglePackage = (pkg: FinishingPackage) => {
    const scope = targets();
    if (!scope.length) return;
    const ids = new Set(scope.map((room) => room.id));
    const applied = isPackageApplied(pkg.items);
    const rooms = project.rooms.map((room) => {
      if (!ids.has(room.id)) return room;
      if (applied) return removePackageFromRoom(room, pkg.items);
      return applyPackageToRoom(room, pkg.items).room;
    });
    if (rooms.every((room, index) => room === project.rooms[index])) return;
    commit({ ...project, rooms });
  };

  return (
    <ToolkitSheet className="finishing-sheet">
      <ToolkitTabs
        locale={locale}
        tabs={STEP_COPY}
        step={step}
        issues={issues}
        blockMessage={sectionBlockMessage}
        reachBlock={(target) => finishingSectionReachBlock(project, step, target, ru)}
        onSelect={goToSection}
        onBlocked={setSectionBlockMessage}
      />

      {step >= 2 && step <= 4 && (
        <ToolkitTotalsBar>
          <ToolkitTotal value={stats.rooms} label={ru ? 'помещений' : 'încăperi'} />
          <ToolkitTotal value={stats.works} label={ru ? 'позиций' : 'poziții'} />
          <ToolkitTotal value={stats.floorM2} label={`${displayUnit('m2', locale)} ${ru ? 'пола' : 'pardoseală'}`} accent />
        </ToolkitTotalsBar>
      )}

      <article className="facade-card">
        {step === 1 && (
          <div className="facade-fields">
            <ToolkitSelect
              label={ru ? 'Тип объекта' : 'Tip obiect'}
              value={project.objectType}
              options={ru ? [['apartment', 'Квартира'], ['house', 'Частный дом'], ['commercial', 'Коммерческое помещение']] : [['apartment', 'Apartament'], ['house', 'Casă privată'], ['commercial', 'Spațiu comercial']]}
              onChange={(objectType) => patch({ objectType: objectType as FinishingProject['objectType'] })}
            />
            <label><span>{ru ? 'Населённый пункт' : 'Localitate'}</span><input maxLength={80} value={project.locality} onChange={(event) => patch({ locality: event.target.value })} /></label>
          </div>
        )}

        {step === 2 && (
          <div className="facade-master">
            <aside className="facade-zone-list">
              {project.rooms.map((room, index) => (
                <div key={room.id} className={`facade-zone-row ${room.id === selected?.id ? 'active' : ''}`}>
                  <button type="button" onClick={() => setSelectedId(room.id)}>
                    <b>{room.name}</b>
                    <small>{finishingRound(room.floorAreaM2)} {displayUnit('m2', locale)} · {labels.rooms[room.type]}</small>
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
                {(Object.keys(labels.rooms) as FinishingRoomType[]).map((type) => (
                  <button type="button" key={type} onClick={() => addRoom(type)}><Plus size={14} />{labels.rooms[type]}</button>
                ))}
              </div>
            </aside>
            <div className="facade-zone-editor">
              {selected ? (
                <RoomMeasureEditor room={selected} locale={locale} onChange={(room) => updateRoom(selected.id, room)} />
              ) : (
                <div className="plumbing-empty">
                  <Building2 size={30} />
                  <strong>{ru ? 'Добавьте первое помещение' : 'Adăugați prima încăpere'}</strong>
                </div>
              )}
              {pendingDelete && (
                <DeleteNotice
                  locale={locale}
                  name={project.rooms.find((room) => room.id === pendingDelete)?.name ?? ''}
                  onCancel={() => setPendingDelete(null)}
                  onConfirm={() => {
                    const room = project.rooms.find((item) => item.id === pendingDelete);
                    if (!room) return;
                    commit({ ...project, rooms: project.rooms.filter((item) => item.id !== room.id) });
                    setPendingDelete(null);
                  }}
                />
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <section className="facade-system-step">
            <div className="plumbing-setting-grid">
              <ToolkitSelect
                label={ru ? 'Куда применить' : 'Unde se aplică'}
                value={applyScope}
                options={ru ? [['current', 'Текущее помещение'], ['selected', 'Выбранные'], ['all', 'Все помещения']] : [['current', 'Încăperea curentă'], ['selected', 'Selectate'], ['all', 'Toate încăperile']]}
                onChange={(value) => setApplyScope(value as 'current' | 'selected' | 'all')}
              />
            </div>
            {applyScope === 'selected' && (
              <ToolkitExtrasBlock className="facade-zone-pick" title={ru ? 'Отметьте помещения' : 'Selectați încăperile'}>
                {project.rooms.map((room) => (
                  <ToolkitCheckOption
                    key={room.id}
                    checked={picked.includes(room.id)}
                    onChange={() => setPicked((current) => (current.includes(room.id) ? current.filter((id) => id !== room.id) : [...current, room.id]))}
                    label={`${room.name} · ${labels.rooms[room.type]}`}
                  />
                ))}
              </ToolkitExtrasBlock>
            )}
            <div className="finishing-package-groups">
              {packageGroups.map((group) => (
                <section key={group.key}>
                  <h3>{ru ? group.ru : group.ro}</h3>
                  <div className="facade-systems">
                    {group.packages.map((pkg) => (
                      <button
                        type="button"
                        key={pkg.key}
                        className={isPackageApplied(pkg.items) ? 'active' : ''}
                        aria-pressed={isPackageApplied(pkg.items)}
                        disabled={!targets().length}
                        onClick={() => togglePackage(pkg)}
                      >
                        <b>{ru ? pkg.ru : pkg.ro}</b>
                        <span>{packageCaption(pkg.items, labels)}</span>
                      </button>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </section>
        )}

        {step === 4 && (
          project.rooms.length ? (
            <>
              <FinishingWorkComposition
                project={project}
                locale={locale}
                collapsed={collapsed}
                onToggle={(key) => setCollapsed((current) => (current.includes(key) ? current.filter((item) => item !== key) : [...current, key]))}
                onRoom={updateRoom}
                onDeleteWork={(room) => commit({ ...project, rooms: project.rooms.map((item) => item.id === room.id ? room : item) })}
              />
              <CustomEstimateItems
                locale={locale}
                mode="structure"
                toolkitSection="works"
                items={customItems}
                onChange={onCustomItems}
              />
            </>
          ) : (
            <div className="plumbing-empty">
              <Layers3 size={30} />
              <strong>{ru ? 'Сначала добавьте помещения' : 'Mai întâi adăugați încăperile'}</strong>
            </div>
          )
        )}

        {step === 5 && (
          <FinishingReview
            locale={locale}
            project={project}
            stats={stats}
            issues={issues}
            result={result}
            diagnostic={diagnostic}
            onJump={goToSection}
          />
        )}
      </article>

    </ToolkitSheet>
  );
}

function RoomMeasureEditor({ room, locale, onChange }: { room: FinishingRoom; locale: Locale; onChange: (room: FinishingRoom) => void }) {
  const ru = locale === 'ru';
  const labels = FINISHING_LABELS[locale];
  const fromDimensions = (patch: Partial<FinishingRoom>) =>
    deriveFinishingRoomAreas({ ...room, ...patch });
  return (
    <article className="plumbing-zone-card facade-zone">
      <header>
        <input aria-label={ru ? 'Название помещения' : 'Denumirea încăperii'} value={room.name} maxLength={80} onChange={(event) => onChange({ ...room, name: event.target.value })} />
        <span>{labels.rooms[room.type]}</span>
      </header>
      <div className="plumbing-zone-block">
        <div className="plumbing-block-title">
          <span>{ru ? 'Измерения' : 'Măsurări'}</span>
        </div>
        <ToolkitSelect
          label={ru ? 'Тип помещения' : 'Tip încăpere'}
          value={room.type}
          options={(Object.keys(labels.rooms) as FinishingRoomType[]).map((type) => [type, labels.rooms[type]] as const)}
          onChange={(type) => onChange({ ...room, type: type as FinishingRoomType })}
        />
        <div className="finishing-measure-grid">
          <NumberInput label={ru ? 'Длина, м' : 'Lungime, m'} value={room.lengthM} max={1000} step={0.01} onChange={(lengthM) => onChange(fromDimensions({ lengthM }))} />
          <NumberInput label={ru ? 'Ширина, м' : 'Lățime, m'} value={room.widthM} max={1000} step={0.01} onChange={(widthM) => onChange(fromDimensions({ widthM }))} />
          <NumberInput label={ru ? 'Высота, м' : 'Înălțime, m'} value={room.heightM} max={100} step={0.01} onChange={(heightM) => onChange(fromDimensions({ heightM }))} />
          <NumberInput label={ru ? 'Окна и двери, м²' : 'Goluri ferestre/uși, m²'} value={room.openingsAreaM2} max={10000} step={0.01} onChange={(openingsAreaM2) => onChange(fromDimensions({ openingsAreaM2 }))} />
        </div>
        <div className="finishing-surface-grid">
          <NumberInput label={ru ? 'Стены, м²' : 'Pereți, m²'} value={room.wallAreaM2} max={100000} step={0.01} onChange={(wallAreaM2) => onChange({ ...room, wallAreaM2 })} />
          <NumberInput label={ru ? 'Пол, м²' : 'Pardoseală, m²'} value={room.floorAreaM2} max={100000} step={0.01} onChange={(floorAreaM2) => onChange({ ...room, floorAreaM2 })} />
          <NumberInput label={ru ? 'Потолок, м²' : 'Tavan, m²'} value={room.ceilingAreaM2} max={100000} step={0.01} onChange={(ceilingAreaM2) => onChange({ ...room, ceilingAreaM2 })} />
          <NumberInput label={ru ? 'Периметр, м' : 'Perimetru, m'} value={room.perimeterM} max={100000} step={0.01} onChange={(perimeterM) => onChange({ ...room, perimeterM })} />
        </div>
        {room.lengthM > 0 && room.widthM > 0 && (
          <p className="finishing-calc-note">
            {ru
              ? 'Площади и периметр считаются из длины и ширины. Ручная правка сбрасывается, если снова изменить размеры.'
              : 'Suprafețele și perimetrul se calculează din lungime și lățime. O corectare manuală se pierde dacă schimbați din nou dimensiunile.'}
          </p>
        )}
      </div>
    </article>
  );
}

function FinishingWorkComposition({ project, locale, collapsed, onToggle, onRoom, onDeleteWork }: {
  project: FinishingProject;
  locale: Locale;
  collapsed: string[];
  onToggle: (key: string) => void;
  onRoom: (id: string, room: FinishingRoom) => void;
  onDeleteWork: (room: FinishingRoom) => void;
}) {
  const ru = locale === 'ru';
  const labels = FINISHING_LABELS[locale];
  const rows = project.rooms.flatMap((room) => room.works.map((work) => ({ room, work })));

  return (
    <div className="facade-works">
      {FINISHING_GROUPS.map((group) => {
        const items = rows.filter((row) => group.types.includes(row.work.type));
        if (!items.length) return null;
        const open = !collapsed.includes(group.key);
        return (
          <section key={group.key}>
            <button type="button" className="facade-group" onClick={() => onToggle(group.key)}>
              <b>{ru ? group.ru : group.ro}</b>
              <small>{items.length}</small>
            </button>
            {open && (
              <div className="facade-table">
                {items.map(({ room, work }) => {
                  const suggested = suggestedFinishingQuantity(room, work.type, work.surface);
                  const stale = suggested > 0 && finishingRound(suggested) !== finishingRound(work.quantity);
                  const surfaces = finishingSurfaces(work.type);
                  const surfaceOptions = surfaces.includes(work.surface) ? surfaces : [...surfaces, work.surface];
                  return (
                    <div key={work.id} className="facade-line finishing-line">
                      <div className="facade-line-title">
                        <strong>{labels.works[work.type]}</strong>
                        <small>{room.name}</small>
                      </div>
                      <ToolkitSelect
                        label={ru ? 'Поверхность' : 'Suprafață'}
                        value={work.surface}
                        options={surfaceOptions.map((surface) => [surface, labels.surfaces[surface]] as const)}
                        onChange={(surface) => {
                          const nextSurface = surface as FinishingSurface;
                          onRoom(room.id, {
                            ...room,
                            works: room.works.map((item) => item.id === work.id
                              ? { ...item, surface: nextSurface, quantity: suggestedFinishingQuantity(room, work.type, nextSurface) }
                              : item),
                          });
                        }}
                      />
                      <div className="finishing-line-field">
                        <span className="finishing-line-label">{ru ? 'Объём' : 'Cantitate'}</span>
                        <label className="facade-qty">
                          <input
                            aria-label={ru ? 'Объём' : 'Cantitate'}
                            type="number"
                            min="0"
                            step="0.01"
                            value={work.quantity || ''}
                            placeholder="0"
                            onChange={(event) => onRoom(room.id, {
                              ...room,
                              works: room.works.map((item) => item.id === work.id
                                ? { ...item, quantity: bounded(event.target.value, 100000) }
                                : item),
                            })}
                          />
                          <b>{displayUnit(FINISHING_WORK_CATALOG[work.type].unit, locale)}</b>
                        </label>
                      </div>
                      <label className="facade-line-note finishing-line-field">
                        <span className="finishing-line-label">{ru ? 'Примечание' : 'Notă'}</span>
                        <input
                          value={work.note}
                          maxLength={160}
                          placeholder={ru ? 'Примечание' : 'Notă'}
                          onChange={(event) => onRoom(room.id, {
                            ...room,
                            works: room.works.map((item) => item.id === work.id ? { ...item, note: event.target.value } : item),
                          })}
                        />
                      </label>
                      <small className="facade-line-source">
                        {stale
                          ? (ru ? 'Изменено вручную' : 'Modificat manual')
                          : suggested > 0
                            ? (ru ? 'Из замеров' : 'Din măsurători')
                            : (ru ? 'Без замеров' : 'Fără măsurători')}
                        {stale && suggested > 0 && (
                          <button
                            type="button"
                            onClick={() => onRoom(room.id, {
                              ...room,
                              works: room.works.map((item) => item.id === work.id ? { ...item, quantity: suggested } : item),
                            })}
                          >
                            {ru ? 'Вернуть' : 'Revino'}
                          </button>
                        )}
                      </small>
                      <button
                        type="button"
                        className="facade-icon-button"
                        aria-label={ru ? 'Удалить' : 'Șterge'}
                        onClick={() => onDeleteWork({ ...room, works: room.works.filter((item) => item.id !== work.id) })}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
      <FinishingAddWork
        locale={locale}
        rooms={project.rooms}
        onAdd={(roomId, type) => {
          const room = project.rooms.find((item) => item.id === roomId);
          if (!room) return;
          const work = createFinishingWork(type);
          onRoom(room.id, { ...room, works: [...room.works, { ...work, quantity: suggestedFinishingQuantity(room, type, work.surface) }] });
        }}
      />
    </div>
  );
}

function FinishingAddWork({ locale, rooms, onAdd }: {
  locale: Locale;
  rooms: FinishingRoom[];
  onAdd: (roomId: string, type: FinishingWorkType) => void;
}) {
  const ru = locale === 'ru';
  const labels = FINISHING_LABELS[locale];
  const [roomId, setRoomId] = useState(rooms[0]?.id ?? '');
  const [type, setType] = useState<FinishingWorkType>('preparation');
  useEffect(() => {
    if (rooms.some((room) => room.id === roomId)) return;
    setRoomId(rooms[0]?.id ?? '');
  }, [roomId, rooms]);
  return (
    <div className="facade-add-work">
      <ToolkitSelect
        label={ru ? 'Помещение' : 'Încăpere'}
        value={roomId}
        options={rooms.map((room) => [room.id, room.name] as const)}
        onChange={setRoomId}
      />
      <ToolkitSelect
        label={ru ? 'Работа' : 'Lucrare'}
        value={type}
        options={(Object.keys(labels.works) as FinishingWorkType[]).map((item) => [item, labels.works[item]] as const)}
        onChange={(value) => setType(value as FinishingWorkType)}
      />
      <button type="button" disabled={!roomId} onClick={() => onAdd(roomId, type)}>
        <Plus size={14} />
        {ru ? 'Добавить' : 'Adaugă'}
      </button>
    </div>
  );
}

function FinishingReview({ locale, project, stats, issues, result, diagnostic, onJump }: {
  locale: Locale;
  project: FinishingProject;
  stats: ReturnType<typeof finishingAggregateStats>;
  issues: FinishingIssue[];
  result?: EstimateResult | null;
  diagnostic: Record<string, unknown>;
  onJump: (step: FinishingSection) => void;
}) {
  const ru = locale === 'ru';
  const labels = FINISHING_LABELS[locale];
  const apiIssues: FinishingIssue[] = (result?.warnings ?? []).map((warning) => ({
    level: warning.severity === 'warning' ? 'warning' as const : 'info' as const,
    text: warning.message,
    step: 5 as FinishingSection,
  }));
  const allIssues = [...issues, ...apiIssues];
  const objectLabel = ru
    ? ({ apartment: 'Квартира', house: 'Частный дом', commercial: 'Коммерческое помещение' } as const)[project.objectType]
    : ({ apartment: 'Apartament', house: 'Casă privată', commercial: 'Spațiu comercial' } as const)[project.objectType];
  const lumpMaterials = num(diagnostic.finishMaterialsQuoteCost);
  const lumpDelivery = num(diagnostic.finishingDeliveryCost);
  const lumpDisposal = num(diagnostic.debrisDisposalCost);
  return (
    <div className="facade-review">
      <section>
        <h3>{ru ? 'Обзор' : 'Rezumat'}</h3>
        <div className="facade-metrics">
          <span><b>{objectLabel}</b><small>{project.locality}{project.outsideCityKm > 0 ? ` · ${project.outsideCityKm} km` : ''}</small></span>
          <span><b>{stats.rooms}</b><small>{ru ? 'помещений' : 'încăperi'}</small></span>
          <span><b>{stats.works}</b><small>{ru ? 'позиций' : 'poziții'}</small></span>
          <span><b>{stats.wallM2}</b><small>{displayUnit('m2', locale)} {ru ? 'стен' : 'pereți'}</small></span>
          <span><b>{stats.floorM2}</b><small>{displayUnit('m2', locale)} {ru ? 'пола' : 'pardoseală'}</small></span>
        </div>
        <p className="finishing-calc-note">{ru ? 'Потолок' : 'Tavan'}: {stats.ceilingM2} {displayUnit('m2', locale)}</p>
        {result && (
          <div className="facade-metrics facade-metrics-money">
            <span><b>{money(result.totals.laborTotal)}</b><small>{ru ? 'работы' : 'manoperă'}</small></span>
            <span><b>{money(result.resourceTotals?.material ?? result.totals.materialTotal)}</b><small>{ru ? 'материалы' : 'materiale'}</small></span>
            <span><b>{money((result.resourceTotals?.equipment ?? 0) + (result.resourceTotals?.subcontract ?? 0))}</b><small>{ru ? 'прочие' : 'altele'}</small></span>
            <span><b>{money(result.totals.grandTotalWithVat)}</b><small>{ru ? 'итог' : 'total'}</small></span>
          </div>
        )}
        {(lumpMaterials > 0 || lumpDelivery > 0 || lumpDisposal > 0) && (
          <p className="finishing-calc-note">
            {ru ? 'Разовые суммы' : 'Sumă unică'}: {money(lumpMaterials)} · {ru ? 'доставка' : 'livrare'}: {money(lumpDelivery)} · {ru ? 'вывоз' : 'evacuare'}: {money(lumpDisposal)} MDL
          </p>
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
                <small>{labels.rooms[room.type]} · {finishingRound(room.floorAreaM2)} {displayUnit('m2', locale)}</small>
              </div>
              <span className="facade-line-source">
                {room.works.filter((work) => work.quantity > 0).map((work) => labels.works[work.type]).join(', ') || (ru ? 'без работ' : 'fără lucrări')}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3>{ru ? 'Результат проверки' : 'Rezultatul verificării'}</h3>
        <p className="review-privacy-note">{ru ? 'Показан только итог. Внутренние правила расчёта и технические детали скрыты.' : 'Este afișat doar rezultatul. Regulile interne de calcul și detaliile tehnice sunt ascunse.'}</p>
        {!allIssues.some((issue) => issue.level !== 'info') && (
          <p className="finishing-calc-note">{ru ? 'Критических замечаний нет — можно переходить к ценам.' : 'Nu sunt observații critice — puteți trece la prețuri.'}</p>
        )}
        {allIssues.map((issue, index) => (
          <div key={`${issue.step}-${issue.text}-${index}`} className={`facade-issue ${issue.level}`}>
            <b>
              {issue.level === 'critical'
                ? (ru ? 'Критично' : 'Critic')
                : issue.level === 'warning'
                  ? (ru ? 'Внимание' : 'Atenție')
                  : (ru ? 'Информация' : 'Informare')}
            </b>
            <span>{issue.text}</span>
            {issue.step < 5 && (
              <button type="button" onClick={() => onJump(issue.step)}>{ru ? 'Исправить' : 'Corectează'}</button>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}

function DeleteNotice({ locale, name, onCancel, onConfirm }: { locale: Locale; name: string; onCancel: () => void; onConfirm: () => void }) {
  const ru = locale === 'ru';
  return (
    <div className="facade-confirm">
      <strong>{ru ? `Удалить «${name}»?` : `Ștergeți „${name}”?`}</strong>
      <span>
        <button type="button" onClick={onConfirm}>{ru ? 'Удалить' : 'Șterge'}</button>
        <button type="button" onClick={onCancel}>{ru ? 'Отмена' : 'Anulează'}</button>
      </span>
    </div>
  );
}

function packageCaption(
  items: Array<[FinishingWorkType, FinishingSurface]>,
  labels: (typeof FINISHING_LABELS)[Locale],
): string {
  return items.map(([type, surface]) => {
    const repeated = items.filter(([item]) => item === type).length > 1;
    return repeated ? `${labels.works[type]} (${labels.surfaces[surface]})` : labels.works[type];
  }).join(' · ');
}

function packageWorkKey(type: FinishingWorkType, surface: FinishingSurface): string {
  return `${type}:${surface}`;
}

function roomHasPackage(room: FinishingRoom, items: Array<[FinishingWorkType, FinishingSurface]>): boolean {
  return items.every(([type, surface]) =>
    room.works.some((work) => work.type === type && work.surface === surface && work.quantity > 0),
  );
}

function removePackageFromRoom(room: FinishingRoom, items: Array<[FinishingWorkType, FinishingSurface]>): FinishingRoom {
  const keys = new Set(items.map(([type, surface]) => packageWorkKey(type, surface)));
  return {
    ...room,
    works: room.works.filter((work) => !keys.has(packageWorkKey(work.type, work.surface))),
  };
}

function applyPackageToRoom(room: FinishingRoom, items: Array<[FinishingWorkType, FinishingSurface]>): { room: FinishingRoom; skipped: number } {
  const next = [...room.works];
  let skipped = 0;
  let changed = false;
  for (const [type, surface] of items) {
    const quantity = suggestedFinishingQuantity(room, type, surface);
    const index = next.findIndex((work) => work.type === type && work.surface === surface);
    if (quantity <= 0) {
      if (index < 0) skipped += 1;
      continue;
    }
    if (index >= 0) {
      if (next[index]!.quantity <= 0) {
        next[index] = { ...next[index]!, quantity };
        changed = true;
      }
    } else {
      next.push(createFinishingWork(type, quantity, surface));
      changed = true;
    }
  }
  return { room: changed ? { ...room, works: next } : room, skipped };
}

function move<T>(items: T[], from: number, to: number): T[] {
  const copy = [...items];
  const [item] = copy.splice(from, 1);
  if (item === undefined) return items;
  copy.splice(to, 0, item);
  return copy;
}

function ToolkitSelect({ label, value, options, onChange }: { label: string; value: string; options: Array<readonly [string, string]>; onChange: (value: string) => void }) {
  return <SelectField className="plumbing-toolkit-select" label={label} value={value} options={options.map(([key, text]) => ({ value: key, label: text }))} onChange={onChange} />;
}
function NumberInput({ label, value, max, step = 1, onChange }: { label: string; value: number; max: number; step?: number; onChange: (value: number) => void }) {
  return <label><span>{label}</span><input type="number" min="0" max={max} step={step} value={value || ''} placeholder="0" onChange={(event) => onChange(bounded(event.target.value, max))} /></label>;
}
function bounded(raw: string, max: number): number { const value = Number(raw); return Number.isFinite(value) ? round(Math.max(0, Math.min(max, value))) : 0; }
function round(value: number): number { return Math.round(value * 100) / 100; }
function num(value: unknown): number { return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0; }
function money(value: number): string { return new Intl.NumberFormat('ro-MD', { maximumFractionDigits: 2 }).format(value); }
