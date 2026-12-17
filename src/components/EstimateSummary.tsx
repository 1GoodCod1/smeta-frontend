import { Check, ClipboardList, X } from 'lucide-react';
import { useState } from 'react';
import type { CalculationSettings, EstimateResult, Locale, SummarySection } from '../types';

const DIRECT_PRICING = new Set(['it-hardware', 'it-web', 'constructii', 'acoperis', 'okna-dveri', 'panouri-solare']);

type Props = {
  locale: Locale;
  projectTitle: string;
  categorySlug: string;
  categoryName?: string;
  steps: SummarySection[];
  sections: SummarySection[];
  result: EstimateResult | null;
  loading: boolean;
  settings: CalculationSettings;
  materialsIncluded: boolean;
  customItemCount: number;
  blocker?: string;
  ready: boolean;
};

export function EstimateSummary(props: Props) {
  const [open, setOpen] = useState(false);
  const ru = props.locale === 'ru';
  const number = (value: number) => new Intl.NumberFormat(ru ? 'ru-RU' : 'ro-MD', { maximumFractionDigits: 0 }).format(value);
  const totals = props.result?.totals;
  const total = totals && totals.grandTotalWithVat > 0 ? totals.grandTotalWithVat : 0;
  const adjustments = totals ? totals.grandTotalWithVat - totals.subtotal : 0;
  const lines = props.result?.stages.reduce((sum, stage) => sum + stage.lines.length, 0) ?? 0;
  const pricing = props.result?.pricing;
  const pricePct = pricing && pricing.requiredCount > 0 ? Math.round((pricing.filledCount / pricing.requiredCount) * 100) : 0;
  const direct = DIRECT_PRICING.has(props.categorySlug);
  const heading = ru ? 'Сводка сметы' : 'Rezumatul devizului';

  return (
    <aside className={`estimate-summary ${open ? 'open' : ''}`} aria-label={heading}>
      <button type="button" className="estimate-summary-toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <ClipboardList size={17} />
        <span>{ru ? 'Сводка' : 'Rezumat'}</span>
        {total > 0 && <b>{number(total)} MDL</b>}
      </button>
      <div className="estimate-summary-body">
        <header>
          <strong>{heading}</strong>
          <span className={`estimate-summary-badge ${props.ready ? 'ready' : ''}`}>{props.ready ? (ru ? 'Готово к PDF' : 'Gata pentru PDF') : (ru ? 'Черновик' : 'Ciornă')}</span>
          <button type="button" className="estimate-summary-close" aria-label={ru ? 'Закрыть' : 'Închide'} onClick={() => setOpen(false)}><X size={16} /></button>
        </header>

        <section className="estimate-summary-object">
          <b>{props.projectTitle.trim() || (ru ? 'Без названия' : 'Fără titlu')}</b>
          <span>{props.categoryName || (ru ? 'Направление не выбрано' : 'Direcția nu este aleasă')}</span>
        </section>

        <section className="estimate-summary-total">
          <span>{ru ? 'Итого с НДС' : 'Total cu TVA'}</span>
          <strong className={props.loading ? 'is-loading' : undefined}>{total > 0 ? number(total) : '—'}<small>MDL</small></strong>
          {totals && total > 0 && (
            <dl>
              <div><dt>{ru ? 'Работы' : 'Lucrări'}</dt><dd>{number(totals.laborTotal)}</dd></div>
              <div><dt>{ru ? 'Материалы' : 'Materiale'}</dt><dd>{number(totals.materialTotal)}</dd></div>
              <div><dt>{ru ? 'Корректировки' : 'Ajustări'}</dt><dd>{number(adjustments)}</dd></div>
            </dl>
          )}
          <p>{ru ? `${lines} поз. · ${props.result?.stages.length ?? 0} разд.` : `${lines} poz. · ${props.result?.stages.length ?? 0} secț.`}{props.customItemCount > 0 ? (ru ? ` · своих ${props.customItemCount}` : ` · proprii ${props.customItemCount}`) : ''}</p>
        </section>

        {props.blocker && (
          <div className="estimate-summary-blocker">
            <span>{ru ? 'Чтобы продолжить' : 'Pentru a continua'}</span>
            {props.blocker}
          </div>
        )}

        <section className="estimate-summary-steps">
          <span className="estimate-summary-label">{ru ? 'Готовность' : 'Progres'}</span>
          <ol>
            {props.steps.map((step, index) => (
              <li key={step.label} className={step.status}>
                <i aria-hidden="true">{step.status === 'done' && <Check size={11} strokeWidth={3} />}</i>
                <span>{step.label}</span>
                {index === 1 && props.sections.length > 0 && (
                  <ol>
                    {props.sections.map((section) => (
                      <li key={section.label} className={section.status}>
                        <i aria-hidden="true">{section.status === 'done' && <Check size={10} strokeWidth={3} />}</i>
                        <span>{section.label}</span>
                      </li>
                    ))}
                  </ol>
                )}
                {index === 2 && pricing && pricing.requiredCount > 0 && (
                  <div className="estimate-summary-meter">
                    <em><b style={{ width: `${pricePct}%` }} /></em>
                    <small>{pricing.filledCount}/{pricing.requiredCount}</small>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </section>

        <section className="estimate-summary-terms">
          <span className="estimate-summary-label">{ru ? 'Условия' : 'Condiții'}</span>
          <dl>
            {!direct && <div><dt>{ru ? 'Наценка' : 'Adaos'}</dt><dd>{props.settings.marginPct}%</dd></div>}
            <div><dt>{ru ? 'Резерв' : 'Rezervă'}</dt><dd>{props.settings.riskReservePct}%</dd></div>
            <div><dt>{ru ? 'НДС' : 'TVA'}</dt><dd>{props.settings.vatRate}%</dd></div>
            <div><dt>{ru ? 'Материалы' : 'Materiale'}</dt><dd>{props.materialsIncluded ? (ru ? 'включены' : 'incluse') : (ru ? 'без материалов' : 'fără materiale')}</dd></div>
          </dl>
        </section>
      </div>
    </aside>
  );
}
