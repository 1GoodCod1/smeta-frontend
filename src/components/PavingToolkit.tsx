import { Blocks, Building2, ClipboardCheck, Copy, Droplets, FileOutput, Layers3, ListChecks, Plus, Ruler, Shovel, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { sectionReachBlock, type CompositionSection } from '../composition';
import type { EstimateResult, Locale } from '../types';
import {
  applyPavingPreset,
  clearPavingZonePresetHighlight,
  collectPavingIssues,
  createPavingZone,
  getPavingProject,
  migrateLegacyPavingProject,
  PAVING_AREA_DERIVED_KEYS,
  PAVING_WORK_TYPE_PRESET,
  pavingHasBillableWork,
  pavingId,
  pavingProjectMeasurements,
  pavingProjectModules,
  pavingSectionAdvanceBlock,
  PAVING_MODULE_FIELDS,
  PAVING_PRESETS,
  type PavingModuleKey,
  type PavingPresetApplyMode,
  type PavingPresetKey,
  type PavingProject,
  type PavingQuantityKey,
  type PavingZone,
} from '../paving-project';
import { SelectField } from './SelectField';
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

type Phase = { key: string; icon: typeof Shovel; modules: PavingModuleKey[] };

const PHASES: Phase[] = [
  { key: 'preparation', icon: Shovel, modules: ['removal', 'excavation'] },
  { key: 'base', icon: Layers3, modules: ['geotextile', 'gravel', 'sand', 'concrete_base'] },
  { key: 'surface', icon: Blocks, modules: ['borders', 'paving', 'steps'] },
  { key: 'completion', icon: Droplets, modules: ['drainage', 'manholes', 'compaction'] },
];

const MODULE_LABELS: Record<Locale, Record<PavingModuleKey, string>> = {
  ru: {
    removal: 'Демонтаж покрытия', excavation: 'Земляные работы', geotextile: 'Геотекстиль', gravel: 'Щебёночное основание', sand: 'Подстилающий слой', concrete_base: 'Бетонное основание', borders: 'Бордюры', paving: 'Укладка брусчатки', steps: 'Ступени', drainage: 'Водоотвод', manholes: 'Люки и колодцы', compaction: 'Швы, уплотнение и сдача',
  },
  ro: {
    removal: 'Demontarea suprafeței', excavation: 'Lucrări de terasament', geotextile: 'Geotextil', gravel: 'Strat de piatră', sand: 'Strat de poză', concrete_base: 'Pat de beton', borders: 'Borduri', paving: 'Montaj pavele', steps: 'Trepte', drainage: 'Drenaj', manholes: 'Cămine și capace', compaction: 'Rosturi, compactare și predare',
  },
};

const PRESET_COPY: Record<Locale, Record<PavingPresetKey, [string, string]>> = {
  ru: {
    pedestrian_allee: ['Пешеходная дорожка', 'Щебень, песок, укладка, швы'],
    car_parking: ['Парковка / въезд', 'Выемка, геотекстиль, основание, бордюры'],
    full_replacement: ['Полная замена', 'Демонтаж, основание, укладка, водоотвод'],
    resurface: ['Переукладка', 'Демонтаж, подстилающий слой, укладка'],
    partial_repair: ['Локальный ремонт', 'Укладка, подстилающий слой, швы'],
    with_drainage: ['С акцентом на водоотвод', 'Лотки, люки, уплотнение'],
  },
  ro: {
    pedestrian_allee: ['Alee pietonală', 'Piatră, nisip, montaj, rosturi'],
    car_parking: ['Parcare / acces', 'Excavație, geotextil, bază, borduri'],
    full_replacement: ['Înlocuire completă', 'Demontare, bază, montaj, drenaj'],
    resurface: ['Remontare pavaj', 'Demontare, strat poză, montaj'],
    partial_repair: ['Reparație locală', 'Montaj, strat poză, rosturi'],
    with_drainage: ['Cu accent pe drenaj', 'Rigole, cămine, compactare'],
  },
};

const FIELD_LABELS: Record<Locale, Record<PavingQuantityKey, [string, string]>> = {
  ru: {
    oldPavingRemovalAreaM2: ['Старая брусчатка', 'м²'], oldConcreteRemovalAreaM2: ['Старый бетон', 'м²'], removalWasteM3: ['Отходы к вывозу', 'м³'],
    mechanicalExcavationM3: ['Механизированная выемка', 'м³'], manualExcavationM3: ['Ручная выемка', 'м³'], soilHaulageM3: ['Грунт к вывозу', 'м³'], subgradePreparationAreaM2: ['Подготовка грунта', 'м²'],
    geotextileAreaM2: ['Геотекстиль', 'м²'], gravelSupplyVolumeM3: ['Щебень к поставке', 'м³'], gravelCompactionVolumeM3: ['Щебень в уплотнённом слое', 'м³'], beddingSandVolumeM3: ['Песок/отсев к поставке', 'м³'], sandScreedingAreaM2: ['Выравнивание слоя', 'м²'],
    concreteBaseFormworkM2: ['Опалубка', 'м²'], concreteBaseConcreteM3: ['Бетон', 'м³'], concreteBaseRebarKg: ['Арматура', 'кг'],
    borderLengthM: ['Длина бордюров', 'м'], borderConcreteM3: ['Бетон бордюров', 'м³'], pavementAreaM2: ['Площадь укладки', 'м²'], paverSupplyAreaM2: ['Брусчатка к заказу', 'м²'], paverCutLengthM: ['Линия подрезки', 'м'],
    stepsLengthM: ['Длина элементов ступеней', 'м'], stepFoundationConcreteM3: ['Бетон ступеней', 'м³'], stepCount: ['Количество ступеней', 'шт.'],
    drainageChannelLengthM: ['Линейные лотки', 'м'], drainOutletCount: ['Точки отвода воды', 'шт.'], drainageConcreteM3: ['Бетон лотков', 'м³'], manholeAdjustmentCount: ['Регулировка люков', 'шт.'], manholeReplacementCount: ['Замена люков', 'шт.'],
    jointSandAreaM2: ['Заполнение швов', 'м²'], finalCompactionAreaM2: ['Финишное уплотнение', 'м²'], cleaningAreaM2: ['Итоговая уборка', 'м²'], handoverHours: ['Контроль и сдача', 'ч'],
  },
  ro: {
    oldPavingRemovalAreaM2: ['Pavaj vechi', 'm²'], oldConcreteRemovalAreaM2: ['Beton vechi', 'm²'], removalWasteM3: ['Deșeuri de evacuat', 'm³'],
    mechanicalExcavationM3: ['Excavație mecanizată', 'm³'], manualExcavationM3: ['Excavație manuală', 'm³'], soilHaulageM3: ['Pământ de transportat', 'm³'], subgradePreparationAreaM2: ['Pregătirea terenului', 'm²'],
    geotextileAreaM2: ['Geotextil', 'm²'], gravelSupplyVolumeM3: ['Piatră furnizată', 'm³'], gravelCompactionVolumeM3: ['Piatră compactată', 'm³'], beddingSandVolumeM3: ['Nisip/criblură furnizată', 'm³'], sandScreedingAreaM2: ['Nivelarea stratului', 'm²'],
    concreteBaseFormworkM2: ['Cofraj', 'm²'], concreteBaseConcreteM3: ['Beton', 'm³'], concreteBaseRebarKg: ['Armătură', 'kg'],
    borderLengthM: ['Lungime borduri', 'm'], borderConcreteM3: ['Beton pentru borduri', 'm³'], pavementAreaM2: ['Suprafață montată', 'm²'], paverSupplyAreaM2: ['Pavele comandate', 'm²'], paverCutLengthM: ['Linie de tăiere', 'm'],
    stepsLengthM: ['Lungime elemente trepte', 'm'], stepFoundationConcreteM3: ['Beton trepte', 'm³'], stepCount: ['Număr trepte', 'buc.'],
    drainageChannelLengthM: ['Rigole liniare', 'm'], drainOutletCount: ['Puncte evacuare', 'buc.'], drainageConcreteM3: ['Beton rigole', 'm³'], manholeAdjustmentCount: ['Reglare cămine', 'buc.'], manholeReplacementCount: ['Înlocuire cămine', 'buc.'],
    jointSandAreaM2: ['Umplere rosturi', 'm²'], finalCompactionAreaM2: ['Compactare finală', 'm²'], cleaningAreaM2: ['Curățare finală', 'm²'], handoverHours: ['Control și predare', 'ore'],
  },
};

const PHASE_LABELS: Record<Locale, Record<string, string>> = {
  ru: {
    preparation: 'Подготовка и демонтаж', base: 'Основание', surface: 'Брусчатка и элементы', completion: 'Водоотвод и завершение',
  },
  ro: {
    preparation: 'Pregătire și demontare', base: 'Straturi suport', surface: 'Pavaj și elemente', completion: 'Drenaj și finalizare',
  },
};

const STEP_COPY: Array<{ id: CompositionSection; icon: typeof Building2; ru: string; ro: string }> = [
  { id: 1, icon: Building2, ru: 'Объект', ro: 'Obiect' },
  { id: 2, icon: Ruler, ru: 'Зоны и замеры', ro: 'Zone și măsurători' },
  { id: 3, icon: Layers3, ru: 'Примеры', ro: 'Exemple' },
  { id: 4, icon: ListChecks, ru: 'Объёмы и сдача', ro: 'Cantități și predare' },
  { id: 5, icon: FileOutput, ru: 'Проверка', ro: 'Verificare' },
];

const bounded = (value: string, max = 10_000_000) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.min(max, Math.max(0, parsed)) : 0;
};

