import { Building2, Copy, FileOutput, Layers3, ListChecks, Plus, Ruler, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { sectionReachBlock, type CompositionSection } from '../composition';
import type { EstimateResult, Locale } from '../types';
import {
  ROOF_BASES, ROOF_LABELS, ROOF_PHASES, ROOF_UNITS, collectRoofIssues, createRoofItem, createRoofMilestone, createRoofZone,
  getRoofProject, roofBasisQuantity, roofBasisUnit, roofConfirmedAreaM2, roofId, roofItemQuantity,
  roofItemStorageKey, roofPackage, roofSectionAdvanceBlock, roofSystemFromZones, roofZoneArea,
  type RoofDocumentStatus, type RoofItem, type RoofMilestone, type RoofPackageKey, type RoofPhaseType, type RoofProject,
  type RoofQuantityBasis, type RoofResourceType, type RoofUnit, type RoofZone,
} from '../roof-project';
import { SelectField } from './SelectField';
import { EstimatorPriceList, type EstimatorPriceEntry } from './EstimatorPrices';
import { mergeReviewIssues, ToolkitReviewIssues, ToolkitReviewSection, ToolkitReviewShell } from './toolkit/CompositionReview';
import { ToolkitCheckOption, ToolkitExtrasBlock, ToolkitFields, ToolkitSheet, ToolkitTotal, ToolkitTotalsBar } from './toolkit/ToolkitLayout';
import { ToolkitTabs } from './toolkit/ToolkitTabs';

type DiagnosticProps = {
  locale: Locale;
  diagnostic: Record<string, unknown>;
  onApplyDiagnostic: (value: Record<string, unknown>) => void;
};

type Props = DiagnosticProps & {
  section: CompositionSection;
  onSectionChange: (section: CompositionSection) => void;
  result?: EstimateResult | null;
};

const STEP_COPY: Array<{ id: CompositionSection; icon: typeof Building2; ru: string; ro: string }> = [
  { id: 1, icon: Building2, ru: 'Объект', ro: 'Obiect' },
  { id: 2, icon: Ruler, ru: 'Зоны и замеры', ro: 'Zone și măsurători' },
  { id: 3, icon: Layers3, ru: 'Примеры', ro: 'Exemple' },
  { id: 4, icon: ListChecks, ru: 'Позиции', ro: 'Poziții' },
  { id: 5, icon: FileOutput, ru: 'Проверка', ro: 'Verificare' },
];

export function RoofToolkit({ locale, diagnostic, onApplyDiagnostic, section, onSectionChange, result }: Props) {
  const ru = locale === 'ru';
  const labels = ROOF_LABELS[locale];
  const project = useMemo(() => getRoofProject(diagnostic.roofProject, locale), [diagnostic.roofProject, locale]);
  const issues = collectRoofIssues(project, ru);
  const step = section;
  const [selectedId, setSelectedId] = useState(project.zones[0]?.id ?? '');
  const [zoneForPackage, setZoneForPackage] = useState(project.zones[0]?.id ?? '');
  const [phase, setPhase] = useState<RoofPhaseType>('covering');
  const [resource, setResource] = useState<RoofResourceType>('labor');
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [sectionBlockMessage, setSectionBlockMessage] = useState<string | null>(null);
  const selected = project.zones.find((zone) => zone.id === selectedId) ?? project.zones[0];
  const selectedZone = project.zones.find((zone) => zone.id === zoneForPackage);

  useEffect(() => {
    if (!diagnostic.roofProject) {
      onApplyDiagnostic({ ...diagnostic, roofProject: project, enabledWorkModules: [] });
    }
  }, [diagnostic, onApplyDiagnostic, project]);
  useEffect(() => {
    if (project.zones.length && !project.zones.some((zone) => zone.id === selectedId)) {
      setSelectedId(project.zones[0]?.id ?? '');
    }
    if (!project.zones.some((zone) => zone.id === zoneForPackage)) {
      setZoneForPackage(project.zones[0]?.id ?? '');
    }
  }, [project.zones, selectedId, zoneForPackage]);

  const commit = (next: RoofProject) => onApplyDiagnostic({ ...diagnostic, roofProject: { ...next, mode: 'pro', roofSystem: roofSystemFromZones(next.zones) }, enabledWorkModules: [] });
  const patch = (next: Partial<RoofProject>) => commit({ ...project, ...next });

  const goToSection = (target: CompositionSection) => {
    if (target === step) return;
    const block = sectionReachBlock(step, target, (current) => roofSectionAdvanceBlock(project, current, ru));
    if (block) {
      setSectionBlockMessage(block);
      return;
    }
    setSectionBlockMessage(null);
    onSectionChange(target);
  };

  const updateZone = (id: string, next: RoofZone) => patch({ zones: project.zones.map((zone) => zone.id === id ? next : zone) });

  const addZone = (system: 'pitched' | 'flat') => {
    const zone = createRoofZone(locale, system);
    patch({ zones: [...project.zones, zone] });
    setSelectedId(zone.id);
    setZoneForPackage(zone.id);
  };
  const duplicateZone = (zone: RoofZone) => {
    const id = roofId('roof');
    const copy = { ...structuredClone(zone), id, name: `${zone.name} · ${ru ? 'копия' : 'copie'}` };
    const items = project.items.filter((item) => item.zoneId === zone.id).map((item) => ({
      ...structuredClone(item),
      id: roofId('item'),
      zoneId: id,
      name: `${item.name} · ${ru ? 'копия' : 'copie'}`,
    }));
    patch({ zones: [...project.zones, copy], items: [...project.items, ...items] });
    setSelectedId(id);
  };
  const deleteZone = (zone: RoofZone) => {
    patch({
      zones: project.zones.filter((item) => item.id !== zone.id),
      items: project.items.filter((item) => item.zoneId !== zone.id),
    });
    setPendingDelete(null);
  };

  const addPackage = (key: RoofPackageKey) => {
    if (!zoneForPackage) return;
    const keys: RoofPackageKey[] = key === 'replacement'
      ? (project.workType === 'repair' ? ['local_repair'] : [key, ...(selectedZone?.existingCovering === 'asbestos_cement' ? ['asbestos_replacement' as const] : [])])
      : [key];
    const signatures = new Set(project.items.map((item) => item.templateKey ? `${item.zoneId}|${item.templateKey}` : [item.zoneId, item.phaseType, item.resourceType, item.name, item.quantityBasis].join('|')));
    const additions = keys.flatMap((packageKey) => roofPackage(packageKey, zoneForPackage, locale)).filter(
      (item) => !signatures.has(item.templateKey ? `${item.zoneId}|${item.templateKey}` : [item.zoneId, item.phaseType, item.resourceType, item.name, item.quantityBasis].join('|')),
    );
    if (additions.length) patch({ items: [...project.items, ...additions] });
  };

  const addItem = (zoneId: string, resourceType: RoofResourceType = resource) => {
    if (!zoneId) return;
    patch({ items: [...project.items, createRoofItem(zoneId, phase, resourceType)] });
  };

  const zoneItems = selected ? project.items.filter((item) => item.zoneId === selected.id) : [];

  const zoneSidebar = (showItemCount: boolean) => project.zones.map((zone, index) => (
    <div key={zone.id} className={`facade-zone-row ${zone.id === selected?.id ? 'active' : ''}`}>
      <button type="button" onClick={() => setSelectedId(zone.id)}>
        <b>{zone.name}</b>
        <small>
          {money(roofZoneArea(zone))} m²
          {showItemCount ? ` · ${project.items.filter((item) => item.zoneId === zone.id).length} ${ru ? 'пoz.' : 'poz.'}` : ''}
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
    <ToolkitSheet className="roof-sheet">
      <ToolkitTabs
        locale={locale}
        tabs={STEP_COPY}
        step={step}
        issues={issues}
        blockMessage={sectionBlockMessage}
        reachBlock={(target) => sectionReachBlock(step, target, (current) => roofSectionAdvanceBlock(project, current, ru))}
        onSelect={goToSection}
        onBlocked={setSectionBlockMessage}
      />
      {step >= 2 && step <= 4 && (
        <ToolkitTotalsBar>
          <ToolkitTotal value={project.zones.length} label={ru ? 'зон' : 'zone'} />
          <ToolkitTotal value={project.items.length} label={ru ? 'позиций' : 'poziții'} />
          <ToolkitTotal value={money(roofConfirmedAreaM2(project))} label={ru ? 'м² подтверждено' : 'm² confirmați'} accent />
          <ToolkitTotal value={project.items.filter((item) => roofItemQuantity(item, project.zones) > 0).length} label={ru ? 'с объёмом' : 'cu cantitate'} />
        </ToolkitTotalsBar>
      )}
      <article className="facade-card">
        {step === 1 && <ObjectStep project={project} locale={locale} onChange={patch} />}
        {step === 2 && (
          <div className="facade-master">
            <aside className="facade-zone-list">
              {zoneSidebar(false)}
              <div className="plumbing-add-zone">
                <button type="button" onClick={() => addZone('pitched')}><Plus size={14} />{ru ? 'Скатная зона' : 'Zonă înclinată'}</button>
                <button type="button" onClick={() => addZone('flat')}><Plus size={14} />{ru ? 'Плоская зона' : 'Zonă plată'}</button>
              </div>
            </aside>
            <div className="facade-zone-editor">
              {selected ? (
                <ZoneEditor zone={selected} locale={locale} onChange={(next) => updateZone(selected.id, next)} />
              ) : (
                <div className="plumbing-empty"><Ruler size={30} /><strong>{ru ? 'Добавьте кровельную зону' : 'Adăugați o zonă de acoperiș'}</strong></div>
              )}
              {pendingDelete && (
                <DeleteNotice
                  locale={locale}
                  zone={project.zones.find((zone) => zone.id === pendingDelete)}
                  itemCount={project.items.filter((item) => item.zoneId === pendingDelete).length}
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
          <section className="facade-system-step">
            <div className="plumbing-setting-grid">
              <ToolkitSelect
                label={ru ? 'Зона для состава' : 'Zona pentru set'}
                value={zoneForPackage}
                options={project.zones.map((zone) => [zone.id, zone.name] as const)}
                onChange={setZoneForPackage}
              />
            </div>
            <p className="finishing-calc-note">
              {ru
                ? 'Наборы добавляют строки с нулевыми ценами. Дубликаты по зоне, разделу и названию не создаются.'
                : 'Seturile adaugă poziții cu preț zero. Duplicatele pe zonă, capitol și denumire nu se creează.'}
            </p>
            <div className="facade-systems">
              <button type="button" disabled={selectedZone?.system !== 'pitched'} onClick={() => addPackage('pitched_cold')}>
                <b>{ru ? 'Холодная скатная' : 'Înclinat rece'}</b>
                <span>{ru ? 'Мембрана, обрешётка, покрытие' : 'Membrană, șipci, învelitoare'}</span>
              </button>
              <button type="button" disabled={selectedZone?.system !== 'pitched'} onClick={() => addPackage('pitched_warm')}>
                <b>{ru ? 'Утеплённая скатная' : 'Înclinat termoizolat'}</b>
                <span>{ru ? 'Пар, тепло, вентиляция, покрытие' : 'Vapori, termo, ventilare, învelitoare'}</span>
              </button>
              <button type="button" disabled={selectedZone?.system !== 'flat'} onClick={() => addPackage('flat_membrane')}>
                <b>{ru ? 'Плоская мембранная' : 'Plat cu membrană'}</b>
                <span>{ru ? 'Пароизоляция, утепление, гидроизоляция' : 'Vapori, termoizolație, hidroizolație'}</span>
              </button>
              <button type="button" disabled={!selectedZone} onClick={() => addPackage('drainage_details')}>
                <b>{ru ? 'Водосток' : 'Evacuare apă'}</b>
                <span>{ru ? 'Желоба, трубы, воронки' : 'Jgheaburi, burlane, receptoare'}</span>
              </button>
              <button type="button" disabled={!selectedZone} onClick={() => addPackage(project.workType === 'new' ? 'handover' : 'replacement')}>
                <b>{project.workType === 'new' ? (ru ? 'Контроль и сдача' : 'Control și predare') : project.workType === 'repair' ? (ru ? 'Локальный ремонт' : 'Reparație locală') : (ru ? 'Замена и сдача' : 'Înlocuire și predare')}</b>
                <span>{project.workType === 'new' ? (ru ? 'Финальная проверка и передача' : 'Verificare finală și predare') : project.workType === 'repair' ? (ru ? 'Диагностика, ремонт и контроль' : 'Diagnostic, reparație și control') : (ru ? 'Демонтаж, вывоз и контроль' : 'Demontare, evacuare și control')}</span>
              </button>
            </div>
            {!project.items.length && (
              <div className="plumbing-empty"><Layers3 size={30} /><strong>{ru ? 'Выберите пример для зоны' : 'Alegeți un exemplu pentru zonă'}</strong></div>
            )}
          </section>
        )}
        {step === 4 && (
          <>
            <div className="facade-master roof-positions-master">
              <aside className="facade-zone-list">{zoneSidebar(true)}</aside>
              <div className="facade-zone-editor">
                {selected ? (
                  <>
                    <div className="construction-add-items plumbing-add-zone joinery-extra-add">
                      <button type="button" onClick={() => addItem(selected.id, 'labor')}><Plus size={14} />{labels.resources.labor}</button>
                      <button type="button" onClick={() => addItem(selected.id, 'material')}><Plus size={14} />{labels.resources.material}</button>
                      <button type="button" onClick={() => addItem(selected.id, 'equipment')}><Plus size={14} />{labels.resources.equipment}</button>
                      <button type="button" onClick={() => addItem(selected.id, 'subcontract')}><Plus size={14} />{labels.resources.subcontract}</button>
                    </div>
                    <div className="facade-add-work">
                      <ToolkitSelect label={ru ? 'Раздел' : 'Capitol'} value={phase} options={ROOF_PHASES.map((type) => [type, labels.phases[type]] as const)} onChange={(value) => setPhase(value as RoofPhaseType)} />
                      <ToolkitSelect label={ru ? 'Ресурс по умолчанию' : 'Resursă implicită'} value={resource} options={Object.entries(labels.resources)} onChange={(value) => setResource(value as RoofResourceType)} />
                    </div>
                    <div className="electrical-lines">
                      {zoneItems.map((item) => (
                        <ItemCard
                          key={item.id}
                          item={item}
                          project={project}
                          locale={locale}
                          onChange={(next) => patch({ items: project.items.map((row) => row.id === item.id ? next : row) })}
                          onDuplicate={() => patch({ items: [...project.items, { ...structuredClone(item), id: roofId('item'), name: `${item.name} · ${ru ? 'копия' : 'copie'}` }] })}
                          onDelete={() => patch({ items: project.items.filter((row) => row.id !== item.id) })}
                        />
                      ))}
                    </div>
                    {!zoneItems.length && <p className="plumbing-inline-empty">{ru ? 'Добавьте позицию или выберите пример на шаге «Примеры».' : 'Adăugați o poziție sau alegeți un exemplu la pasul „Exemple”.'}</p>}
                  </>
                ) : (
                  <div className="plumbing-empty"><ListChecks size={30} /><strong>{ru ? 'Сначала добавьте зону' : 'Adăugați mai întâi o zonă'}</strong></div>
                )}
              </div>
            </div>
          </>
        )}
        {step === 5 && <RoofReview project={project} locale={locale} result={result} onJump={goToSection} />}
      </article>
    </ToolkitSheet>
  );
}

export function RoofPricingEditor({ locale, diagnostic, onApplyDiagnostic }: DiagnosticProps) {
  const project = getRoofProject(diagnostic.roofProject, locale);
  const labels = ROOF_LABELS[locale];
  const ru = locale === 'ru';
  const activeItems = project.items.filter((item) => roofItemQuantity(item, project.zones) > 0);
  const activeIds = new Set(activeItems.map((item) => item.id));
  const entries: EstimatorPriceEntry[] = [];
  const values: Record<string, number> = {};
  for (const item of activeItems) {
    const zone = project.zones.find((candidate) => candidate.id === item.zoneId);
    const key = `item:${item.id}`;
    entries.push({
      key,
      storageKey: roofItemStorageKey(item),
      description: [zone?.name, labels.phases[item.phaseType], item.name || labels.resources[item.resourceType]].filter(Boolean).join(' — '),
      unit: labels.units[item.unit],
      kind: item.resourceType === 'labor' || item.resourceType === 'subcontract' ? 'labor' : 'material',
    });
    if (item.unitPriceMdl > 0) values[key] = item.unitPriceMdl;
  }
  const apply = (next: Record<string, number>) => onApplyDiagnostic({
    ...diagnostic,
    roofProject: { ...project, items: project.items.map((item) => activeIds.has(item.id) ? { ...item, unitPriceMdl: next[`item:${item.id}`] ?? 0 } : item) },
    enabledWorkModules: [],
  });
  const updateItem = (id: string, patch: Partial<RoofItem>) => onApplyDiagnostic({
    ...diagnostic,
    roofProject: { ...project, items: project.items.map((item) => item.id === id ? { ...item, ...patch } : item) },
    enabledWorkModules: [],
  });
  return <>
    <EstimatorPriceList categorySlug="acoperis" locale={locale} entries={entries} values={values} onChange={apply} groupByKind />
    {activeItems.length > 0 && <section className="form-section roof-price-sources">
      <div className="section-title"><span><ListChecks size={16} /></span><h3>{ru ? 'Источники и закупочные цены' : 'Surse și prețuri de achiziție'}</h3></div>
      <div className="electrical-lines">
        {activeItems.map((item) => <article key={item.id} className="electrical-line plumbing-route">
          <header><strong>{item.name || labels.resources[item.resourceType]}</strong><small>{money(roofItemQuantity(item, project.zones))} {labels.units[item.unit]}</small></header>
          <div className="facade-fields">
            <Choice label={ru ? 'Источник цены' : 'Sursa prețului'} value={item.priceSource} options={ru ? [['unknown', 'Не указан'], ['supplier_offer', 'Предложение поставщика'], ['catalog', 'Каталог'], ['contract', 'Договор'], ['estimator', 'Цена сметчика']] : [['unknown', 'Neindicată'], ['supplier_offer', 'Ofertă furnizor'], ['catalog', 'Catalog'], ['contract', 'Contract'], ['estimator', 'Preț devizier']]} onChange={(priceSource) => updateItem(item.id, { priceSource: priceSource as RoofItem['priceSource'] })} />
            <Text label={ru ? 'Поставщик' : 'Furnizor'} value={item.supplier} onChange={(supplier) => updateItem(item.id, { supplier })} />
            <DateInput label={ru ? 'Дата предложения' : 'Data ofertei'} value={item.quoteDate} onChange={(quoteDate) => updateItem(item.id, { quoteDate })} />
            <Choice label={ru ? 'Валюта закупки' : 'Valuta achiziției'} value={item.sourceCurrency} options={(['MDL', 'EUR', 'USD', 'RON'] as const).map((value) => [value, value] as const)} onChange={(sourceCurrency) => updateItem(item.id, { sourceCurrency: sourceCurrency as RoofItem['sourceCurrency'], sourceExchangeRate: sourceCurrency === 'MDL' ? 1 : item.sourceExchangeRate })} />
            <Num label={ru ? 'Закупка за ед.' : 'Achiziție / unitate'} value={item.sourceUnitPrice} max={100_000_000} onChange={(sourceUnitPrice) => updateItem(item.id, { sourceUnitPrice })} />
            {item.sourceCurrency !== 'MDL' && <Num label={ru ? 'Курс в MDL' : 'Curs în MDL'} value={item.sourceExchangeRate} max={100_000} step={0.0001} onChange={(sourceExchangeRate) => updateItem(item.id, { sourceExchangeRate })} />}
          </div>
        </article>)}
      </div>
    </section>}
  </>;
}

export function RoofConditionsEditor({ locale, diagnostic, onApplyDiagnostic }: DiagnosticProps) {
  const project = getRoofProject(diagnostic.roofProject, locale);
  const ru = locale === 'ru';
  const patch = (next: Partial<RoofProject>) => onApplyDiagnostic({
    ...diagnostic,
    roofProject: { ...project, ...next, mode: 'pro', roofSystem: roofSystemFromZones(next.zones ?? project.zones) },
    enabledWorkModules: [],
  });
  const activeItems = project.items.filter((item) => roofItemQuantity(item, project.zones) > 0);
  return <div className="roof-conditions-editor">
    <section className="form-section roof-commercial-conditions">
      <div className="section-title"><span><FileOutput size={16} /></span><h3>{ru ? 'Сроки и коммерческие условия' : 'Termene și condiții comerciale'}</h3></div>
      <div className="fields-grid compact-fields">
        <Num label={ru ? 'Срок выполнения, дней' : 'Termen total, zile'} value={project.totalDurationDays} max={3650} integer onChange={(totalDurationDays) => patch({ totalDurationDays })} />
        <Num label={ru ? 'Предложение действительно, дней' : 'Oferta valabilă, zile'} value={project.quoteValidDays} max={365} integer onChange={(quoteValidDays) => patch({ quoteValidDays })} />
        <Num label={ru ? 'Гарантия, месяцев' : 'Garanție, luni'} value={project.warrantyMonths} max={600} integer onChange={(warrantyMonths) => patch({ warrantyMonths })} />
      </div>
    </section>
    <DocumentsStep project={project} locale={locale} onChange={patch} />
    {activeItems.length > 0 && <section className="roof-handover-block">
      <h3>{ru ? 'Критерии приёмки позиций' : 'Criterii de acceptare a pozițiilor'}</h3>
      <div className="electrical-lines">{activeItems.map((item) => <article key={item.id} className="electrical-line plumbing-route"><header><strong>{item.name || '—'}</strong></header><label className="facade-span"><span>{ru ? 'Критерий приёмки' : 'Criteriu de acceptare'}</span><textarea value={item.acceptanceCriteria} maxLength={1200} onChange={(event) => patch({ items: project.items.map((row) => row.id === item.id ? { ...row, acceptanceCriteria: event.target.value } : row) })} /></label></article>)}</div>
    </section>}
    <MilestonesStep project={project} locale={locale} onChange={patch} />
  </div>;
}

function ObjectStep({ project, locale, onChange }: { project: RoofProject; locale: Locale; onChange: (patch: Partial<RoofProject>) => void }) {
  const ru = locale === 'ru';
  return (
    <ToolkitFields>
      <Text label={ru ? 'Название объекта' : 'Denumirea obiectului'} value={project.title} onChange={(title) => onChange({ title })} />
      <Text label={ru ? 'Адрес / населённый пункт' : 'Adresă / localitate'} value={project.location} onChange={(location) => onChange({ location })} />
      <Choice label={ru ? 'Тип работ' : 'Tip lucrări'} value={project.workType} options={ru ? [['new', 'Новая крыша'], ['replacement', 'Полная замена'], ['repair', 'Локальный ремонт']] : [['new', 'Acoperiș nou'], ['replacement', 'Înlocuire completă'], ['repair', 'Reparație locală']]} onChange={(workType) => onChange({ workType: workType as RoofProject['workType'] })} />
      <Num label={ru ? 'Высота здания, м' : 'Înălțimea clădirii, m'} value={project.buildingHeightM} max={1000} onChange={(buildingHeightM) => onChange({ buildingHeightM })} />
    </ToolkitFields>
  );
}

function DocumentsStep({ project, locale, onChange }: { project: RoofProject; locale: Locale; onChange: (patch: Partial<RoofProject>) => void }) {
  const ru = locale === 'ru';
  const statuses: ReadonlyArray<readonly [string, string]> = ru
    ? [['unknown', 'Не определено'], ['not_required', 'Не требуется'], ['required_missing', 'Требуется, но нет'], ['available', 'Получено / имеется']]
    : [['unknown', 'Neclar'], ['not_required', 'Nu este necesar'], ['required_missing', 'Necesar, lipsește'], ['available', 'Disponibil']];
  const activeItems = project.items.filter((item) => roofItemQuantity(item, project.zones) > 0);
  const phases = new Set(activeItems.map((item) => item.phaseType));
  const any = activeItems.length > 0;
  const hasLayers = ['underlay', 'vapor_control', 'insulation', 'covering', 'waterproofing'].some((phase) => phases.has(phase as RoofPhaseType));
  const hasSubstrateWork = ['underlay', 'covering', 'waterproofing'].some((phase) => phases.has(phase as RoofPhaseType));
  const hasAsbestos = project.zones.some((zone) => zone.existingCovering === 'asbestos_cement');
  const checks: Array<[keyof RoofProject, string, boolean]> = [
    ['snowWindLoadsConfirmed', ru ? 'Снеговые и ветровые нагрузки проверены' : 'Încărcările din zăpadă și vânt verificate', ['structure', 'deck', 'covering'].some((phase) => phases.has(phase as RoofPhaseType))],
    ['thermalDesignConfirmed', ru ? 'Теплотехническое решение подтверждено' : 'Soluția termo-higrometrică confirmată', phases.has('insulation') || phases.has('vapor_control')],
    ['drainageDesignConfirmed', ru ? 'Водоотвод рассчитан и согласован' : 'Evacuarea apelor verificată', project.zones.some((zone) => zone.system === 'flat') || phases.has('drainage')],
    ['fireSolutionConfirmed', ru ? 'Противопожарное решение подтверждено' : 'Soluția de securitate la incendiu confirmată', ['structure', 'deck', 'insulation', 'covering', 'fire_protection'].some((phase) => phases.has(phase as RoofPhaseType))],
    ['materialCompatibilityConfirmed', ru ? 'Совместимость всех слоёв подтверждена' : 'Compatibilitatea straturilor confirmată', hasLayers],
    ['manufacturerInstructionsIncluded', ru ? 'Инструкция выбранной системы учтена' : 'Instrucțiunile sistemului sunt incluse', hasLayers],
    ['asbestosHandlingIncluded', ru ? 'Безопасное снятие асбестоцемента учтено' : 'Demontarea sigură a azbocimentului inclusă', hasAsbestos],
    ['asbestosTransportIncluded', ru ? 'Упаковка и специальный транспорт учтены' : 'Ambalarea și transportul special incluse', hasAsbestos],
    ['asbestosDisposalEvidenceIncluded', ru ? 'Подтверждение законной передачи отходов включено' : 'Dovada predării legale a deșeurilor inclusă', hasAsbestos],
    ['fallProtectionPlanIncluded', ru ? 'Доступ и защита от падения учтены' : 'Accesul și protecția împotriva căderii incluse', any],
    ['temporaryWeatherProtectionIncluded', ru ? 'Временная защита от осадков учтена' : 'Protecția provizorie contra precipitațiilor inclusă', project.workType === 'replacement' && phases.has('demolition')],
    ['substrateAccepted', ru ? 'Состояние основания принято' : 'Starea suportului acceptată', hasSubstrateWork],
    ['moistureAccepted', ru ? 'Влажность основания принята' : 'Umiditatea suportului acceptată', hasSubstrateWork],
    ['hiddenWorksRecordsIncluded', ru ? 'Акты скрытых работ включены' : 'Procesele-verbale pentru lucrări ascunse incluse', any],
    ['materialCertificatesIncluded', ru ? 'Документы качества материалов включены' : 'Documentele de calitate incluse', activeItems.some((item) => item.resourceType === 'material')],
    ['photoRecordsIncluded', ru ? 'Фотофиксация включена' : 'Înregistrarea foto inclusă', any],
    ['watertightnessTestIncluded', ru ? 'Проверка герметичности включена' : 'Verificarea etanșeității inclusă', phases.has('covering') || phases.has('waterproofing')],
    ['handoverIncluded', ru ? 'Сдача и передача включены' : 'Recepția și predarea incluse', any],
  ];
  return (
    <section className="roof-handover-block">
      <h3>{ru ? 'Документы и приёмка' : 'Documente și recepție'}</h3>
      <div className="facade-fields">
        <Choice label={ru ? 'Проект кровли' : 'Proiect acoperiș'} value={project.projectStatus} options={statuses} onChange={(projectStatus) => onChange({ projectStatus: projectStatus as RoofDocumentStatus })} />
        <Choice label={ru ? 'Разрешение / уведомление' : 'Autorizație / notificare'} value={project.permitStatus} options={statuses} onChange={(permitStatus) => onChange({ permitStatus: permitStatus as RoofDocumentStatus })} />
        <Choice label={ru ? 'Несущая конструкция' : 'Structura portantă'} value={project.structuralAssessmentStatus} options={statuses} onChange={(structuralAssessmentStatus) => onChange({ structuralAssessmentStatus: structuralAssessmentStatus as RoofDocumentStatus })} />
        <Choice label={ru ? 'Проверка на асбест' : 'Verificare azbest'} value={project.asbestosSurveyStatus} options={statuses} onChange={(asbestosSurveyStatus) => onChange({ asbestosSurveyStatus: asbestosSurveyStatus as RoofDocumentStatus })} />
      </div>
      <ToolkitExtrasBlock title={ru ? 'Контроль системы и приёмки' : 'Control sistem și recepție'}>
        {checks.filter(([, , relevant]) => relevant).map(([key, label]) => (
          <ToolkitCheckOption key={key} checked={project[key] === true} onChange={() => onChange({ [key]: !project[key] })} label={label} />
        ))}
      </ToolkitExtrasBlock>
    </section>
  );
}

function MilestonesStep({ project, locale, onChange }: { project: RoofProject; locale: Locale; onChange: (patch: Partial<RoofProject>) => void }) {
  const ru = locale === 'ru';
  const pct = Math.round(project.milestones.reduce((sum, item) => sum + item.paymentPct, 0) * 100) / 100;
  const update = (id: string, next: Partial<RoofMilestone>) => onChange({ milestones: project.milestones.map((item) => item.id === id ? { ...item, ...next } : item) });
  return (
    <section className="roof-handover-block construction-milestones-block">
      <div className="electrical-section-title">
        <h3>{ru ? 'График оплаты' : 'Grafic de plată'} · {money(pct)}%</h3>
        <button type="button" onClick={() => onChange({ milestones: [...project.milestones, createRoofMilestone()] })}><Plus size={14} />{ru ? 'Добавить платёж' : 'Adaugă plata'}</button>
      </div>
      <div className="electrical-lines">
        {project.milestones.map((item) => (
          <article key={item.id} className="electrical-line plumbing-route">
            <header>
              <strong>{item.name || '—'}</strong>
              <button type="button" aria-label={ru ? 'Удалить' : 'Șterge'} onClick={() => onChange({ milestones: project.milestones.filter((row) => row.id !== item.id) })}><Trash2 size={14} /></button>
            </header>
            <div className="facade-fields">
              <Text label={ru ? 'Платёж' : 'Plată'} value={item.name} onChange={(name) => update(item.id, { name })} />
              <Num label="%" value={item.paymentPct} max={100} onChange={(paymentPct) => update(item.id, { paymentPct })} />
              <Num label={ru ? 'Срок, дней' : 'Termen, zile'} value={item.durationDays} max={3650} integer onChange={(durationDays) => update(item.id, { durationDays })} />
              <Text label={ru ? 'Условие приёмки' : 'Condiție de acceptare'} value={item.acceptance} onChange={(acceptance) => update(item.id, { acceptance })} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function RoofReview({ project, locale, result, onJump }: { project: RoofProject; locale: Locale; result?: EstimateResult | null; onJump: (section: CompositionSection) => void }) {
  const ru = locale === 'ru';
  const issues = mergeReviewIssues(collectRoofIssues(project, ru), result);
  return (
    <ToolkitReviewShell>
      <ToolkitReviewSection title={ru ? 'Обзор' : 'Rezumat'}>
        <div className="facade-metrics">
          <span><b>{project.title || project.location || (ru ? 'Объект' : 'Obiect')}</b><small>{ru ? 'Кровля' : 'Acoperiș'}</small></span>
          <span><b>{project.zones.length}</b><small>{ru ? 'зон' : 'zone'}</small></span>
          <span><b>{project.items.length}</b><small>{ru ? 'позиций' : 'poziții'}</small></span>
          <span><b>{money(roofConfirmedAreaM2(project))}</b><small>m²</small></span>
        </div>
      </ToolkitReviewSection>
      <ToolkitReviewSection title={ru ? 'Зоны' : 'Zone'}>
        <div className="facade-table">
          {project.zones.map((zone) => (
            <div key={zone.id} className="facade-line">
              <div className="facade-line-title">
                <strong>{zone.name}</strong>
                <small>{money(roofZoneArea(zone))} m² · {project.items.filter((item) => item.zoneId === zone.id).length} {ru ? 'поз.' : 'poz.'}</small>
              </div>
              <span className="facade-line-source">{project.items.filter((item) => item.zoneId === zone.id && roofItemQuantity(item, project.zones) > 0).length} {ru ? 'с объёмом' : 'cu cantitate'}</span>
            </div>
          ))}
          {!project.zones.length && <p className="plumbing-inline-empty">{ru ? 'Зон нет.' : 'Nu sunt zone.'}</p>}
        </div>
      </ToolkitReviewSection>
      <ToolkitReviewIssues locale={locale} issues={issues} onJump={onJump} />
    </ToolkitReviewShell>
  );
}

function ZoneEditor({ zone, locale, onChange }: { zone: RoofZone; locale: Locale; onChange: (zone: RoofZone) => void }) {
  const ru = locale === 'ru';
  const labels = ROOF_LABELS[locale];
  const area = roofZoneArea(zone);
  const isMeasured = zone.geometryMode === 'measured';
  const shapeOptions = zone.system === 'flat'
    ? (ru ? [['flat', 'Плоская'], ['complex', 'Сложная'], ['other', 'Другая']] : [['flat', 'Plat'], ['complex', 'Complex'], ['other', 'Altă']])
    : (ru ? [['gable', 'Двускатная'], ['hip', 'Вальмовая'], ['shed', 'Односкатная'], ['complex', 'Сложная'], ['other', 'Другая']] : [['gable', 'Două ape'], ['hip', 'Patru ape'], ['shed', 'O apă'], ['complex', 'Complex'], ['other', 'Altă']]);
  return (
    <article className="plumbing-zone-card facade-zone roof-zone">
      <header>
        <input aria-label={ru ? 'Название зоны' : 'Denumirea zonei'} value={zone.name} maxLength={160} onChange={(event) => onChange({ ...zone, name: event.target.value })} />
        <span>{money(area)} m²</span>
      </header>
      <div className="facade-mode-switch">
        <button type="button" className={isMeasured ? 'active' : ''} onClick={() => onChange({ ...zone, geometryMode: 'measured' })}>{ru ? 'Фактический обмер' : 'Măsurare directă'}</button>
        <button type="button" className={!isMeasured ? 'active' : ''} onClick={() => onChange({ ...zone, geometryMode: 'rectangle' })}>{ru ? 'Проекция + уклон' : 'Proiecție + pantă'}</button>
      </div>
      <div className="facade-measure-grid roof-zone-grid">
        <Choice label={ru ? 'Система' : 'Sistem'} value={zone.system} options={ru ? [['pitched', 'Скатная'], ['flat', 'Плоская']] : [['pitched', 'Înclinat'], ['flat', 'Plat']]} onChange={(system) => onChange({ ...zone, system: system as RoofZone['system'], shape: system === 'flat' ? 'flat' : zone.shape === 'flat' ? 'gable' : zone.shape, slopeDegrees: system === 'flat' ? 0 : zone.slopeDegrees || 30 })} />
        <Choice label={ru ? 'Форма' : 'Formă'} value={zone.shape} options={shapeOptions} onChange={(shape) => onChange({ ...zone, shape: shape as RoofZone['shape'] })} />
        {zone.geometryMode === 'measured' ? (
          <Num label={ru ? 'Измеренная площадь, м²' : 'Suprafață măsurată, m²'} value={zone.measuredAreaM2} max={100_000_000} onChange={(measuredAreaM2) => onChange({ ...zone, measuredAreaM2 })} />
        ) : (
          <>
            <Num label={ru ? 'Ширина проекции, м' : 'Lățime proiecție, m'} value={zone.widthM} max={10_000} onChange={(widthM) => onChange({ ...zone, widthM })} />
            <Num label={ru ? 'Длина проекции, м' : 'Lungime proiecție, m'} value={zone.lengthM} max={10_000} onChange={(lengthM) => onChange({ ...zone, lengthM })} />
            <Num label={ru ? 'Свес с каждой стороны, м' : 'Streașină pe fiecare parte, m'} value={zone.overhangM} max={20} onChange={(overhangM) => onChange({ ...zone, overhangM })} />
            {zone.system === 'pitched' && <Num label={ru ? 'Уклон, °' : 'Pantă, °'} value={zone.slopeDegrees} max={75} onChange={(slopeDegrees) => onChange({ ...zone, slopeDegrees })} />}
          </>
        )}
      </div>
      <p className="roof-formula">
        {zone.geometryMode === 'measured'
          ? (ru ? 'В расчёте используется введённая измеренная площадь.' : 'În calcul se folosește suprafața măsurată introdusă.')
          : (zone.system === 'pitched'
            ? `(${money(zone.widthM)} + 2 × ${money(zone.overhangM)}) × (${money(zone.lengthM)} + 2 × ${money(zone.overhangM)}) ÷ cos(${money(zone.slopeDegrees)}°) = ${money(area)} m²`
            : `(${money(zone.widthM)} + 2 × ${money(zone.overhangM)}) × (${money(zone.lengthM)} + 2 × ${money(zone.overhangM)}) = ${money(area)} m²`)}
      </p>
      <ZoneTechnical zone={zone} locale={locale} onChange={onChange} />
      <div className="roof-metrics">
        <Num label={labels.bases.ridge} value={zone.ridgeM} max={1_000_000} onChange={(ridgeM) => onChange({ ...zone, ridgeM })} />
        <Num label={labels.bases.hips} value={zone.hipsM} max={1_000_000} onChange={(hipsM) => onChange({ ...zone, hipsM })} />
        <Num label={labels.bases.valleys} value={zone.valleysM} max={1_000_000} onChange={(valleysM) => onChange({ ...zone, valleysM })} />
        <Num label={labels.bases.eaves} value={zone.eavesM} max={1_000_000} onChange={(eavesM) => onChange({ ...zone, eavesM })} />
        <Num label={labels.bases.verges} value={zone.vergesM} max={1_000_000} onChange={(vergesM) => onChange({ ...zone, vergesM })} />
        <Num label={labels.bases.wall_junctions} value={zone.wallJunctionsM} max={1_000_000} onChange={(wallJunctionsM) => onChange({ ...zone, wallJunctionsM })} />
        <Num label={labels.bases.parapets} value={zone.parapetsM} max={1_000_000} onChange={(parapetsM) => onChange({ ...zone, parapetsM })} />
        <Num label={labels.bases.gutters} value={zone.guttersM} max={1_000_000} onChange={(guttersM) => onChange({ ...zone, guttersM })} />
        <Num label={labels.bases.downpipes} value={zone.downpipesM} max={1_000_000} onChange={(downpipesM) => onChange({ ...zone, downpipesM })} />
        <Num label={labels.bases.drains} value={zone.drainsCount} max={100_000} integer onChange={(drainsCount) => onChange({ ...zone, drainsCount })} />
        <Num label={labels.bases.overflows} value={zone.emergencyOverflowsCount} max={100_000} integer onChange={(emergencyOverflowsCount) => onChange({ ...zone, emergencyOverflowsCount })} />
        <Num label={labels.bases.chimneys} value={zone.chimneysCount} max={100_000} integer onChange={(chimneysCount) => onChange({ ...zone, chimneysCount })} />
        <Num label={labels.bases.skylights} value={zone.skylightsCount} max={100_000} integer onChange={(skylightsCount) => onChange({ ...zone, skylightsCount })} />
        <Num label={labels.bases.penetrations} value={zone.penetrationsCount} max={100_000} integer onChange={(penetrationsCount) => onChange({ ...zone, penetrationsCount })} />
      </div>
    </article>
  );
}

function ZoneTechnical({ zone, locale, onChange }: { zone: RoofZone; locale: Locale; onChange: (zone: RoofZone) => void }) {
  const ru = locale === 'ru';
  const coverings = zone.system === 'flat'
    ? (ru ? [['unknown', 'Не выбрано'], ['pvc_membrane', 'ПВХ-мембрана'], ['tpo_membrane', 'ТПО-мембрана'], ['epdm_membrane', 'EPDM-мембрана'], ['bituminous_roll', 'Битумный рулонный материал'], ['other', 'Другое']] : [['unknown', 'Neselectat'], ['pvc_membrane', 'Membrană PVC'], ['tpo_membrane', 'Membrană TPO'], ['epdm_membrane', 'Membrană EPDM'], ['bituminous_roll', 'Membrană bituminoasă'], ['other', 'Altul']])
    : (ru ? [['unknown', 'Не выбрано'], ['metal_tile', 'Металлочерепица'], ['standing_seam', 'Фальцевая кровля'], ['ceramic_tile', 'Керамическая черепица'], ['concrete_tile', 'Бетонная черепица'], ['bituminous_shingle', 'Битумная черепица'], ['other', 'Другое']] : [['unknown', 'Neselectat'], ['metal_tile', 'Țiglă metalică'], ['standing_seam', 'Tablă fălțuită'], ['ceramic_tile', 'Țiglă ceramică'], ['concrete_tile', 'Țiglă din beton'], ['bituminous_shingle', 'Șindrilă bituminoasă'], ['other', 'Altul']]);
  const existing = ru
    ? [['none', 'Нет'], ['unknown', 'Не определено'], ['asbestos_cement', 'Асбестоцемент / шифер'], ['metal', 'Металл'], ['tile', 'Черепица'], ['bituminous', 'Битумное покрытие'], ['membrane', 'Мембрана'], ['other', 'Другое']]
    : [['none', 'Nu există'], ['unknown', 'Neclar'], ['asbestos_cement', 'Azbociment / ardezie'], ['metal', 'Metal'], ['tile', 'Țiglă'], ['bituminous', 'Învelitoare bituminoasă'], ['membrane', 'Membrană'], ['other', 'Altul']];
  return (
    <div className="roof-zone-technical">
      <Choice label={ru ? 'Новое покрытие' : 'Învelitoare nouă'} value={zone.coveringType} options={coverings} onChange={(coveringType) => onChange({ ...zone, coveringType: coveringType as RoofZone['coveringType'] })} />
      <Choice label={ru ? 'Существующее покрытие' : 'Învelitoare existentă'} value={zone.existingCovering} options={existing} onChange={(existingCovering) => onChange({ ...zone, existingCovering: existingCovering as RoofZone['existingCovering'] })} />
      <Num label={ru ? 'Площадь локального ремонта, м²' : 'Suprafața reparației locale, m²'} value={zone.repairAreaM2} max={100_000_000} onChange={(repairAreaM2) => onChange({ ...zone, repairAreaM2 })} />
      {zone.existingCovering === 'asbestos_cement' && <Num label={ru ? 'Площадь асбестоцемента, м²' : 'Suprafața de azbociment, m²'} value={zone.asbestosAreaM2} max={100_000_000} onChange={(asbestosAreaM2) => onChange({ ...zone, asbestosAreaM2 })} />}
      <Num label={ru ? 'Толщина утепления, мм' : 'Grosimea termoizolației, mm'} value={zone.insulationThicknessMm} max={2000} onChange={(insulationThicknessMm) => onChange({ ...zone, insulationThicknessMm })} />
      <Num label={ru ? 'λ утеплителя, Вт/(м·К)' : 'λ termoizolație, W/(m·K)'} value={zone.insulationLambdaWmk} max={10} step={0.001} onChange={(insulationLambdaWmk) => onChange({ ...zone, insulationLambdaWmk })} />
      {zone.system === 'flat' && (
        <>
          <Num label={ru ? 'Уклон плоской кровли, %' : 'Panta acoperișului plat, %'} value={zone.flatSlopePct} max={100} onChange={(flatSlopePct) => onChange({ ...zone, flatSlopePct })} />
          <Num label={ru ? 'Диаметр воронки, мм' : 'Diametrul receptorului, mm'} value={zone.drainDiameterMm} max={2000} onChange={(drainDiameterMm) => onChange({ ...zone, drainDiameterMm })} />
        </>
      )}
    </div>
  );
}

function ItemCard({ item, project, locale, onChange, onDuplicate, onDelete }: { item: RoofItem; project: RoofProject; locale: Locale; onChange: (item: RoofItem) => void; onDuplicate: () => void; onDelete: () => void }) {
  const ru = locale === 'ru';
  const labels = ROOF_LABELS[locale];
  const base = roofBasisQuantity(item, project.zones);
  const qty = roofItemQuantity(item, project.zones);
  return (
    <article className={`electrical-line plumbing-route construction-item-card roof-item ${item.resourceType}`}>
      <header>
        <strong>{item.name || labels.resources[item.resourceType]}</strong>
        <span>
          <button type="button" aria-label={ru ? 'Дублировать' : 'Duplică'} onClick={onDuplicate}><Copy size={14} /></button>
          <button type="button" aria-label={ru ? 'Удалить' : 'Șterge'} onClick={onDelete}><Trash2 size={14} /></button>
        </span>
      </header>
      <div className="facade-fields">
        <span className="construction-resource-badge">{labels.resources[item.resourceType]}</span>
        <Text label={ru ? 'Позиция' : 'Poziție'} value={item.name} onChange={(name) => onChange({ ...item, name })} />
        <Choice label={ru ? 'Зона' : 'Zona'} value={item.zoneId} options={project.zones.map((zone) => [zone.id, zone.name])} onChange={(zoneId) => onChange({ ...item, zoneId })} />
        <Choice label={ru ? 'Раздел' : 'Capitol'} value={item.phaseType} options={ROOF_PHASES.map((phase) => [phase, labels.phases[phase]])} onChange={(phaseType) => onChange({ ...item, phaseType: phaseType as RoofPhaseType })} />
        <Choice label={ru ? 'Тип' : 'Tip'} value={item.resourceType} options={Object.entries(labels.resources)} onChange={(resourceType) => onChange({ ...item, resourceType: resourceType as RoofResourceType, reservePct: resourceType === 'material' ? item.reservePct : 0 })} />
        <Choice label={ru ? 'Источник количества' : 'Baza cantității'} value={item.quantityBasis} options={ROOF_BASES.map((basis) => [basis, labels.bases[basis]] as const)} onChange={(value) => { const quantityBasis = value as RoofQuantityBasis; onChange({ ...item, quantityBasis, quantityFactor: 1, unit: quantityBasis === 'manual' ? item.unit : roofBasisUnit(quantityBasis) }); }} />
        {item.quantityBasis === 'manual' ? (
          <>
            <Num label={ru ? 'Количество' : 'Cantitate'} value={item.quantity} max={100_000_000} onChange={(quantity) => onChange({ ...item, quantity })} />
            <Choice label={ru ? 'Ед.' : 'U.M.'} value={item.unit} options={ROOF_UNITS.map((unit) => [unit, labels.units[unit]])} onChange={(unit) => onChange({ ...item, unit: unit as RoofUnit })} />
          </>
        ) : (
          <>
            <div className="roof-linked-qty">
              <span>{ru ? 'База из геометрии' : 'Bază din geometrie'}</span>
              <b>{money(base)} {labels.units[roofBasisUnit(item.quantityBasis)]}</b>
            </div>
            <Num label={`${ru ? 'Расход / коэффициент' : 'Consum / coeficient'}, ${labels.units[item.unit]}/${labels.units[roofBasisUnit(item.quantityBasis)]}`} value={item.quantityFactor} max={1_000_000} step={0.0001} onChange={(quantityFactor) => onChange({ ...item, quantityFactor })} />
            <Choice label={ru ? 'Итоговая ед.' : 'U.M. finală'} value={item.unit} options={ROOF_UNITS.map((unit) => [unit, labels.units[unit]] as const)} onChange={(unit) => onChange({ ...item, unit: unit as RoofUnit })} />
          </>
        )}
        {item.resourceType === 'material' && <Num label={ru ? 'Запас / раскрой, %' : 'Rezervă / debitare, %'} value={item.reservePct} max={100} onChange={(reservePct) => onChange({ ...item, reservePct })} />}
        <Choice label={ru ? 'Источник объёма' : 'Sursa cantității'} value={item.quantitySource} options={ru ? [['unknown', 'Не указан'], ['drawings', 'Проект / чертежи'], ['measurement', 'Обмер'], ['manufacturer', 'Система производителя'], ['estimate', 'Предварительная оценка']] : [['unknown', 'Neindicată'], ['drawings', 'Proiect / planșe'], ['measurement', 'Măsurare'], ['manufacturer', 'Sistem producător'], ['estimate', 'Estimare preliminară']]} onChange={(quantitySource) => onChange({ ...item, quantitySource: quantitySource as RoofItem['quantitySource'] })} />
        <label className="facade-span"><span>{ru ? 'Описание состава / узла' : 'Descriere sistem / detaliu'}</span><textarea value={item.description} maxLength={1200} onChange={(event) => onChange({ ...item, description: event.target.value })} /></label>
      </div>
      <p className="hardware-sale">
        {ru ? 'Итоговый объём' : 'Cantitate finală'}: {money(qty)} {labels.units[item.unit]}
      </p>
    </article>
  );
}

function DeleteNotice({ locale, zone, itemCount, onCancel, onConfirm }: { locale: Locale; zone?: RoofZone; itemCount: number; onCancel: () => void; onConfirm: () => void }) {
  const ru = locale === 'ru';
  if (!zone) return null;
  return (
    <div className="facade-confirm">
      <strong>{ru ? `Удалить «${zone.name}»?` : `Ștergeți „${zone.name}”?`}</strong>
      <p>{ru ? `Исчезнут ${itemCount} позиций этой зоны.` : `Dispar ${itemCount} poziții ale zonei.`}</p>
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

function Choice({ label, value, options, onChange }: { label: string; value: string; options: ReadonlyArray<readonly string[]>; onChange: (value: string) => void }) {
  return <ToolkitSelect label={label} value={value} options={options.map(([optionValue, optionLabel]) => [optionValue, optionLabel] as const)} onChange={onChange} />;
}
function Text({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label><span>{label}</span><input value={value} maxLength={240} onChange={(event) => onChange(event.target.value)} /></label>;
}
function DateInput({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label><span>{label}</span><input type="date" value={value} onChange={(event) => onChange(event.target.value)} /></label>;
}
function Num({ label, value, max, integer, step = 0.01, onChange }: { label: string; value: number; max: number; integer?: boolean; step?: number; onChange: (value: number) => void }) {
  return <label><span>{label}</span><input type="number" min="0" max={max} step={integer ? 1 : step} value={value || ''} placeholder="0" onChange={(event) => { const next = bounded(event.target.value, max); onChange(integer ? Math.round(next) : next); }} /></label>;
}
function bounded(raw: string, max: number) { const value = Number(raw); return Number.isFinite(value) ? Math.round(Math.max(0, Math.min(max, value)) * 10000) / 10000 : 0; }
function money(value: number) { return new Intl.NumberFormat('ro-MD', { maximumFractionDigits: 2 }).format(value); }
