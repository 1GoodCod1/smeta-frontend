import { Info, type LucideIcon } from 'lucide-react';
import type { CompositionSection } from '../../composition';
import type { Locale } from '../../types';

export type ToolkitTab = {
  id: CompositionSection;
  icon: LucideIcon;
  ru: string;
  ro: string;
};

type Issue = { step: number; level: string };

type Props = {
  locale: Locale;
  tabs: ToolkitTab[];
  step: CompositionSection;
  issues: Issue[];
  blockMessage: string | null;
  reachBlock: (target: CompositionSection) => string | undefined;
  onSelect: (target: CompositionSection) => void;
  onBlocked: (message: string) => void;
};

export function ToolkitTabs({ locale, tabs, step, blockMessage, reachBlock, onSelect, onBlocked }: Props) {
  const ru = locale === 'ru';
  return (
    <>
      <nav className="facade-pills" role="tablist">
        {tabs.map((item) => {
          const Icon = item.icon;
          const tabTitle = item.id > step ? reachBlock(item.id) : undefined;
          const forwardBlocked = tabTitle !== undefined;
          return (
            <button
              type="button"
              key={item.id}
              role="tab"
              aria-selected={step === item.id}
              className={step === item.id ? 'active' : ''}
              disabled={forwardBlocked}
              title={tabTitle}
              onClick={() => {
                if (forwardBlocked) {
                  onBlocked(tabTitle);
                  return;
                }
                onSelect(item.id);
              }}
            >
              <Icon size={15} />
              <span>{ru ? item.ru : item.ro}</span>
            </button>
          );
        })}
      </nav>
      {blockMessage && (
        <p className="facade-section-blocked" role="status">
          <Info size={15} aria-hidden="true" />
          {blockMessage}
        </p>
      )}
    </>
  );
}
