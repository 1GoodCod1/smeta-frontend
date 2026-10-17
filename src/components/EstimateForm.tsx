import { BadgeDollarSign, ChevronDown, ListChecks, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useMemo } from 'react';
import type { BlueprintConfig, CalculationSettings, CustomEstimateItem, CustomField, EstimateResult, Locale, Room } from '../types';
import type { MessageKey } from '../i18n';
import { optionLabel } from '../i18n';
import { DynamicField } from './DynamicField';
import { RoomEditor } from './RoomEditor';
import { CategoryPricesStep } from './CategoryPricesStep';
import { EstimateCalculationWarnings } from './EstimateCalculationWarnings';
import { PavingPricesStep } from './PavingPricesStep';
import { PavingToolkit } from './PavingToolkit';
import { ConstructionPricingEditor, ConstructionToolkit } from './ConstructionToolkit';
import { SolarToolkit } from './SolarToolkit';
import { SolarPricesStep } from './SolarPricesStep';
import { FacadeToolkit } from './FacadeToolkit';
import { FacadePricesStep } from './FacadePricesStep';
import { FinishingPricesStep } from './FinishingPricesStep';
import type { CompositionSection } from '../composition';
import { SelectField } from './SelectField';
import { CustomEstimateItems } from './CustomEstimateItems';
import { PlumbingToolkit } from './PlumbingToolkit';
import { ElectricalToolkit } from './ElectricalToolkit';
import { FinishingToolkit } from './FinishingToolkit';
import { ClimateToolkit } from './ClimateToolkit';
import { ItHardwareToolkit } from './ItHardwareToolkit';
import { WebProjectPricingEditor, WebProjectToolkit } from './WebProjectToolkit';
import { RoofConditionsEditor, RoofPricingEditor, RoofToolkit } from './RoofToolkit';
import { WindowsDoorsPricingEditor, WindowsDoorsToolkit } from './WindowsDoorsToolkit';

type Props = {
  view?: 'all' | 'estimate' | 'prices' | 'options';
  locale: Locale;
  categorySlug?: string;
  categoryName: string;
  config: BlueprintConfig;
  diagnostic: Record<string, unknown>;
  rooms: Room[];
  settings: CalculationSettings;
  unitPrices: Record<string, number>;
  customItems: CustomEstimateItem[];
  requiredPriceKeys?: string[];
  t: Record<MessageKey, string>;
  onDiagnostic: (value: Record<string, unknown>) => void;
  onRooms: (rooms: Room[]) => void;
  onSettings: (settings: CalculationSettings) => void;
  onUnitPrices: (prices: Record<string, number>) => void;
  onCustomItems: (items: CustomEstimateItem[]) => void;
  onClear: () => void;
  projectTitle?: string;
  onProjectTitle?: (value: string) => void;
  result?: EstimateResult | null;
  savedAt?: string;
  onLeave?: () => void;
  onExport?: () => void;
  compositionSection?: CompositionSection;
  onCompositionSection?: (section: CompositionSection) => void;
};

