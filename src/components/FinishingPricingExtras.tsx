import { Package, Truck } from 'lucide-react';
import type { Locale } from '../types';
import { finishingRound } from '../finishing';

type LumpKey = 'finishMaterialsQuoteCost' | 'finishingDeliveryCost' | 'debrisDisposalCost';

const LUMP_COPY: Record<LumpKey, { ru: string; ro: string }> = {
  finishMaterialsQuoteCost: {
    ru: 'Материалы по предложению',
    ro: 'Materiale conform ofertei',
  },
  finishingDeliveryCost: {
    ru: 'Доставка и подъём',
    ro: 'Livrare și manipulare',
  },
  debrisDisposalCost: {
    ru: 'Вывоз отходов',
    ro: 'Evacuare deșeuri',
  },
};

const LUMP_KEYS: LumpKey[] = ['finishMaterialsQuoteCost', 'finishingDeliveryCost', 'debrisDisposalCost'];

type Props = {
  locale: Locale;
  diagnostic: Record<string, unknown>;
  onApplyDiagnostic: (value: Record<string, unknown>) => void;
};

export function FinishingPricingExtras({ locale, diagnostic, onApplyDiagnostic }: Props) {
  const ru = locale === 'ru';
  const setCost = (key: LumpKey, value: number) => {
    onApplyDiagnostic({ ...diagnostic, [key]: value });
  };

  return (
    <article className="facade-card fp-lump-card">
      <header className="facade-card-head">
        <div>
          <h2>{ru ? 'Разовые расходы' : 'Cheltuieli unice'}</h2>
        </div>
        <span className="fp-lump-badge">
          <Truck size={14} />
          {LUMP_KEYS.length}
        </span>
      </header>
      <div className="fp-lump-grid">
        {LUMP_KEYS.map((key) => {
          const copy = LUMP_COPY[key];
          const value = num(diagnostic[key]);
          return (
            <label className={`fp-lump-tile${value > 0 ? ' filled' : ''}`} key={key}>
              <span className="fp-lump-tile-icon">
                <Package size={16} />
              </span>
              <span className="fp-lump-tile-text">
                <b>{ru ? copy.ru : copy.ro}</b>
              </span>
              <span className="fp-lump-tile-input">
                <input
                  type="number"
                  min="0"
                  max="100000000"
                  step="0.01"
                  value={value || ''}
                  placeholder="0"
                  onChange={(event) => setCost(key, bounded(event.target.value, 100000000))}
                />
                <i>MDL</i>
              </span>
            </label>
          );
        })}
      </div>
    </article>
  );
}

function bounded(raw: string, max: number): number {
  const value = Number(raw);
  return Number.isFinite(value) ? finishingRound(Math.max(0, Math.min(max, value))) : 0;
}

function num(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;
}
