import { useMemo, type ReactNode } from 'react';
import type { BlueprintConfig, Locale } from '../types';
import type { MessageKey } from '../i18n';
import { estimatorPricesStatLabel } from '../units';
import { buildEstimatorPriceEntries } from './EstimatorPrices';
import { PavingPricingExtras } from './PavingPricingExtras';
import { ToolkitPricesStep } from './toolkit/ToolkitPricesStep';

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
  warningsSlot?: ReactNode;
};

const LUMP_KEYS = ['pavingMaterialQuoteCost', 'pavingHaulageCost', 'compactionEquipmentCost'] as const;

export function PavingPricesStep(props: Props) {
  const ru = props.locale === 'ru';
  const entries = useMemo(
    () => buildEstimatorPriceEntries(props.config, props.enabledModules, props.requiredPriceKeys),
    [props.config, props.enabledModules, props.requiredPriceKeys],
  );
  const unitFilled = entries.filter((entry) => (props.unitPrices[entry.key] ?? 0) > 0).length;
  const lumpFilled = LUMP_KEYS.filter((key) => num(props.diagnostic[key]) > 0).length;

  return (
    <ToolkitPricesStep
      locale={props.locale}
      categorySlug={props.categorySlug}
      sheetClassName="paving-prices-sheet"
      unitPricesTitle={props.t.estimatorPrices}
      entries={entries}
      unitPrices={props.unitPrices}
      laborLabel={props.t.labor}
      materialLabel={props.t.material}
      onUnitPrices={props.onUnitPrices}
      stats={[
        { kind: 'unit', filled: unitFilled, total: entries.length, label: estimatorPricesStatLabel(entries.map((entry) => entry.unit), props.locale) },
        { kind: 'lump', filled: lumpFilled, total: LUMP_KEYS.length, label: ru ? 'Разовые' : 'Unice' },
      ]}
      extrasSlot={(
        <>
          {props.warningsSlot}
          <PavingPricingExtras
            locale={props.locale}
            diagnostic={props.diagnostic}
            onApplyDiagnostic={props.onApplyDiagnostic}
          />
        </>
      )}
      customItemsSlot={props.customItemsSlot}
    />
  );
}

function num(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;
}
