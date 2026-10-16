import { useMemo, type ReactNode } from 'react';
import type { BlueprintConfig, Locale } from '../types';
import type { MessageKey } from '../i18n';
import { estimatorPricesStatLabel } from '../units';
import { buildEstimatorPriceEntries } from './EstimatorPrices';
import { ToolkitPricesStep } from './toolkit/ToolkitPricesStep';

type Props = {
  locale: Locale;
  categorySlug: string;
  config: BlueprintConfig;
  enabledModules: string[];
  requiredPriceKeys?: string[];
  unitPrices: Record<string, number>;
  t: Record<MessageKey, string>;
  onUnitPrices: (values: Record<string, number>) => void;
  customItemsSlot?: ReactNode;
};

export function CategoryPricesStep(props: Props) {
  const entries = useMemo(
    () => buildEstimatorPriceEntries(props.config, props.enabledModules, props.requiredPriceKeys),
    [props.config, props.enabledModules, props.requiredPriceKeys],
  );
  const unitFilled = entries.filter((entry) => (props.unitPrices[entry.key] ?? 0) > 0).length;

  return (
    <ToolkitPricesStep
      locale={props.locale}
      categorySlug={props.categorySlug}
      sheetClassName="category-prices-sheet"
      unitPricesTitle={props.t.estimatorPrices}
      entries={entries}
      unitPrices={props.unitPrices}
      laborLabel={props.t.labor}
      materialLabel={props.t.material}
      onUnitPrices={props.onUnitPrices}
      stats={[
        { kind: 'unit', filled: unitFilled, total: entries.length, label: estimatorPricesStatLabel(entries.map((entry) => entry.unit), props.locale) },
      ]}
      customItemsSlot={props.customItemsSlot}
    />
  );
}
