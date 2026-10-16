import { BadgeDollarSign, FolderOpen, Minus, Plus, Save, Sparkles, Wrench } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Locale } from '../../types';
import { estimatorPriceUnitCaption, estimatorPriceUnitSuffix } from '../../units';
import type { EstimatorPriceEntry } from '../EstimatorPrices';

type Props = {
  categorySlug?: string;
  locale: Locale;
  entries: EstimatorPriceEntry[];
  values: Record<string, number>;
  laborLabel: string;
  materialLabel: string;
  onChange: (values: Record<string, number>) => void;
};

export function ToolkitUnitPrices({
  categorySlug,
  locale,
  entries,
  values,
  laborLabel,
  materialLabel,
  onChange,
}: Props) {
  const ru = locale === 'ru';
  const [notice, setNotice] = useState('');
  const filled = entries.filter((entry) => (values[entry.key] ?? 0) > 0).length;
  const references = entries.filter((entry) => (entry.referencePrice ?? 0) > 0);
  const storageKey = `forma-prices-v1:${categorySlug ?? 'default'}`;

  const groups = useMemo(
    () =>
      [
        { key: 'labor' as const, label: laborLabel, icon: Wrench, entries: entries.filter((e) => e.kind === 'labor') },
        { key: 'material' as const, label: materialLabel, icon: BadgeDollarSign, entries: entries.filter((e) => e.kind !== 'labor') },
      ].filter((g) => g.entries.length > 0),
    [entries, laborLabel, materialLabel],
  );

  const update = (key: string, raw: string) => {
    const next = { ...values };
    if (raw === '') delete next[key];
    else {
      const value = Number(raw);
      if (Number.isFinite(value) && value > 0) next[key] = Math.round(Math.min(value, 100_000_000) * 100) / 100;
      else delete next[key];
    }
    onChange(next);
  };

  const adjust = (key: string, direction: -1 | 1) => {
    const current = values[key] ?? 0;
    update(key, String(Math.max(0.01, Math.round((current + direction) * 100) / 100)));
  };

  const fillReferencePrices = () => {
    onChange({ ...values, ...Object.fromEntries(references.map((entry) => [entry.key, entry.referencePrice ?? 0])) });
    setNotice(ru ? 'Добавлены ориентировочные цены. Проверьте перед расчётом.' : 'Au fost adăugate prețurile orientative. Verificați înainte de calcul.');
  };
  const savePrices = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(values));
      setNotice(ru ? 'Цены сохранены в этом браузере.' : 'Prețurile au fost salvate în acest browser.');
    } catch {
      setNotice(ru ? 'Не удалось сохранить цены.' : 'Prețurile nu au putut fi salvate.');
    }
  };
  const loadPrices = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}') as Record<string, unknown>;
      const valid = Object.entries(saved).reduce<Record<string, number>>((result, [key, value]) => {
        if (entries.some((entry) => entry.key === key) && typeof value === 'number' && value > 0) result[key] = value;
        return result;
      }, {});
      onChange({ ...values, ...valid });
      setNotice(
        Object.keys(valid).length
          ? (ru ? 'Сохранённые цены загружены.' : 'Prețurile salvate au fost încărcate.')
          : (ru ? 'Сохранённых цен пока нет.' : 'Nu există încă prețuri salvate.'),
      );
    } catch {
      setNotice(ru ? 'Не удалось загрузить цены.' : 'Prețurile nu au putut fi încărcate.');
    }
  };

  if (entries.length === 0) {
    return (
      <div className="fp-empty">
        <BadgeDollarSign size={28} strokeWidth={1.5} />
        <strong>{ru ? 'Нет позиций для цен' : 'Nu există poziții pentru prețuri'}</strong>
        <p>{ru ? 'Вернитесь к составу и добавьте работы.' : 'Reveniți la compoziție și adăugați lucrările.'}</p>
      </div>
    );
  }

  const pct = entries.length ? Math.round((filled / entries.length) * 100) : 0;

  return (
    <div className="fp-unit">
      <div className="fp-unit-toolbar">
        <div className="fp-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="fp-progress-track">
            <div className="fp-progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <span className={filled === entries.length ? 'done' : ''}>
            {filled}/{entries.length} {ru ? 'заполнено' : 'completate'}
          </span>
        </div>
        <div className="fp-actions">
          {references.length > 0 && (
            <button type="button" onClick={fillReferencePrices}>
              <Sparkles size={15} />
              {ru ? 'Ориентиры' : 'Orientative'}
            </button>
          )}
          <button type="button" onClick={savePrices}>
            <Save size={15} />
            {ru ? 'Сохранить' : 'Salvează'}
          </button>
          <button type="button" onClick={loadPrices}>
            <FolderOpen size={15} />
            {ru ? 'Загрузить' : 'Încarcă'}
          </button>
        </div>
      </div>
      {notice && (
        <p className="fp-notice" role="status">
          {notice}
        </p>
      )}

      {groups.map((group) => {
        const Icon = group.icon;
        const groupFilled = group.entries.filter((entry) => (values[entry.key] ?? 0) > 0).length;
        return (
          <section className="fp-group" key={group.key} aria-labelledby={`fp-group-${group.key}`}>
            <header className="fp-group-head" id={`fp-group-${group.key}`}>
              <span className="fp-group-icon">
                <Icon size={16} />
              </span>
              <div>
                <strong>{group.label}</strong>
                <small>
                  {groupFilled}/{group.entries.length}
                </small>
              </div>
            </header>
            <div className="fp-table">
              <div className="fp-table-head" aria-hidden="true">
                <span>{ru ? 'Позиция' : 'Poziție'}</span>
                <span>{ru ? 'MDL за единицу' : 'MDL / unitate'}</span>
              </div>
              <ul className="fp-rows">
                {group.entries.map((entry) => {
                  const unitCaption = estimatorPriceUnitCaption(entry.unit, entry.kind, locale);
                  const priceSuffix = estimatorPriceUnitSuffix(entry.unit, locale);
                  const hasValue = (values[entry.key] ?? 0) > 0;
                  return (
                    <li className={`fp-row${hasValue ? ' filled' : ' missing'}`} key={entry.key}>
                      <div className="fp-row-copy">
                        <b>{entry.description}</b>
                        <small>{unitCaption}</small>
                      </div>
                      <div className="fp-row-price">
                        <button
                          type="button"
                          className="fp-step"
                          aria-label={ru ? 'Уменьшить' : 'Micșorează'}
                          onClick={() => adjust(entry.key, -1)}
                        >
                          <Minus size={14} />
                        </button>
                        <label className="fp-price-field">
                          <span className="visually-hidden">{entry.description}</span>
                          <input
                            type="number"
                            min="0.01"
                            max="100000000"
                            step="0.01"
                            inputMode="decimal"
                            placeholder="0.00"
                            value={values[entry.key] ?? ''}
                            onChange={(event) => update(entry.key, event.target.value)}
                          />
                          <i>{priceSuffix}</i>
                        </label>
                        <button
                          type="button"
                          className="fp-step"
                          aria-label={ru ? 'Увеличить' : 'Mărește'}
                          onClick={() => adjust(entry.key, 1)}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        );
      })}
    </div>
  );
}
