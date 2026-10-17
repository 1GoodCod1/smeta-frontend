import { AlertCircle } from 'lucide-react';
import type { EstimateResult, Locale } from '../types';
import { formatWarning } from '../i18n';

type Props = {
  locale: Locale;
  result: EstimateResult | null | undefined;
  max?: number;
  /** Neutral compact block for toolkit price sheets (no wizard section-title styling). */
  variant?: 'default' | 'compact';
};

export function EstimateCalculationWarnings({ locale, result, max = 6, variant = 'default' }: Props) {
  const ru = locale === 'ru';
  const warnings = (result?.warnings ?? []).filter((item) => item.severity === 'warning' || item.severity === 'info');
  if (!warnings.length) return null;

  const items = warnings.slice(0, max).map((warning) => (
    <li key={warning.key} className={`severity-${warning.severity}`}>
      {formatWarning(warning, locale)}
    </li>
  ));

  if (variant === 'compact') {
    return (
      <aside className="fp-calc-warnings" role="status">
        <header className="fp-calc-warnings-head">
          <AlertCircle size={16} strokeWidth={2} aria-hidden />
          <strong>{ru ? 'Проверки расчёта' : 'Verificări de calcul'}</strong>
          <span className="fp-calc-warnings-count">{warnings.length}</span>
        </header>
        <ul className="fp-calc-warnings-list">{items}</ul>
      </aside>
    );
  }

  return (
    <aside className="form-section estimate-calc-warnings" role="status">
      <div className="section-title">
        <span><AlertCircle size={16} /></span>
        <h3>{ru ? 'Проверки расчёта' : 'Verificări de calcul'}</h3>
        <small>{warnings.length}</small>
      </div>
      <ul className="estimate-warning-list">{items}</ul>
    </aside>
  );
}