export function PavingToolkit({ locale, diagnostic, onApplyDiagnostic, section, onSectionChange, result }: Props) {
  const ru = locale === 'ru';
  const project = useMemo(
    () => (diagnostic.pavingProject ? getPavingProject(diagnostic.pavingProject) : migrateLegacyPavingProject(diagnostic, locale)),
    [diagnostic, locale],
  );
  const totals = pavingProjectMeasurements(project);
  const issues = collectPavingIssues(project, ru);
  const step = section;
  const [selectedId, setSelectedId] = useState(project.zones[0]?.id ?? '');
  const [zoneForPreset, setZoneForPreset] = useState(project.zones[0]?.id ?? '');
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [sectionBlockMessage, setSectionBlockMessage] = useState<string | null>(null);
  const [presetMode, setPresetMode] = useState<PavingPresetApplyMode>('merge');
  const selected = project.zones.find((zone) => zone.id === selectedId) ?? project.zones[0];
  const presetZone = project.zones.find((zone) => zone.id === zoneForPreset);
  const incomplete = project.zones.filter((zone) => zone.enabledModules.includes('paving') && zone.quantities.pavementAreaM2 <= 0).length;

  useEffect(() => {
    if (!diagnostic.pavingProject) {
      onApplyDiagnostic({ ...diagnostic, pavingProject: project, enabledWorkModules: pavingProjectModules(project) });
    }
  }, [diagnostic, onApplyDiagnostic, project]);

  useEffect(() => {
    if (project.zones.length && !project.zones.some((zone) => zone.id === selectedId)) {
      setSelectedId(project.zones[0]?.id ?? '');
    }
    if (!project.zones.some((zone) => zone.id === zoneForPreset)) {
      setZoneForPreset(project.zones[0]?.id ?? '');
    }
  }, [project.zones, selectedId, zoneForPreset]);

  const commit = (next: PavingProject) => onApplyDiagnostic({
    ...diagnostic,
    pavingProject: next,
    enabledWorkModules: pavingProjectModules(next),
  });
  const patch = (next: Partial<PavingProject>) => commit({ ...project, ...next });
  const updateZone = (id: string, next: PavingZone) => patch({ zones: project.zones.map((zone) => zone.id === id ? next : zone) });

  const goToSection = (target: CompositionSection) => {
    if (target === step) return;
    const block = sectionReachBlock(step, target, (current) => pavingSectionAdvanceBlock(project, current, ru));
    if (block) {
      setSectionBlockMessage(block);
      return;
    }
    setSectionBlockMessage(null);
    onSectionChange(target);
  };

  const addZone = (usage: PavingZone['usage'] = 'pedestrian') => {
    const zone = createPavingZone(locale, usage);
    const count = project.zones.filter((item) => item.usage === usage).length + 1;
    const label = usageLabel(locale, usage);
    zone.name = count > 1 ? `${label} ${count}` : label;
    patch({ zones: [...project.zones, zone] });
    setSelectedId(zone.id);
    setZoneForPreset(zone.id);
  };

  const duplicateZone = (zone: PavingZone) => {
    const id = pavingId('paving-zone');
    patch({
      zones: [...project.zones, {
        ...zone,
        id,
        name: `${zone.name} · ${ru ? 'копия' : 'copie'}`,
        enabledModules: [...zone.enabledModules],
        quantities: { ...zone.quantities },
      }],
    });
    setSelectedId(id);
  };

  const deleteZone = (zone: PavingZone) => {
    patch({ zones: project.zones.filter((item) => item.id !== zone.id) });
    setPendingDelete(null);
  };

  const applyPreset = (key: PavingPresetKey) => {
    if (!presetZone) return;
    updateZone(presetZone.id, applyPavingPreset(presetZone, key, presetMode));
  };

  const applyWorkTypePreset = () => {
    if (!presetZone) return;
    const key = PAVING_WORK_TYPE_PRESET[project.workType];
    updateZone(presetZone.id, applyPavingPreset(presetZone, key, 'replace'));
  };

  const resetZoneModules = (zone: PavingZone) => {
    updateZone(zone.id, clearPavingZonePresetHighlight(zone));
  };

  const presetCardClass = (key: PavingPresetKey) => {
    if (!presetZone) return undefined;
    const classes: string[] = [];
    if (presetZone.lastPresetKey === key) classes.push('active');
    else if (presetZone.mergedPresetKeys?.includes(key)) classes.push('applied');
    return classes.length ? classes.join(' ') : undefined;
  };

  const zoneSidebar = (showModuleCount: boolean) => project.zones.map((zone, index) => (
    <div key={zone.id} className={`facade-zone-row ${zone.id === selected?.id ? 'active' : ''}`}>
      <button type="button" onClick={() => setSelectedId(zone.id)}>
        <b>{zone.name}</b>
        <small>
          {money(zone.quantities.pavementAreaM2)} m²
          {showModuleCount ? ` · ${zone.enabledModules.length} ${ru ? 'эт.' : 'et.'}` : ''}
        </small>
      </button>
      <span>
        <button type="button" disabled={index === 0} onClick={() => patch({ zones: move(project.zones, index, index - 1) })} aria-label={ru ? 'Выше' : 'Mai sus'}>↑</button>
        <button type="button" disabled={index === project.zones.length - 1} onClick={() => patch({ zones: move(project.zones, index, index + 1) })} aria-label={ru ? 'Ниже' : 'Mai jos'}>↓</button>
        <button type="button" onClick={() => duplicateZone(zone)} aria-label={ru ? 'Дублировать зону' : 'Duplică zona'}><Copy size={14} /></button>
        <button type="button" onClick={() => setPendingDelete(zone.id)} aria-label={ru ? 'Удалить зону' : 'Șterge zona'}><Trash2 size={14} /></button>
      </span>
    </div>
  ));

  return (
    <ToolkitSheet className="paving-sheet">
      <ToolkitTabs
        locale={locale}
        tabs={STEP_COPY}
        step={step}
        issues={issues}
        blockMessage={sectionBlockMessage}
        reachBlock={(target) => sectionReachBlock(step, target, (current) => pavingSectionAdvanceBlock(project, current, ru))}
        onSelect={goToSection}
        onBlocked={setSectionBlockMessage}
      />
      {step >= 2 && step <= 4 && (
        <ToolkitTotalsBar>
          <ToolkitTotal value={project.zones.length} label={ru ? 'зон' : 'zone'} />
          <ToolkitTotal value={money(totals.pavementAreaM2)} label={ru ? 'м² укладки' : 'm² montaj'} accent />
          <ToolkitTotal value={pavingProjectModules(project).length} label={ru ? 'этапов' : 'etape'} />
          <ToolkitTotal value={incomplete} label={ru ? 'без площади' : 'fără suprafață'} />
        </ToolkitTotalsBar>
      )}
      <article className="facade-card">
        {step === 1 && <ObjectStep project={project} locale={locale} onChange={patch} />}
        {step === 2 && (
          <div className="facade-master">
            <aside className="facade-zone-list">
              {zoneSidebar(false)}
              <div className="plumbing-add-zone">
                <button type="button" onClick={() => addZone('pedestrian')}><Plus size={14} />{ru ? 'Дорожка' : 'Alee'}</button>
                <button type="button" onClick={() => addZone('car')}><Plus size={14} />{ru ? 'Парковка' : 'Parcare'}</button>
                <button type="button" onClick={() => addZone('mixed')}><Plus size={14} />{ru ? 'Другая зона' : 'Altă zonă'}</button>
              </div>
            </aside>
            <div className="facade-zone-editor">
              {selected ? (
                <ZoneGeometryEditor zone={selected} locale={locale} onChange={(next) => updateZone(selected.id, next)} />
              ) : (
                <div className="plumbing-empty"><Blocks size={30} /><strong>{ru ? 'Добавьте первую зону' : 'Adăugați prima zonă'}</strong></div>
              )}
              {pendingDelete && (
                <DeleteNotice
                  locale={locale}
                  zone={project.zones.find((zone) => zone.id === pendingDelete)}
                  onCancel={() => setPendingDelete(null)}
                  onConfirm={() => {
                    const zone = project.zones.find((row) => row.id === pendingDelete);
                    if (zone) deleteZone(zone);
                  }}
                />
              )}
            </div>
          </div>
        )}
        {step === 3 && (
          <section className="facade-system-step paving-preset-step">
            <div className="plumbing-setting-grid paving-preset-toolbar">
              <ToolkitSelect
                label={ru ? 'Зона для примера' : 'Zona pentru exemplu'}
                value={zoneForPreset}
                options={project.zones.map((zone) => [zone.id, zone.name] as const)}
                onChange={setZoneForPreset}
              />
              <ToolkitSelect
                label={ru ? 'Как применить пример' : 'Cum se aplică exemplul'}
                value={presetMode}
                options={ru ? [['merge', 'Добавить этапы'], ['replace', 'Заменить этапы']] : [['merge', 'Adaugă etape'], ['replace', 'Înlocuiește etapele']]}
                onChange={(value) => setPresetMode(value as PavingPresetApplyMode)}
              />
            </div>
            <div className="facade-system-actions paving-preset-actions">
              <button type="button" disabled={!presetZone} onClick={applyWorkTypePreset}>
                {ru ? 'Под сценарий' : 'Pentru scenariu'}
              </button>
              {presetZone && (
                <button type="button" className="paving-preset-reset" onClick={() => resetZoneModules(presetZone)}>
                  {ru ? 'Сбросить этапы' : 'Resetează etapele'}
                </button>
              )}
            </div>
            <div className="facade-systems paving-preset-grid">
              {(Object.keys(PAVING_PRESETS) as PavingPresetKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={presetCardClass(key)}
                  disabled={!presetZone}
                  onClick={() => applyPreset(key)}
                >
                  <b>{PRESET_COPY[locale][key][0]}</b>
                  <span>{PRESET_COPY[locale][key][1]}</span>
                </button>
              ))}
            </div>
            {!project.zones.length && (
              <div className="plumbing-empty"><Layers3 size={30} /><strong>{ru ? 'Сначала добавьте зону' : 'Adăugați mai întâi o zonă'}</strong></div>
            )}
          </section>
        )}
        {step === 4 && (
          <>
            <div className="facade-master paving-quantities-master">
              <aside className="facade-zone-list">{zoneSidebar(true)}</aside>
              <div className="facade-zone-editor">
                {selected ? (
                  <ZoneQuantitiesEditor
                    zone={selected}
                    locale={locale}
                    onChange={(next) => updateZone(selected.id, next)}
                  />
                ) : (
                  <div className="plumbing-empty"><ListChecks size={30} /><strong>{ru ? 'Добавьте зону на шаге «Зоны»' : 'Adăugați o zonă la pasul „Zone”'}</strong></div>
                )}
              </div>
            </div>
            <DocumentsStep project={project} locale={locale} onChange={patch} />
          </>
        )}
        {step === 5 && <PavingReview project={project} locale={locale} result={result} onJump={goToSection} />}
      </article>
    </ToolkitSheet>
  );
}

