import { Children, type ReactNode } from 'react';
import type { CompositionSection } from '../../composition';
import type { EstimateResult, Locale } from '../../types';

export type ReviewIssue = {
  level: 'critical' | 'warning' | 'info';
  text: string;
  step: CompositionSection | number;
};

export function formatReviewMoney(value: number): string {
  return new Intl.NumberFormat('ro-MD', { maximumFractionDigits: 2 }).format(value);
}

export function mergeReviewIssues(
  local: ReadonlyArray<{ level: 'critical' | 'warning' | 'info'; text: string; step: CompositionSection | number }>,
  result?: EstimateResult | null,
  apiStep: CompositionSection = 5,
): ReviewIssue[] {
  const api: ReviewIssue[] = (result?.warnings ?? []).map((warning) => ({
    level: warning.severity === 'warning' ? 'warning' : 'info',
    text: warning.message,
    step: apiStep,
  }));
  return [...local, ...api];
}

export function ToolkitReviewShell({ children }: { children: ReactNode }) {
  const sections = Children.toArray(children);
  return <div className="facade-review facade-review-compact">{sections.at(-1)}</div>;
}

export function ToolkitReviewSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3>{title}</h3>
      {children}
    </section>
  );
}

export function ToolkitReviewResultMoney({ locale, result }: { locale: Locale; result: EstimateResult }) {
  const ru = locale === 'ru';
  return (
    <div className="facade-metrics facade-metrics-money">
      <span><b>{formatReviewMoney(result.totals.laborTotal)}</b><small>{ru ? 'работы' : 'manoperă'}</small></span>
      <span><b>{formatReviewMoney(result.resourceTotals?.material ?? result.totals.materialTotal)}</b><small>{ru ? 'материалы' : 'materiale'}</small></span>
      <span><b>{formatReviewMoney((result.resourceTotals?.equipment ?? 0) + (result.resourceTotals?.subcontract ?? 0))}</b><small>{ru ? 'прочие' : 'altele'}</small></span>
      <span><b>{formatReviewMoney(result.totals.grandTotalWithVat)}</b><small>{ru ? 'итог' : 'total'}</small></span>
    </div>
  );
}

export function ToolkitReviewCalculationStages({ locale, result }: { locale: Locale; result: EstimateResult }) {
  const ru = locale === 'ru';
  if (!result.stages.length) return null;
  return (
    <ToolkitReviewSection title={ru ? 'Позиции расчёта' : 'Pozițiile calculului'}>
      {result.stages.map((stage) => (
        <details key={stage.code} open>
          <summary>{stage.name}</summary>
          <div className="facade-table">
            {stage.lines.map((line) => (
              <div key={line.ruleKey} className="facade-line">
                <strong>{line.description}</strong>
                <span>{line.qty} {line.unit} × {formatReviewMoney(line.unitPrice)}</span>
                <b>{formatReviewMoney(line.lineTotal)} MDL</b>
              </div>
            ))}
          </div>
        </details>
      ))}
    </ToolkitReviewSection>
  );
}

export function ToolkitReviewIssues({
  locale,
  issues,
  onJump,
  emptyMessage,
}: {
  locale: Locale;
  issues: ReviewIssue[];
  onJump: (step: CompositionSection) => void;
  emptyMessage?: string;
}) {
  const ru = locale === 'ru';
  const fallback = ru ? 'Критических ошибок геометрии нет.' : 'Nu sunt erori critice de geometrie.';
  const actionableIssues = issues.filter((issue) => issue.level !== 'info');
  return (
    <section className="review-verdict">
      <h3>{ru ? 'Результат проверки' : 'Rezultatul verificării'}</h3>
      <p className="review-privacy-note">
        {ru
          ? 'Показан только итог. Внутренние правила расчёта и технические детали скрыты.'
          : 'Este afișat doar rezultatul. Regulile interne de calcul și detaliile tehnice sunt ascunse.'}
      </p>
      {!actionableIssues.length && <p className="finishing-calc-note">{emptyMessage ?? fallback}</p>}
      {actionableIssues.slice(0, 3).map((issue, index) => (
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
            <button type="button" onClick={() => onJump(issue.step as CompositionSection)}>
              {ru ? 'Исправить' : 'Corectează'}
            </button>
          )}
        </div>
      ))}
      {actionableIssues.length > 3 && (
        <p className="review-more-issues">
          {ru ? `Ещё замечаний: ${actionableIssues.length - 3}` : `Alte observații: ${actionableIssues.length - 3}`}
        </p>
      )}
    </section>
  );
}
