import { BadgeDollarSign, ChevronDown, FolderOpen, Minus, Plus, Save, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { BlueprintConfig, Locale } from '../types';
import type { MessageKey } from '../i18n';
import { displayUnit } from '../units';

export type EstimatorPriceEntry = {
  key: string;
  /** Stable semantic key used when prices are saved for reuse across projects. */
  storageKey?: string;
  description: string;
  unit: string;
  kind?: 'labor' | 'material';
  referencePrice?: number;
};

type ListProps = {
  categorySlug?: string;
  locale: Locale;
  entries: EstimatorPriceEntry[];
  values: Record<string, number>;
  onChange: (values: Record<string, number>) => void;
  title?: string;
  laborLabel?: string;
  materialLabel?: string;
  groupByKind?: boolean;
  layout?: 'default' | 'facade';
};

export function EstimatorPriceList({
  categorySlug,
  locale,
  entries,
  values,
  onChange,
  title,
  laborLabel,
  materialLabel,
  groupByKind = false,
  layout = 'default',
}: ListProps) {
  const [notice, setNotice] = useState('');
  const filled = entries.filter((entry) => (values[entry.key] ?? 0) > 0).length;
  const references = entries.filter((entry) => (entry.referencePrice ?? 0) > 0);
  const labels = locale === 'ru'
    ? { title: 'Цены сметчика', labor: 'Работы', material: 'Материалы' }
    : { title: 'Prețurile devizierului', labor: 'Manoperă', material: 'Materiale' };
  const groups = groupByKind
    ? [
        { key: 'labor', label: laborLabel ?? labels.labor, entries: entries.filter((entry) => entry.kind === 'labor') },
        { key: 'material', label: materialLabel ?? labels.material, entries: entries.filter((entry) => entry.kind !== 'labor') },
      ].filter((group) => group.entries.length > 0)
    : [{ key: 'all', label: '', entries }];

  const update = (key: string, raw: string) => {
    const next = { ...values };
    if (raw === '') delete next[key];
    else {
      const value = Number(raw);
      if (Number.isFinite(value) && value > 0) next[key] = Math.round(Math.min(value, 100_000_000) * 100) / 100;
      else delete next[key];
    }
    onChange(next);
  };

  const adjust = (key: string, direction: -1 | 1) => {
    const current = values[key] ?? 0;
    update(key, String(Math.max(0.01, Math.round((current + direction) * 100) / 100)));
  };

  const storageKey = `forma-prices-v1:${categorySlug ?? 'default'}`;
  const fillReferencePrices = () => {
    onChange({ ...values, ...Object.fromEntries(references.map((entry) => [entry.key, entry.referencePrice ?? 0])) });
    setNotice(locale === 'ru'
      ? 'Добавлены ориентировочные цены. Проверьте их перед расчётом.'
      : 'Au fost adăugate prețurile orientative. Verificați-le înainte de calcul.');
  };
  const savePrices = () => {
    try {
      const reusable = Object.fromEntries(entries.flatMap((entry) => {
        const value = values[entry.key];
        return value > 0 ? [[entry.storageKey ?? entry.key, value] as const] : [];
      }));
      localStorage.setItem(storageKey, JSON.stringify(reusable));
      setNotice(locale === 'ru' ? 'Цены сохранены в этом браузере.' : 'Prețurile au fost salvate în acest browser.');
    } catch {
      setNotice(locale === 'ru' ? 'Не удалось сохранить цены.' : 'Prețurile nu au putut fi salvate.');
    }
  };
  const loadPrices = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}') as Record<string, unknown>;
      const valid = entries.reduce<Record<string, number>>((result, entry) => {
        const value = saved[entry.storageKey ?? entry.key] ?? saved[entry.key];
        if (typeof value === 'number' && value > 0) result[entry.key] = value;
        return result;
      }, {});
      onChange({ ...values, ...valid });
      setNotice(Object.keys(valid).length
        ? (locale === 'ru' ? 'Сохранённые цены загружены.' : 'Prețurile salvate au fost încărcate.')
        : (locale === 'ru' ? 'Сохранённых цен пока нет.' : 'Nu există încă prețuri salvate.'));
    } catch {
      setNotice(locale === 'ru' ? 'Не удалось загрузить цены.' : 'Prețurile nu au putut fi încărcate.');
    }
  };

  if (entries.length === 0) return (
    <div className="empty-price-state">
      <BadgeDollarSign size={24} />
      <strong>{locale === 'ru' ? 'Сначала выберите позиции' : 'Selectați mai întâi pozițiile'}</strong>
      <p>{locale === 'ru' ? 'Вернитесь к составу сметы и добавьте нужные позиции.' : 'Reveniți la conținutul devizului și adăugați pozițiile necesare.'}</p>
    </div>
  );

  const body = (
    <>
      <div className="price-actions">
        {references.length > 0 && <button type="button" onClick={fillReferencePrices}><Sparkles size={15} />{locale === 'ru' ? 'Ориентировочные цены' : 'Prețuri orientative'}</button>}
        <button type="button" onClick={savePrices}><Save size={15} />{locale === 'ru' ? 'Сохранить мои цены' : 'Salvează prețurile mele'}</button>
        <button type="button" onClick={loadPrices}><FolderOpen size={15} />{locale === 'ru' ? 'Загрузить сохранённые' : 'Încarcă prețurile'}</button>
      </div>
      {notice && <p className="price-notice" role="status">{notice}</p>}
      <div className={`price-kind-groups${groupByKind?' separated':''}`}>{groups.map((group) => <section className="price-kind-group" key={group.key}>
        {groupByKind&&<header><strong>{group.label}</strong><small>{group.entries.filter((entry)=>(values[entry.key]??0)>0).length}/{group.entries.length}</small></header>}
        <div className="price-table-head" aria-hidden="true">
          <span>{locale === 'ru' ? 'Позиция сметы' : 'Poziție deviz'}</span>
          <span>{locale === 'ru' ? 'Цена за единицу' : 'Preț unitar'}</span>
        </div>
        <div className="price-rule-list">{group.entries.map((entry) => {
          const unit = displayUnit(entry.unit, locale);
          return <div className="price-rule" key={entry.key}>
            <span><strong>{entry.description}</strong><small>{entry.kind === 'labor' ? (laborLabel ?? labels.labor) : (materialLabel ?? labels.material)} · {unit}</small></span>
            <div className="price-stepper">
              <button type="button" aria-label={locale === 'ru' ? 'Уменьшить цену' : 'Micșorează prețul'} onClick={() => adjust(entry.key, -1)}><Minus size={14} /></button>
              <input aria-label={`${entry.description}, MDL/${unit}`} type="number" min="0.01" max="100000000" step="0.01" inputMode="decimal" placeholder="0.00" value={values[entry.key] ?? ''} onChange={(event) => update(entry.key, event.target.value)} />
              <b>MDL/{unit}</b>
              <button type="button" aria-label={locale === 'ru' ? 'Увеличить цену' : 'Mărește prețul'} onClick={() => adjust(entry.key, 1)}><Plus size={14} /></button>
            </div>
          </div>;
        })}</div>
      </section>)}</div>
    </>
  );

  if (layout === 'facade') {
    return (
      <div className="estimator-prices facade-estimator-prices">
        <div className="facade-estimator-prices-toolbar">
          <small className={filled === entries.length ? 'complete' : ''}>{filled}/{entries.length}</small>
        </div>
        {body}
      </div>
    );
  }

  return (
    <details className="form-section estimator-prices" open>
      <summary>
        <span className="section-title-inline"><i><BadgeDollarSign size={17} /></i>{title ?? labels.title}</span>
        <small className={filled === entries.length ? 'complete' : ''}>{filled}/{entries.length}</small>
        <ChevronDown size={17} />
      </summary>
      {body}
    </details>
  );
}

