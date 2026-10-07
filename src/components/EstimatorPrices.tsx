import { BadgeDollarSign, ChevronDown } from 'lucide-react';
import { useMemo } from 'react';
import type { BlueprintConfig, Locale } from '../types';
import type { MessageKey } from '../i18n';
import { displayUnit } from '../units';

type Props = {
  config: BlueprintConfig;
  locale: Locale;
  enabledModules: string[];
  activeRuleKeys?: string[];
  values: Record<string, number>;
  t: Record<MessageKey, string>;
  onChange: (values: Record<string, number>) => void;
};

export function EstimatorPrices({ config, locale, enabledModules, activeRuleKeys, values, t, onChange }: Props) {
  const supplierKeys = useMemo(
    () => new Set(config.professionalProfile?.supplierCostKeys ?? []),
    [config.professionalProfile?.supplierCostKeys],
  );
  const rules = useMemo(() => config.pricingRules.filter((rule) => {
    if (supplierKeys.has(rule.qtyKey)) return false;
    const moduleKey = rule.enabledWhen?.moduleEnabled ?? rule.moduleKey;
    if (moduleKey && !enabledModules.includes(moduleKey)) return false;
    return activeRuleKeys === undefined || activeRuleKeys.includes(rule.priceKey);
  }), [config.pricingRules, enabledModules, activeRuleKeys, supplierKeys]);
  const filled = rules.filter((rule) => (values[rule.priceKey] ?? 0) > 0).length;

  const update = (key: string, raw: string) => {
    const next = { ...values };
    if (raw === '') delete next[key];
    else {
      const value = Number(raw);
      if (Number.isFinite(value) && value > 0) next[key] = Math.min(value, 100_000_000);
    }
    onChange(next);
  };

  if (rules.length === 0) return null;

  return (
    <details className="form-section estimator-prices" open>
      <summary>
        <span className="section-title-inline"><i><BadgeDollarSign size={17} /></i>{t.estimatorPrices}</span>
        <small className={filled === rules.length ? 'complete' : ''}>{filled}/{rules.length}</small>
        <ChevronDown size={17} />
      </summary>
      <p className="pricing-help">{t.estimatorPricesHelp}</p>
      <div className="price-rule-list">
        {rules.map((rule) => {
          const key = rule.priceKey;
          const unit = displayUnit(rule.unit, locale);
          return (
            <label className="price-rule" key={key}>
              <span><strong>{rule.description}</strong><small>{rule.kind === 'labor' ? t.labor : t.material} · {unit}</small></span>
              <div><input type="number" min="0.01" max="100000000" step="0.01" inputMode="decimal" placeholder="0.00" value={values[key] ?? ''} onChange={(event) => update(key, event.target.value)} /><b>MDL/{unit}</b></div>
            </label>
          );
        })}
      </div>
    </details>
  );
}