function ObjectStep({ project, locale, onChange }: { project: PavingProject; locale: Locale; onChange: (patch: Partial<PavingProject>) => void }) {
  const ru = locale === 'ru';
  return (
    <ToolkitFields>
      <Text label={ru ? 'Объект' : 'Obiect'} value={project.title} onChange={(title) => onChange({ title })} />
      <Text label={ru ? 'Адрес / объект' : 'Adresă / obiect'} value={project.location} onChange={(location) => onChange({ location })} />
      <ToolkitSelect
        label={ru ? 'Сценарий' : 'Scenariu'}
        value={project.workType}
        options={ru
          ? [['new', 'Новое мощение'], ['replacement', 'Полная замена'], ['repair', 'Частичный ремонт'], ['relaying', 'Переукладка существующей']]
          : [['new', 'Pavaj nou'], ['replacement', 'Înlocuire completă'], ['repair', 'Reparație parțială'], ['relaying', 'Remontarea pavajului existent']]}
        onChange={(workType) => onChange({ workType: workType as PavingProject['workType'] })}
      />
      <Text label={ru ? 'Населённый пункт' : 'Localitate'} value={project.locality} onChange={(locality) => onChange({ locality })} />
      <Num label={ru ? 'Выезд за город, км' : 'Deplasare în afara orașului, km'} value={project.outsideCityKm} onChange={(outsideCityKm) => onChange({ outsideCityKm })} />
      <ToolkitSelect
        label={ru ? 'Основание для количеств' : 'Sursa cantităților'}
        value={project.measurementStatus}
        options={documentStatusOptions(locale)}
        onChange={(measurementStatus) => onChange({ measurementStatus: measurementStatus as PavingProject['measurementStatus'] })}
      />
    </ToolkitFields>
  );
}

