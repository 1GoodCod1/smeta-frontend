import type { Locale } from '../types';

type Props<T extends string> = {
  locale: Locale;
  value: T;
  liteValue: T;
  proValue: T;
  onChange: (value: T) => void;
};

export function ModeToggle<T extends string>({ locale, value, liteValue, proValue, onChange }: Props<T>) {
  return (
    <div className="plumbing-mode unified-mode" role="group" aria-label={locale === 'ru' ? 'Режим расчёта' : 'Mod de calcul'}>
      <button type="button" className={value === liteValue ? 'active' : ''} aria-pressed={value === liteValue} onClick={() => onChange(liteValue)}>Lite</button>
      <button type="button" className={value === proValue ? 'active' : ''} aria-pressed={value === proValue} onClick={() => onChange(proValue)}>Pro</button>
    </div>
  );
}