export function EstimateForm(props: Props) {
  const { config, diagnostic, locale, t } = props;
  const view = props.view ?? 'all';
  const showEstimate = view === 'all' || view === 'estimate';
  const showPrices = view === 'all' || view === 'prices';
  const showOptions = view === 'all' || view === 'options';
  const showAccessDifficulty = Boolean(config.accessDifficultyImpact);
  const showUrgency = Boolean(config.urgencyImpact);
  const showSiteFloor = config.siteFloorApplicable === true;
  const isPlumbing = props.categorySlug === 'santehnika';
  const isElectrical = props.categorySlug === 'elektrika';
  const isFinishing = props.categorySlug === 'lucrari-finisaj';
  const isFacade = props.categorySlug === 'fatade';
  const isClimate = props.categorySlug === 'clima';
  const isItHardware = props.categorySlug === 'it-hardware';
  const isItWeb = props.categorySlug === 'it-web';
  const isConstruction = props.categorySlug === 'constructii';
  const isRoof = props.categorySlug === 'acoperis';
  const isWindowsDoors = props.categorySlug === 'okna-dveri';
  const isSolar = props.categorySlug === 'panouri-solare';
  const isPaving = props.categorySlug === 'pavaj';
  const usesDirectProjectPricing = isItHardware || isItWeb || isConstruction || isRoof || isWindowsDoors || isSolar;
  const usesStructuredToolkit = isPlumbing || isElectrical || isFinishing || isFacade || isClimate || isItHardware || isItWeb || isConstruction || isRoof || isWindowsDoors || isSolar || isPaving;
  const enabled = Array.isArray(diagnostic.enabledWorkModules)
    ? diagnostic.enabledWorkModules.filter((item): item is string => typeof item === 'string')
    : [];

  const fields = useMemo(() => {
    const map = new Map<string, CustomField>();
    for (const field of config.customFields ?? []) map.set(field.key, field);
    for (const question of config.diagnosticQuestions) {
      if (!map.has(question.key)) map.set(question.key, { ...question, required: false });
    }
    return [...map.values()].filter((field) => {
      const related = config.workModules?.filter((module) => module.fieldKeys.includes(field.key)) ?? [];
      if (related.length && !related.some((module) => enabled.includes(module.key))) return false;
      if (field.dependentOnKey) {
        const parent = diagnostic[field.dependentOnKey];
        if (field.dependentOnValues?.length) return field.dependentOnValues.includes(String(parent ?? ''));
        return Boolean(parent);
      }
      return true;
    });
  }, [config, diagnostic, enabled]);

  const groups = useMemo(() => {
    const result = new Map<string, CustomField[]>();
    for (const field of fields) {
      const key = field.section || t.other;
      result.set(key, [...(result.get(key) ?? []), field]);
    }
    return [...result.entries()];
  }, [fields, t.other]);

  const updateField = (key: string, value: unknown) => props.onDiagnostic({ ...diagnostic, [key]: value });
  const toggleModule = (key: string) => {
    const next = enabled.includes(key) ? enabled.filter((item) => item !== key) : [...enabled, key];
    props.onDiagnostic({ ...diagnostic, enabledWorkModules: next });
  };

  return (
    <main className={`estimate-form estimate-view-${view} ${showPrices && !usesDirectProjectPricing ? 'toolkit-prices-form facade-prices-form' : ''} ${isSolar?'solar-estimate-form':''} ${isWindowsDoors?'joinery-estimate-form':''} ${isItWeb?'web-estimate-form':''} ${isRoof?'roof-estimate-form':''}`}>
      {showEstimate && <>
      {view === 'all' && (
      <div className="category-hero">
        <div className="hero-copy">
          <h1>{props.categoryName}</h1>
          <p>{config.professionalProfile?.summary}</p>
        </div>
        <div className="hero-overview">
          <button className="hero-reset" type="button" title={t.clear} onClick={props.onClear}><RotateCcw size={16} /><span>{t.clear}</span></button>
          <div className="hero-stat"><strong>{config.workModules?.length ?? 0}</strong><span>{t.modules}</span></div>
          <div className="hero-price-basis"><BadgeDollarSign size={16} /><span>{t.priceBasis}</span></div>
        </div>
      </div>
      )}

      {isPaving && props.compositionSection != null && props.onCompositionSection && (
        <PavingToolkit
          locale={locale}
          diagnostic={diagnostic}
          onApplyDiagnostic={props.onDiagnostic}
          section={props.compositionSection}
          onSectionChange={props.onCompositionSection}
          result={props.result}
        />
      )}

      {isConstruction && props.compositionSection != null && props.onCompositionSection && (
        <ConstructionToolkit
          locale={locale}
          diagnostic={diagnostic}
          onApplyDiagnostic={props.onDiagnostic}
          section={props.compositionSection}
          onSectionChange={props.onCompositionSection}
          result={props.result}
        />
      )}

      {isRoof && props.compositionSection != null && props.onCompositionSection && (
        <RoofToolkit
          locale={locale}
          diagnostic={diagnostic}
          onApplyDiagnostic={props.onDiagnostic}
          section={props.compositionSection}
          onSectionChange={props.onCompositionSection}
          result={props.result}
        />
      )}

      {isWindowsDoors && props.compositionSection != null && props.onCompositionSection && (
        <WindowsDoorsToolkit
          locale={locale}
          diagnostic={diagnostic}
          onApplyDiagnostic={props.onDiagnostic}
          section={props.compositionSection}
          onSectionChange={props.onCompositionSection}
          result={props.result}
        />
      )}

      {isSolar && props.compositionSection != null && props.onCompositionSection && (
        <SolarToolkit
          locale={locale}
          diagnostic={diagnostic}
          onApplyDiagnostic={props.onDiagnostic}
          section={props.compositionSection}
          onSectionChange={props.onCompositionSection}
          result={props.result}
        />
      )}

      {props.categorySlug === 'fatade' && props.compositionSection != null && props.onCompositionSection && (
        <FacadeToolkit
          locale={locale}
          diagnostic={diagnostic}
          onApplyDiagnostic={props.onDiagnostic}
          projectTitle={props.projectTitle}
          onProjectTitle={props.onProjectTitle}
          settings={props.settings}
          result={props.result}
          section={props.compositionSection}
          onSectionChange={props.onCompositionSection}
          workModules={config.workModules}
        />
      )}

      {isClimate && props.compositionSection != null && props.onCompositionSection && (
        <ClimateToolkit
          locale={locale}
          diagnostic={diagnostic}
          onApplyDiagnostic={props.onDiagnostic}
          section={props.compositionSection}
          onSectionChange={props.onCompositionSection}
          customItems={props.customItems}
          onCustomItems={props.onCustomItems}
          result={props.result}
        />
      )}

      {isPlumbing && props.compositionSection != null && props.onCompositionSection && (
        <PlumbingToolkit
          locale={locale}
          diagnostic={diagnostic}
          onApplyDiagnostic={props.onDiagnostic}
          section={props.compositionSection}
          onSectionChange={props.onCompositionSection}
          customItems={props.customItems}
          onCustomItems={props.onCustomItems}
          result={props.result}
        />
      )}

      {isElectrical && props.compositionSection != null && props.onCompositionSection && (
        <ElectricalToolkit
          locale={locale}
          diagnostic={diagnostic}
          onApplyDiagnostic={props.onDiagnostic}
          section={props.compositionSection}
          onSectionChange={props.onCompositionSection}
          customItems={props.customItems}
          onCustomItems={props.onCustomItems}
          result={props.result}
        />
      )}

      {isFinishing && props.compositionSection != null && props.onCompositionSection && (
        <FinishingToolkit
          locale={locale}
          diagnostic={diagnostic}
          onApplyDiagnostic={props.onDiagnostic}
          section={props.compositionSection}
          onSectionChange={props.onCompositionSection}
          result={props.result}
          customItems={props.customItems}
          onCustomItems={props.onCustomItems}
        />
      )}

      {isItHardware && props.compositionSection != null && props.onCompositionSection && (
        <ItHardwareToolkit
          locale={locale}
          diagnostic={diagnostic}
          onApplyDiagnostic={props.onDiagnostic}
          section={props.compositionSection}
          onSectionChange={props.onCompositionSection}
          result={props.result}
        />
      )}

      {isItWeb && props.compositionSection != null && props.onCompositionSection && (
        <WebProjectToolkit
          locale={locale}
          diagnostic={diagnostic}
          onApplyDiagnostic={props.onDiagnostic}
          section={props.compositionSection}
          onSectionChange={props.onCompositionSection}
          result={props.result}
        />
      )}

      {!usesStructuredToolkit && !!config.workModules?.length && (
        <section className="form-section modules-section">
          <div className="section-title"><span><ListChecks size={16} /></span><h3>{t.modules}</h3><small>{enabled.length}/{config.workModules.length}</small></div>
          <div className="module-grid">
            {config.workModules.map((module) => (
              <label key={module.key} className={`module-check ${enabled.includes(module.key) ? 'active' : ''}`}>
                <input type="checkbox" checked={enabled.includes(module.key)} onChange={() => toggleModule(module.key)} />
                <span>{module.label}</span>
              </label>
            ))}
          </div>
        </section>
      )}

      {config.professionalProfile?.usesRoomPlan && (
        <RoomEditor
          rooms={props.rooms}
          onChange={props.onRooms}
          labels={{ title: t.rooms, add: t.addRoom, room: t.room, width: t.width, length: t.length, area: t.area, remove: t.delete }}
        />
      )}

      {!usesStructuredToolkit && groups.map(([section, sectionFields]) => {
        const isProfessional = sectionFields.some((field) => field.professional);
        const helpCounts = new Map<string, number>();
        for (const field of sectionFields) {
          if (field.helpText) helpCounts.set(field.helpText, (helpCounts.get(field.helpText) ?? 0) + 1);
        }
        const repeatedHelp = new Set([...helpCounts].filter(([, count]) => count > 1).map(([text]) => text));
        return (
        <details className={`form-section field-section ${isProfessional ? 'professional-section' : ''}`} key={section} open={!isProfessional}>
          <summary><span>{section}</span><small>{sectionFields.length}</small><ChevronDown size={16} /></summary>
          {repeatedHelp.size > 0 && <div className="section-help">{[...repeatedHelp].map((text) => <p key={text}>{text}</p>)}</div>}
          <div className="fields-grid">
            {sectionFields.map((field) => (
              <DynamicField
                key={field.key}
                field={field.helpText && repeatedHelp.has(field.helpText) ? { ...field, helpText: undefined } : field}
                locale={locale}
                value={diagnostic[field.key]}
                yes={t.yes}
                no={t.no}
                onChange={(value) => updateField(field.key, value)}
              />
            ))}
          </div>
        </details>
      );})}
      {!usesStructuredToolkit && (
        <CustomEstimateItems locale={locale} mode="structure" items={props.customItems} onChange={props.onCustomItems} />
      )}
      </>}

      {showPrices && <>
        {isFacade ? (
          <FacadePricesStep
            locale={locale}
            categorySlug={props.categorySlug ?? 'fatade'}
            config={config}
            diagnostic={diagnostic}
            enabledModules={enabled}
            requiredPriceKeys={props.requiredPriceKeys?.length ? props.requiredPriceKeys : undefined}
            unitPrices={props.unitPrices}
            t={t}
            onApplyDiagnostic={props.onDiagnostic}
            onUnitPrices={props.onUnitPrices}
            customItemsSlot={
              <CustomEstimateItems locale={locale} mode="pricing" variant="sheet" items={props.customItems} onChange={props.onCustomItems} />
            }
          />
        ) : isPaving ? (
          <PavingPricesStep
            locale={locale}
            categorySlug={props.categorySlug ?? 'pavaj'}
            config={config}
            diagnostic={diagnostic}
            enabledModules={enabled}
            requiredPriceKeys={props.requiredPriceKeys?.length ? props.requiredPriceKeys : undefined}
            unitPrices={props.unitPrices}
            t={t}
            onApplyDiagnostic={props.onDiagnostic}
            onUnitPrices={props.onUnitPrices}
            warningsSlot={<EstimateCalculationWarnings locale={locale} result={props.result} variant="compact" />}
            customItemsSlot={
              <CustomEstimateItems locale={locale} mode="pricing" variant="sheet" items={props.customItems} onChange={props.onCustomItems} />
            }
          />
        ) : isFinishing ? (
          <FinishingPricesStep
            locale={locale}
            categorySlug={props.categorySlug ?? 'lucrari-finisaj'}
            config={config}
            diagnostic={diagnostic}
            enabledModules={enabled}
            requiredPriceKeys={props.requiredPriceKeys?.length ? props.requiredPriceKeys : undefined}
            unitPrices={props.unitPrices}
            t={t}
            onApplyDiagnostic={props.onDiagnostic}
            onUnitPrices={props.onUnitPrices}
            customItemsSlot={
              <CustomEstimateItems locale={locale} mode="pricing" variant="sheet" items={props.customItems} onChange={props.onCustomItems} />
            }
          />
        ) : usesDirectProjectPricing ? (
          <>
            {isSolar ? (
              <SolarPricesStep
                locale={locale}
                categorySlug={props.categorySlug ?? 'panouri-solare'}
                diagnostic={diagnostic}
                t={t}
                onApplyDiagnostic={props.onDiagnostic}
                warningsSlot={<EstimateCalculationWarnings locale={locale} result={props.result} max={8} variant="compact" />}
                customItemsSlot={
                  <CustomEstimateItems locale={locale} mode="pricing" variant="sheet" items={props.customItems} onChange={props.onCustomItems} />
                }
              />
            ) : (
              <>
            {(isConstruction || isPaving) && <EstimateCalculationWarnings locale={locale} result={props.result} max={8} variant="compact" />}
            {isConstruction && (
              <section className="form-section it-direct-pricing-note">
                <BadgeDollarSign size={22} />
                <div>
                  <strong>{locale === 'ru' ? 'Цены по позициям строительства' : 'Prețuri pe pozițiile de construcție'}</strong>
                  <p>{locale === 'ru' ? 'Документы (CU, autorizație) и график оплаты — во вкладке «Документы и оплата» в составе сметы.' : 'Documentele (CU, autorizație) și graficul de plată — la „Documente & plăți” în conținutul devizului.'}</p>
                </div>
              </section>
            )}
            <CustomEstimateItems locale={locale} mode="pricing" items={props.customItems} onChange={props.onCustomItems} />
            {isWindowsDoors&&<WindowsDoorsPricingEditor locale={locale} diagnostic={diagnostic} onApplyDiagnostic={props.onDiagnostic}/>}
            {isItWeb&&<WebProjectPricingEditor locale={locale} diagnostic={diagnostic} onApplyDiagnostic={props.onDiagnostic}/>}
            {isConstruction&&<ConstructionPricingEditor locale={locale} diagnostic={diagnostic} onApplyDiagnostic={props.onDiagnostic}/>}
            {isRoof&&<RoofPricingEditor locale={locale} diagnostic={diagnostic} onApplyDiagnostic={props.onDiagnostic}/>}
            {isItHardware && (
              <section className="form-section it-direct-pricing-note">
                <BadgeDollarSign size={22} />
                <div>
                  <strong>{locale === 'ru' ? 'Цены — в составе сметы (комплектация и работы)' : 'Prețurile — în conținutul devizului (componente și servicii)'}</strong>
                  <p>{locale === 'ru' ? 'Отдельный прайс-лист не нужен: закупка, наценка и услуги задаются на вкладках «Комплектация» и «Работы». Здесь можно добавить только доп. позиции.' : 'Nu este nevoie de listă separată: achiziția, adaosul și serviciile se indică la „Componente” și „Servicii”. Aici puteți adăuga doar poziții suplimentare.'}</p>
                </div>
              </section>
            )}
              </>
            )}
          </>
        ) : (
          <CategoryPricesStep
            locale={locale}
            categorySlug={props.categorySlug ?? ''}
            config={config}
            enabledModules={enabled}
            requiredPriceKeys={props.requiredPriceKeys?.length ? props.requiredPriceKeys : undefined}
            unitPrices={props.unitPrices}
            t={t}
            onUnitPrices={props.onUnitPrices}
            customItemsSlot={
              <CustomEstimateItems locale={locale} mode="pricing" variant="sheet" items={props.customItems} onChange={props.onCustomItems} />
            }
          />
        )}
      </>}

      {showOptions && <><div className="options-configurator">
      {(isPaving || isConstruction || isSolar) && <EstimateCalculationWarnings locale={locale} result={props.result} max={8} variant="compact" />}
      {isConstruction && (
        <section className="form-section it-direct-pricing-note">
          <SlidersHorizontal size={22} />
          <div>
            <strong>{locale === 'ru' ? 'Условия расчёта' : 'Condiții de calcul'}</strong>
            <p>{locale === 'ru'
              ? 'Наценка уже в ценах позиций. Резерв и НДС применяются к итогу. Юридические условия — в составе сметы.'
              : 'Adaosul este deja în prețurile pozițiilor. Rezerva și TVA se aplică la total. Condițiile juridice — în conținutul devizului.'}</p>
          </div>
        </section>
      )}
      {isRoof && <RoofConditionsEditor locale={locale} diagnostic={diagnostic} onApplyDiagnostic={props.onDiagnostic} />}
      <section className="form-section options-main">
        <div className="section-title"><span><SlidersHorizontal size={16} /></span><h3>{t.conditions}</h3></div>
        <div className="fields-grid compact-fields">
          {showAccessDifficulty && !usesDirectProjectPricing && <SelectField label={t.access} value={props.settings.accessDifficulty} options={['easy','medium','difficult'].map((value) => ({ value, label: t[value as MessageKey] ?? optionLabel(value, locale) }))} onChange={(value) => props.onSettings({ ...props.settings, accessDifficulty: value as CalculationSettings['accessDifficulty'] })} />}
          {showUrgency && !usesDirectProjectPricing && <SelectField label={t.urgency} value={props.settings.urgency} options={['normal','urgent','emergency'].map((value) => ({ value, label: t[value as MessageKey] ?? optionLabel(value, locale) }))} onChange={(value) => props.onSettings({ ...props.settings, urgency: value as CalculationSettings['urgency'] })} />}
          {showSiteFloor && !usesDirectProjectPricing && <NumberSetting label={t.floor} value={props.settings.siteFloor} max={200} onChange={(siteFloor) => props.onSettings({ ...props.settings, siteFloor })} />}
          {!usesDirectProjectPricing && <NumberSetting label={t.margin} value={props.settings.marginPct} max={50} suffix="%" onChange={(marginPct) => props.onSettings({ ...props.settings, marginPct })} />}
          <NumberSetting label={t.reserve} value={props.settings.riskReservePct} max={30} suffix="%" onChange={(riskReservePct) => props.onSettings({ ...props.settings, riskReservePct })} />
          <SelectField label={t.vat} value={String(props.settings.vatRate)} options={[{ value: '0', label: '0%' }, { value: '20', label: '20%' }]} onChange={(value) => props.onSettings({ ...props.settings, vatRate: Number(value) })} />
        </div>
      </section>

      {!usesDirectProjectPricing && <section className="form-section options-extra">
        <div className="section-title"><span><BadgeDollarSign size={16} /></span><h3>{config.estimatorOnlyPricing ? t.additionalSettings : t.customPricing}</h3></div>
        <div className="fields-grid compact-fields">
          {!config.estimatorOnlyPricing && <NumberSetting label={t.customTotal} value={Number(diagnostic.customLaborTotal ?? 0)} max={10000000} suffix="MDL" onChange={(value) => updateField('customLaborTotal', value)} />}
          <OptionalNumberSetting
            label={t.customDuration}
            value={typeof diagnostic.customDurationDays === 'number' ? diagnostic.customDurationDays : undefined}
            max={3650}
            suffix={t.days}
            placeholder={locale === 'ru' ? 'Не указан' : 'Neindicată'}
            onChange={(value) => updateField('customDurationDays', value)}
          />
          <label className="toggle-field inline-toggle"><span><strong>{t.materials}</strong></span><button type="button" role="switch" aria-checked={diagnostic.materialIncluded !== false} className={`switch ${diagnostic.materialIncluded !== false ? 'on' : ''}`} onClick={() => updateField('materialIncluded', diagnostic.materialIncluded === false)}><span /><b>{diagnostic.materialIncluded !== false ? t.yes : t.no}</b></button></label>
        </div>
      </section>}
      </div></>}

    </main>
  );
}

function NumberSetting({ label, value, max, suffix, onChange }: { label: string; value: number; max: number; suffix?: string; onChange: (value: number) => void }) {
  return <label className="input-field"><span>{label}</span><div className="input-with-unit"><input type="number" min="0" max={max} step="0.1" value={value} onChange={(e) => {
    const parsed = Number(e.target.value);
    onChange(Math.min(max, Math.max(0, Number.isFinite(parsed) ? parsed : 0)));
  }} />{suffix && <b>{suffix}</b>}</div></label>;
}

function OptionalNumberSetting({ label, value, max, suffix, placeholder, onChange }: { label: string; value?: number; max: number; suffix?: string; placeholder?: string; onChange: (value: number | undefined) => void }) {
  return <label className="input-field"><span>{label}</span><div className="input-with-unit"><input type="number" min="0.1" max={max} step="0.1" value={value ?? ''} placeholder={placeholder} onChange={(event) => {
    if (event.target.value === '') {
      onChange(undefined);
      return;
    }
    const parsed = Number(event.target.value);
    if (!Number.isFinite(parsed)) return;
    onChange(Math.min(max, Math.max(0.1, parsed)));
  }} />{suffix && <b>{suffix}</b>}</div></label>;
}