function DocumentsStep({ project, locale, onChange }: { project: PavingProject; locale: Locale; onChange: (patch: Partial<PavingProject>) => void }) {
  const ru = locale === 'ru';
  return (
    <section className="paving-handover-block">
      <h3>{ru ? 'Документы и контроль' : 'Documente și control'}</h3>
      <div className="facade-fields">
        <ToolkitSelect label={ru ? 'Спецификация брусчатки' : 'Specificația pavajului'} value={project.specificationStatus} options={documentStatusOptions(locale)} onChange={(specificationStatus) => onChange({ specificationStatus: specificationStatus as PavingProject['specificationStatus'] })} />
        <ToolkitSelect label={ru ? 'План водоотвода' : 'Planul de drenaj'} value={project.drainagePlanStatus} options={documentStatusOptions(locale)} onChange={(drainagePlanStatus) => onChange({ drainagePlanStatus: drainagePlanStatus as PavingProject['drainagePlanStatus'] })} />
        <ToolkitSelect label={ru ? 'Разрешение / согласование' : 'Autorizație / coordonare'} value={project.permitStatus} options={documentStatusOptions(locale)} onChange={(permitStatus) => onChange({ permitStatus: permitStatus as PavingProject['permitStatus'] })} />
      </div>
      <ToolkitExtrasBlock title={ru ? 'Приёмка' : 'Recepție'}>
        <ToolkitCheckOption checked={project.materialCertificatesIncluded} onChange={() => onChange({ materialCertificatesIncluded: !project.materialCertificatesIncluded })} label={ru ? 'Документы материалов' : 'Documentele materialelor'} />
        <ToolkitCheckOption checked={project.hiddenWorksRecordsIncluded} onChange={() => onChange({ hiddenWorksRecordsIncluded: !project.hiddenWorksRecordsIncluded })} label={ru ? 'Акты скрытых работ' : 'Procese-verbale lucrări ascunse'} />
        <ToolkitCheckOption checked={project.photoRecordsIncluded} onChange={() => onChange({ photoRecordsIncluded: !project.photoRecordsIncluded })} label={ru ? 'Фотофиксация слоёв' : 'Fotografierea straturilor'} />
        <ToolkitCheckOption checked={project.handoverIncluded} onChange={() => onChange({ handoverIncluded: !project.handoverIncluded })} label={ru ? 'Контроль и сдача' : 'Control și predare'} />
      </ToolkitExtrasBlock>
    </section>
  );
}

