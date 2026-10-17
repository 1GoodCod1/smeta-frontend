import { useMemo, type ReactNode } from 'react';
import type { Locale } from '../types';
import type { MessageKey } from '../i18n';
import { estimatorPricesStatLabel } from '../units';
import { resolveSolarProject } from '../solar-project';
import { applySolarEstimatorPrices, buildSolarEstimatorEntries } from '../solar-pricing';
import { ToolkitPricesStep } from './toolkit/ToolkitPricesStep';

type Props = {
  locale: Locale;
  categorySlug: string;
  diagnostic: Record<string, unknown>;
  t: Record<MessageKey, string>;
  onApplyDiagnostic: (value: Record<string, unknown>) => void;
  customItemsSlot?: ReactNode;
  warningsSlot?: ReactNode;
};

export function SolarPricesStep(props: Props) {
  const project = resolveSolarProject(props.diagnostic, props.locale);
  const { entries, values } = useMemo(
    () => buildSolarEstimatorEntries(project, props.locale),
    [project, props.locale],
  );
  const unitFilled = entries.filter((entry) => (values[entry.key] ?? 0) > 0).length;
  const apply = (next: Record<string, number>) => {
    props.onApplyDiagnostic({
      ...props.diagnostic,
      solarProject: applySolarEstimatorPrices(project, next),
      enabledWorkModules: [],
    });
  };

  const stats = [
    {
      kind: 'unit' as const,
      filled: unitFilled,
      total: entries.length,
      label: estimatorPricesStatLabel(entries.map((entry) => entry.unit), props.locale),
    },
  ];

  return (
    <ToolkitPricesStep
      locale={props.locale}
      categorySlug={props.categorySlug}
      sheetClassName="facade-category-prices-sheet solar-prices-sheet"
      unitPricesTitle={props.t.estimatorPrices}
      entries={entries}
      unitPrices={values}
      laborLabel={props.t.labor}
      materialLabel={props.t.material}
      onUnitPrices={apply}
      stats={stats}
      unitCardPrefix={props.warningsSlot}
      customItemsSlot={props.customItemsSlot}
    />
  );
}
