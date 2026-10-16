import { BadgeDollarSign, Receipt } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Locale } from '../../types';
import type { EstimatorPriceEntry } from '../EstimatorPrices';
import { ToolkitUnitPrices } from './ToolkitUnitPrices';

export type ToolkitPricesHeroStat = {
  filled: number;
  total: number;
  label: string;
  kind: 'unit' | 'lump';
};

type Props = {
  locale: Locale;
  categorySlug: string;
  sheetClassName?: string;
  unitPricesTitle: string;
  entries: EstimatorPriceEntry[];
  unitPrices: Record<string, number>;
  laborLabel: string;
  materialLabel: string;
  onUnitPrices: (values: Record<string, number>) => void;
  stats: ToolkitPricesHeroStat[];
  extrasSlot?: ReactNode;
  unitCardPrefix?: ReactNode;
  customItemsSlot?: ReactNode;
};

export function ToolkitPricesStep({
  locale,
  categorySlug,
  sheetClassName,
  unitPricesTitle,
  entries,
  unitPrices,
  laborLabel,
  materialLabel,
  onUnitPrices,
  stats,
  extrasSlot,
  unitCardPrefix,
  customItemsSlot,
}: Props) {
  const ru = locale === 'ru';

  return (
    <section className={['toolkit-sheet', 'facade-sheet', 'facade-prices-sheet', sheetClassName].filter(Boolean).join(' ')}>
      <header className="fp-hero">
        <div className="fp-hero-copy">
          <h2>{ru ? 'Цены' : 'Prețuri'}</h2>
        </div>
        <div className="fp-hero-stats">
          {stats.map((stat) => {
            const done = stat.total > 0 && stat.filled === stat.total;
            const Icon = stat.kind === 'lump' ? BadgeDollarSign : Receipt;
            return (
              <div key={`${stat.kind}-${stat.label}`} className={`fp-stat${done ? ' done' : ''}`}>
                <Icon size={18} />
                <b>{stat.filled}/{stat.total || 0}</b>
                <small>{stat.label}</small>
              </div>
            );
          })}
        </div>
      </header>

      <div className="fp-layout">
        {extrasSlot}

        <article className="facade-card fp-unit-card">
          <header className="facade-card-head fp-unit-head">
            <div>
              <h2>{unitPricesTitle}</h2>
            </div>
          </header>
          {unitCardPrefix}
          <ToolkitUnitPrices
            categorySlug={categorySlug}
            locale={locale}
            entries={entries}
            values={unitPrices}
            laborLabel={laborLabel}
            materialLabel={materialLabel}
            onChange={onUnitPrices}
          />
        </article>

        {customItemsSlot && <div className="fp-custom">{customItemsSlot}</div>}
      </div>
    </section>
  );
}