function PavingReview({ project, locale, result, onJump }: { project: PavingProject; locale: Locale; result?: EstimateResult | null; onJump: (section: CompositionSection) => void }) {
  const ru = locale === 'ru';
  const issues = mergeReviewIssues(collectPavingIssues(project, ru), result);
  const totals = pavingProjectMeasurements(project);
  const modules = pavingProjectModules(project);
  return (
    <ToolkitReviewShell>
      <ToolkitReviewSection title={ru ? 'Обзор' : 'Rezumat'}>
        <div className="facade-metrics">
          <span><b>{project.title || project.location || (ru ? 'Объект' : 'Obiect')}</b><small>{ru ? 'Паваж' : 'Pavaj'}</small></span>
          <span><b>{project.zones.length}</b><small>{ru ? 'зон' : 'zone'}</small></span>
          <span><b>{modules.length}</b><small>{ru ? 'этапов' : 'etape'}</small></span>
          <span><b>{money(totals.pavementAreaM2)}</b><small>m²</small></span>
        </div>
        {result && pavingHasBillableWork(project) && <ToolkitReviewResultMoney locale={locale} result={result} />}
      </ToolkitReviewSection>
      {result && <ToolkitReviewCalculationStages locale={locale} result={result} />}
      <ToolkitReviewSection title={ru ? 'Зоны' : 'Zone'}>
        <div className="facade-table">
          {project.zones.map((zone) => (
            <div key={zone.id} className="facade-line">
              <div className="facade-line-title">
                <strong>{zone.name}</strong>
                <small>{money(zone.quantities.pavementAreaM2)} m² · {zone.enabledModules.length} {ru ? 'эт.' : 'et.'}</small>
              </div>
            </div>
          ))}
          {!project.zones.length && <p className="plumbing-inline-empty">{ru ? 'Зон нет.' : 'Nu sunt zone.'}</p>}
        </div>
      </ToolkitReviewSection>
      <ToolkitReviewIssues locale={locale} issues={issues} onJump={onJump} />
    </ToolkitReviewShell>
  );
}