type Props = {
  categorySlug?: string;
  config: BlueprintConfig;
  locale: Locale;
  enabledModules: string[];
  activeRuleKeys?: string[];
  values: Record<string, number>;
  t: Record<MessageKey, string>;
  onChange: (values: Record<string, number>) => void;
  layout?: 'default' | 'facade';
  groupByKind?: boolean;
};

export function buildEstimatorPriceEntries(
  config: BlueprintConfig,
  enabledModules: string[],
  activeRuleKeys?: string[],
): EstimatorPriceEntry[] {
  const supplierKeys = new Set(config.professionalProfile?.supplierCostKeys ?? []);
  return config.pricingRules
    .filter((rule) => {
      if (supplierKeys.has(rule.qtyKey)) return false;
      const moduleKey = rule.enabledWhen?.moduleEnabled ?? rule.moduleKey;
      if (moduleKey && !enabledModules.includes(moduleKey)) return false;
      return activeRuleKeys === undefined || activeRuleKeys.includes(rule.priceKey);
    })
    .map((rule) => ({
      key: rule.priceKey,
      description: rule.description,
      unit: rule.unit,
      kind: rule.kind,
      referencePrice: rule.unitPrice,
    }));
}

export function EstimatorPrices({ categorySlug, config, locale, enabledModules, activeRuleKeys, values, t, onChange, layout, groupByKind }: Props) {
  const entries = useMemo(
    () => buildEstimatorPriceEntries(config, enabledModules, activeRuleKeys),
    [config, enabledModules, activeRuleKeys],
  );

  return <EstimatorPriceList
    categorySlug={categorySlug}
    locale={locale}
    entries={entries}
    values={values}
    onChange={onChange}
    title={t.estimatorPrices}
    laborLabel={t.labor}
    materialLabel={t.material}
    layout={layout}
    groupByKind={groupByKind}
  />;
}
