import { useMemo, type ReactNode } from 'react';
import type { BlueprintConfig, Locale } from '../types';
import type { MessageKey } from '../i18n';
import { estimatorPricesStatLabel } from '../units';
import { buildEstimatorPriceEntries } from './EstimatorPrices';
import { FacadePricingExtras } from './FacadePricingExtras';
import { ToolkitPricesStep } from './toolkit/ToolkitPricesStep';
import {
  facadeLumpSumRelevant,
  getFacadeProject,
  type FacadeLumpSumKey,
} from '../facade';

type Props = {
  locale: Locale;
  categorySlug: string;
  config: BlueprintConfig;
  diagnostic: Record<string, unknown>;
  enabledModules: string[];
  requiredPriceKeys?: string[];
  unitPrices: Record<string, number>;
  t: Record<MessageKey, string>;
  onApplyDiagnostic: (value: Record<string, unknown>) => void;
  onUnitPrices: (values: Record<string, number>) => void;
  customItemsSlot?: ReactNode;
};

const LUMP_KEYS: FacadeLumpSumKey[] = ['facadeSystemQuoteCost', 'scaffoldingTransportCost', 'facadeDisposalCost'];

export function FacadePricesStep(props: Props) {
  const ru = props.locale === 'ru';
  const project = getFacadeProject(props.diagnostic.facadeProject, props.locale, props.diagnostic);
  const entries = useMemo(
    () => buildEstimatorPriceEntries(props.config, props.enabledModules, props.requiredPriceKeys),
    [props.config, props.enabledModules, props.requiredPriceKeys],
  );
  const unitFilled = entries.filter((entry) => (props.unitPrices[entry.key] ?? 0) > 0).length;
  const relevantLumps = LUMP_KEYS.filter((key) => facadeLumpSumRelevant(key, project));
  const lumpFilled = relevantLumps.filter((key) => num(props.diagnostic[key]) > 0).length;
  const showLumpCard = relevantLumps.length > 0;

  const stats = [
    { kind: 'unit' as const, filled: unitFilled, total: entries.length, label: estimatorPricesStatLabel(entries.map((entry) => entry.unit), props.locale) },
    ...(showLumpCard
      ? [{ kind: 'lump' as const, filled: lumpFilled, total: relevantLumps.length, label: ru ? 'Разовые' : 'Unice' }]
      : []),
  ];

  return (
    <ToolkitPricesStep
      locale={props.locale}
      categorySlug={props.categorySlug}
      sheetClassName="facade-category-prices-sheet"
      unitPricesTitle={props.t.estimatorPrices}
      entries={entries}
      unitPrices={props.unitPrices}
      laborLabel={props.t.labor}
      materialLabel={props.t.material}
      onUnitPrices={props.onUnitPrices}
      stats={stats}
      extrasSlot={showLumpCard ? (
        <FacadePricingExtras
          locale={props.locale}
          diagnostic={props.diagnostic}
          onApplyDiagnostic={props.onApplyDiagnostic}
          variant="card"
        />
      ) : undefined}
      unitCardPrefix={(
        <div className="fp-handover-strip">
          <FacadePricingExtras
            locale={props.locale}
            diagnostic={props.diagnostic}
            onApplyDiagnostic={props.onApplyDiagnostic}
            variant="handover-only"
          />
        </div>
      )}
      customItemsSlot={props.customItemsSlot}
    />
  );
}

function num(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;
}