function ZoneGeometryEditor({ zone, locale, onChange }: { zone: PavingZone; locale: Locale; onChange: (zone: PavingZone) => void }) {
  const ru = locale === 'ru';
  const q = (key: PavingQuantityKey, value: number) => onChange({ ...zone, quantities: { ...zone.quantities, [key]: value } });
  const toggle = (module: PavingModuleKey) => onChange({
    ...zone,
    enabledModules: zone.enabledModules.includes(module)
      ? zone.enabledModules.filter((item) => item !== module)
      : [...zone.enabledModules, module],
  });
  const applyDimensions = () => q('pavementAreaM2', Math.round(zone.lengthM * zone.widthM * 100) / 100);

  return (
    <article className="plumbing-zone-card facade-zone paving-zone-card">
      <header>
        <input aria-label={ru ? 'Название зоны' : 'Denumirea zonei'} value={zone.name} maxLength={120} onChange={(event) => onChange({ ...zone, name: event.target.value })} />
        <span>{usageLabel(locale, zone.usage)} · {zone.enabledModules.length}</span>
      </header>
      <div className="facade-measure-grid paving-zone-grid">
        <ToolkitSelect label={ru ? 'Назначение' : 'Destinație'} value={zone.usage} options={ru ? [['pedestrian', 'Пешеходная'], ['car', 'Легковой транспорт'], ['heavy', 'Тяжёлый транспорт'], ['mixed', 'Смешанная']] : [['pedestrian', 'Pietonal'], ['car', 'Autoturisme'], ['heavy', 'Trafic greu'], ['mixed', 'Mixt']]} onChange={(usage) => onChange({ ...zone, usage: usage as PavingZone['usage'] })} />
        <ToolkitSelect label={ru ? 'Источник площади' : 'Sursa suprafeței'} value={zone.areaSource} options={ru ? [['measurement', 'Замер'], ['dimensions', 'Длина × ширина'], ['project', 'Проект']] : [['measurement', 'Măsurare'], ['dimensions', 'Lungime × lățime'], ['project', 'Proiect']]} onChange={(areaSource) => onChange({ ...zone, areaSource: areaSource as PavingZone['areaSource'] })} />
        {zone.areaSource === 'dimensions' && (
          <>
            <Num label={ru ? 'Длина, м' : 'Lungime, m'} value={zone.lengthM} onChange={(lengthM) => onChange({ ...zone, lengthM })} />
            <Num label={ru ? 'Ширина, м' : 'Lățime, m'} value={zone.widthM} onChange={(widthM) => onChange({ ...zone, widthM })} />
            <div className="facade-span facade-system-actions">
              <button type="button" disabled={zone.lengthM <= 0 || zone.widthM <= 0} onClick={applyDimensions}>
                {ru ? `Применить ${Math.round(zone.lengthM * zone.widthM * 100) / 100} м²` : `Aplică ${Math.round(zone.lengthM * zone.widthM * 100) / 100} m²`}
              </button>
            </div>
          </>
        )}
        <Num label={ru ? 'Подтверждённая площадь, м²' : 'Suprafață confirmată, m²'} value={zone.quantities.pavementAreaM2} onChange={(value) => q('pavementAreaM2', value)} />
      </div>
      <div className="paving-module-groups">
        {PHASES.map((phase) => (
          <ToolkitExtrasBlock
            key={phase.key}
            className="paving-phase-extras"
            title={(
              <span className="paving-phase-heading">
                <phase.icon size={16} aria-hidden />
                {PHASE_LABELS[locale][phase.key]}
              </span>
            )}
          >
            {phase.modules.map((module) => (
              <ToolkitCheckOption
                key={module}
                checked={zone.enabledModules.includes(module)}
                onChange={() => toggle(module)}
                label={MODULE_LABELS[locale][module]}
              />
            ))}
          </ToolkitExtrasBlock>
        ))}
      </div>
    </article>
  );
}

