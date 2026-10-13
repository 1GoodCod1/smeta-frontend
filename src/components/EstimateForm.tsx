import { BadgeDollarSign, ChevronDown, ListChecks, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useMemo } from 'react';
import type { BlueprintConfig, CalculationSettings, CustomEstimateItem, CustomField, Locale, Room } from '../types';
import type { MessageKey } from '../i18n';
import { optionLabel } from '../i18n';
import { DynamicField } from './DynamicField';
import { RoomEditor } from './RoomEditor';
import { EstimatorPrices } from './EstimatorPrices';
import { PavingToolkit } from './PavingToolkit';
import { ConstructionToolkit } from './ConstructionToolkit';
import { SolarToolkit } from './SolarToolkit';
import { FacadeToolkit } from './FacadeToolkit';
import { SelectField } from './SelectField';
import { CustomEstimateItems } from './CustomEstimateItems';
import { PlumbingToolkit } from './PlumbingToolkit';
import { ElectricalToolkit } from './ElectricalToolkit';
import { FinishingToolkit } from './FinishingToolkit';
import { ClimateToolkit } from './ClimateToolkit';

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
  const usesStructuredToolkit = isPlumbing || isElectrical || isFinishing || isFacade || isClimate;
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
    <main className={`estimate-form estimate-view-${view}`}>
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

      {props.categorySlug === 'pavaj' && (
        <PavingToolkit
          locale={locale}
          diagnostic={diagnostic}
          workModules={config.workModules}
          onApplyDiagnostic={props.onDiagnostic}
        />
      )}

      {props.categorySlug === 'constructii' && (
        <ConstructionToolkit
          locale={locale}
          diagnostic={diagnostic}
          workModules={config.workModules}
          onApplyDiagnostic={props.onDiagnostic}
        />
      )}

      {props.categorySlug === 'panouri-solare' && (
        <SolarToolkit
          locale={locale}
          diagnostic={diagnostic}
          workModules={config.workModules}
          onApplyDiagnostic={props.onDiagnostic}
        />
      )}

      {props.categorySlug === 'fatade' && (
        <FacadeToolkit
          locale={locale}
          diagnostic={diagnostic}
          workModules={config.workModules}
          onApplyDiagnostic={props.onDiagnostic}
        />
      )}

      {isClimate && (
        <ClimateToolkit
          locale={locale}
          diagnostic={diagnostic}
          onApplyDiagnostic={props.onDiagnostic}
        />
      )}

      {isPlumbing && (
        <PlumbingToolkit
          locale={locale}
          diagnostic={diagnostic}
          onApplyDiagnostic={props.onDiagnostic}
        />
      )}

      {isElectrical && (
        <ElectricalToolkit
          locale={locale}
          diagnostic={diagnostic}
          onApplyDiagnostic={props.onDiagnostic}
        />
      )}

      {isFinishing && (
        <FinishingToolkit
          locale={locale}
          diagnostic={diagnostic}
          onApplyDiagnostic={props.onDiagnostic}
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
      <CustomEstimateItems locale={locale} mode="structure" items={props.customItems} onChange={props.onCustomItems} />
      </>}

      {showPrices && <>
        <EstimatorPrices categorySlug={props.categorySlug} config={config} locale={locale} enabledModules={enabled} activeRuleKeys={props.requiredPriceKeys} values={props.unitPrices} t={t} onChange={props.onUnitPrices} />
        <CustomEstimateItems locale={locale} mode="pricing" items={props.customItems} onChange={props.onCustomItems} />
      </>}

      {showOptions && <div className="options-configurator">
      <section className="form-section options-main">
        <div className="section-title"><span><SlidersHorizontal size={16} /></span><h3>{t.conditions}</h3></div>
        <div className="fields-grid compact-fields">
          {showAccessDifficulty && <SelectField label={t.access} value={props.settings.accessDifficulty} options={['easy','medium','difficult'].map((value) => ({ value, label: t[value as MessageKey] ?? optionLabel(value, locale) }))} onChange={(value) => props.onSettings({ ...props.settings, accessDifficulty: value as CalculationSettings['accessDifficulty'] })} />}
          {showUrgency && <SelectField label={t.urgency} value={props.settings.urgency} options={['normal','urgent','emergency'].map((value) => ({ value, label: t[value as MessageKey] ?? optionLabel(value, locale) }))} onChange={(value) => props.onSettings({ ...props.settings, urgency: value as CalculationSettings['urgency'] })} />}
          {showSiteFloor && <NumberSetting label={t.floor} value={props.settings.siteFloor} max={200} onChange={(siteFloor) => props.onSettings({ ...props.settings, siteFloor })} />}
          <NumberSetting label={t.margin} value={props.settings.marginPct} max={50} suffix="%" onChange={(marginPct) => props.onSettings({ ...props.settings, marginPct })} />
          <NumberSetting label={t.reserve} value={props.settings.riskReservePct} max={30} suffix="%" onChange={(riskReservePct) => props.onSettings({ ...props.settings, riskReservePct })} />
          <SelectField label={t.vat} value={String(props.settings.vatRate)} options={[{ value: '0', label: '0%' }, { value: '20', label: '20%' }]} onChange={(value) => props.onSettings({ ...props.settings, vatRate: Number(value) })} />
        </div>
      </section>

      <section className="form-section options-extra">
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
      </section>
      </div>}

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