function ZoneQuantitiesEditor({ zone, locale, onChange }: { zone: PavingZone; locale: Locale; onChange: (zone: PavingZone) => void }) {
  const ru = locale === 'ru';
  const q = (key: PavingQuantityKey, value: number) => onChange({ ...zone, quantities: { ...zone.quantities, [key]: value } });
  const applyOrder = () => q('paverSupplyAreaM2', Math.round(zone.quantities.pavementAreaM2 * (1 + zone.confirmedWastePct / 100) * 100) / 100);
  const applyArea = (keys: PavingQuantityKey[]) => {
    const area = zone.quantities.pavementAreaM2;
    if (area <= 0) return;
    const quantities = { ...zone.quantities };
    for (const key of keys) quantities[key] = area;
    onChange({ ...zone, quantities });
  };
  const enabled = new Set(zone.enabledModules);

  return (
    <>
      {!zone.enabledModules.length && (
        <p className="plumbing-inline-empty">{ru ? 'На шаге «Примеры» или «Зоны» включите этапы работ.' : 'La „Exemple” sau „Zone” activați etapele de lucru.'}</p>
      )}
      {PHASES.map((phase) => {
        const activeModules = phase.modules.filter((module) => enabled.has(module));
        if (!activeModules.length) return null;
        return (
          <section className="paving-qty-phase" key={phase.key}>
            <div className="electrical-section-title">
              <h3>
                <span className="paving-phase-heading"><phase.icon size={16} aria-hidden />{PHASE_LABELS[locale][phase.key]}</span>
              </h3>
            </div>
            <div className="electrical-lines">
              {activeModules.map((module) => (
                <ModuleQuantities
                  key={module}
                  module={module}
                  zone={zone}
                  locale={locale}
                  onQuantity={q}
                  onZone={onChange}
                  onApplyOrder={applyOrder}
                  onApplyArea={applyArea}
                />
              ))}
            </div>
          </section>
        );
      })}
      <section className="paving-handover-block paving-zone-pro">
          <h3>{ru ? 'Данные зоны' : 'Datele zonei'}</h3>
          <div className="facade-fields">
            <Text label={ru ? 'Источник количеств' : 'Sursa cantităților'} value={zone.quantitySource} onChange={(quantitySource) => onChange({ ...zone, quantitySource })} />
            <Text label={ru ? 'Грунт / состояние основания' : 'Teren / starea suportului'} value={zone.soilCondition} onChange={(soilCondition) => onChange({ ...zone, soilCondition })} />
            <Num label={ru ? 'Подтверждённый уклон, %' : 'Pantă confirmată, %'} max={100} value={zone.slopePct} onChange={(slopePct) => onChange({ ...zone, slopePct })} />
            <Text label={ru ? 'Направление водоотвода' : 'Direcția scurgerii'} value={zone.slopeDirection} onChange={(slopeDirection) => onChange({ ...zone, slopeDirection })} />
            <Text label={ru ? 'Тип брусчатки' : 'Tipul pavelei'} value={zone.paverType} onChange={(paverType) => onChange({ ...zone, paverType })} />
            <Text label={ru ? 'Производитель' : 'Producător'} value={zone.manufacturer} onChange={(manufacturer) => onChange({ ...zone, manufacturer })} />
            <Text label={ru ? 'Модель / формат' : 'Model / format'} value={zone.model} onChange={(model) => onChange({ ...zone, model })} />
            <Num label={ru ? 'Толщина изделия, мм' : 'Grosimea produsului, mm'} max={1000} value={zone.thicknessMm} onChange={(thicknessMm) => onChange({ ...zone, thicknessMm })} />
            <Text label={ru ? 'Рисунок укладки' : 'Model de montaj'} value={zone.layingPattern} onChange={(layingPattern) => onChange({ ...zone, layingPattern })} />
            <Text label={ru ? 'Примечание' : 'Notă'} value={zone.notes} onChange={(notes) => onChange({ ...zone, notes })} className="facade-span" />
          </div>
        </section>
    </>
  );
}

function ModuleQuantities({ module, zone, locale, onQuantity, onZone, onApplyOrder, onApplyArea }: {
  module: PavingModuleKey;
  zone: PavingZone;
  locale: Locale;
  onQuantity: (key: PavingQuantityKey, value: number) => void;
  onZone: (zone: PavingZone) => void;
  onApplyOrder: () => void;
  onApplyArea: (keys: PavingQuantityKey[]) => void;
}) {
  const ru = locale === 'ru';
  const visible = PAVING_MODULE_FIELDS[module].filter((key) => key !== 'pavementAreaM2');
  const areaKeys = PAVING_AREA_DERIVED_KEYS[module];
  return (
    <article className="electrical-line plumbing-route paving-module-line">
      <header>
        <strong>{MODULE_LABELS[locale][module]}</strong>
      </header>
      <div className="facade-fields paving-qty-grid">
        {visible.map((key) => (
          <Num
            key={key}
            label={`${FIELD_LABELS[locale][key][0]}, ${FIELD_LABELS[locale][key][1]}`}
            integer={['stepCount', 'drainOutletCount', 'manholeAdjustmentCount', 'manholeReplacementCount'].includes(key)}
            value={zone.quantities[key]}
            onChange={(value) => onQuantity(key, value)}
          />
        ))}
        {module === 'paving' && (
          <Num label={ru ? 'Подтверждённый запас, %' : 'Rezervă confirmată, %'} max={100} value={zone.confirmedWastePct} onChange={(confirmedWastePct) => onZone({ ...zone, confirmedWastePct })} />
        )}
        {module === 'gravel' && (
          <>
            <Num label={ru ? 'Толщина слоя, см' : 'Grosime strat, cm'} max={500} value={zone.gravelThicknessCm} onChange={(gravelThicknessCm) => onZone({ ...zone, gravelThicknessCm })} />
            <Num label={ru ? 'Коэф. поставщика, ×' : 'Coef. furnizor, ×'} max={10} value={zone.gravelSupplyFactor} onChange={(gravelSupplyFactor) => onZone({ ...zone, gravelSupplyFactor })} />
          </>
        )}
        {module === 'sand' && (
          <Num label={ru ? 'Толщина слоя, см' : 'Grosime strat, cm'} max={500} value={zone.sandThicknessCm} onChange={(sandThicknessCm) => onZone({ ...zone, sandThicknessCm })} />
        )}
      </div>
      {module === 'paving' && (
        <div className="facade-system-actions">
          <button type="button" disabled={zone.quantities.pavementAreaM2 <= 0 || zone.confirmedWastePct <= 0} onClick={onApplyOrder}>
            {ru ? 'Рассчитать заказ по подтверждённому запасу' : 'Calculează comanda după rezerva confirmată'}
          </button>
        </div>
      )}
      {areaKeys?.length && (
        <div className="facade-system-actions">
          <button type="button" disabled={zone.quantities.pavementAreaM2 <= 0} onClick={() => onApplyArea(areaKeys)}>
            {ru
              ? `Подставить ${money(zone.quantities.pavementAreaM2)} m² из площади укладки`
              : `Aplică ${money(zone.quantities.pavementAreaM2)} m² din suprafața de montaj`}
          </button>
        </div>
      )}
    </article>
  );
}

function DeleteNotice({ locale, zone, onCancel, onConfirm }: { locale: Locale; zone?: PavingZone; onCancel: () => void; onConfirm: () => void }) {
  const ru = locale === 'ru';
  if (!zone) return null;
  return (
    <div className="facade-confirm">
      <strong>{ru ? `Удалить «${zone.name}»?` : `Ștergeți „${zone.name}”?`}</strong>
      <p>{ru ? 'Все объёмы этой зоны будут удалены.' : 'Toate cantitățile zonei vor fi șterse.'}</p>
      <span>
        <button type="button" onClick={onConfirm}>{ru ? 'Удалить' : 'Șterge'}</button>
        <button type="button" onClick={onCancel}>{ru ? 'Отмена' : 'Anulează'}</button>
      </span>
    </div>
  );
}

function move<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function ToolkitSelect({ label, value, options, onChange }: { label: string; value: string; options: ReadonlyArray<readonly [string, string]>; onChange: (value: string) => void }) {
  return <SelectField className="plumbing-toolkit-select" label={label} value={value} options={options.map(([key, text]) => ({ value: key, label: text }))} onChange={onChange} />;
}

function Text({ label, value, onChange, className }: { label: string; value: string; onChange: (value: string) => void; className?: string }) {
  return <label className={className}><span>{label}</span><input value={value} maxLength={240} onChange={(event) => onChange(event.target.value)} /></label>;
}

function Num({ label, value, max = 10_000_000, integer = false, onChange }: { label: string; value: number; max?: number; integer?: boolean; onChange: (value: number) => void }) {
  return (
    <label>
      <span>{label}</span>
      <input type="number" min="0" max={max} step={integer ? '1' : '0.01'} value={value || ''} placeholder="0" onChange={(event) => onChange(integer ? Math.round(bounded(event.target.value, max)) : bounded(event.target.value, max))} />
    </label>
  );
}

function usageLabel(locale: Locale, usage: PavingZone['usage']) {
  return ({ ru: { pedestrian: 'Дорожка', car: 'Парковка', heavy: 'Тяжёлая площадка', mixed: 'Другая зона' }, ro: { pedestrian: 'Alee', car: 'Parcare', heavy: 'Platformă grea', mixed: 'Altă zonă' } } as const)[locale][usage];
}

function documentStatusOptions(locale: Locale): ReadonlyArray<readonly [string, string]> {
  return locale === 'ru'
    ? [['unknown', 'Не указано'], ['not_required', 'Не требуется'], ['required_missing', 'Требуется, отсутствует'], ['available', 'Имеется']]
    : [['unknown', 'Neindicat'], ['not_required', 'Nu este necesar'], ['required_missing', 'Necesar, lipsește'], ['available', 'Disponibil']];
}

function money(value: number) {
  return new Intl.NumberFormat('ro-MD', { maximumFractionDigits: 2 }).format(value);
}
