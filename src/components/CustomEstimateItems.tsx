import { BriefcaseBusiness, Check, Minus, Package, Pencil, Plus, RotateCcw, Trash2, Wrench } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CustomEstimateItem, Locale } from '../types';
import { displayUnit } from '../units';
import { SelectField } from './SelectField';

type Props = {
  locale: Locale;
  mode: 'structure' | 'pricing';
  items: CustomEstimateItem[];
  onChange: (items: CustomEstimateItem[]) => void;
};

const UNITS: CustomEstimateItem['unit'][] = [
  'buc', 'm', 'm2', 'm3', 'kg', 't', 'l', 'ore', 'zi', 'set', 'lot', 'punct', 'kW', 'kWp',
];

function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function createItem(locale: Locale): CustomEstimateItem {
  return {
    id: newId(),
    title: '',
    kind: 'labor',
    section: locale === 'ru' ? 'Дополнительные позиции' : 'Poziții suplimentare',
    quantity: 1,
    unit: 'buc',
    unitPriceMinor: 0,
    note: '',
  };
}

function sanitizeQuantity(value: number): number {
  if (!Number.isFinite(value)) return 0.001;
  return Math.min(1_000_000, Math.max(0.001, Math.round(value * 1000) / 1000));
}

function kindLabel(kind: CustomEstimateItem['kind'], locale: Locale): string {
  const labels = locale === 'ru'
    ? { labor: 'Работа', material: 'Материал', service: 'Услуга' }
    : { labor: 'Lucrare', material: 'Material', service: 'Serviciu' };
  return labels[kind];
}

export function CustomEstimateItems({ locale, mode, items, onChange }: Props) {
  const [draft, setDraft] = useState<CustomEstimateItem | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [removed, setRemoved] = useState<{ item: CustomEstimateItem; index: number } | null>(null);
  const text = locale === 'ru' ? {
    title: 'Свои позиции', structureHint: 'Добавьте работу, материал или услугу, которой нет в каталоге.',
    pricingHint: 'Укажите количество и цену за единицу. Итог рассчитывается автоматически.',
    add: 'Добавить свою позицию', addShort: 'Новая позиция', name: 'Название позиции',
    namePlaceholder: 'Например, демонтаж нестандартного узла', kind: 'Тип', section: 'Раздел сметы',
    sectionPlaceholder: 'Например, Дополнительные работы', quantity: 'Количество', unit: 'Единица',
    note: 'Примечание', notePlaceholder: 'Необязательно: состав, марка, условие выполнения',
    save: 'Сохранить позицию', cancel: 'Отмена', edit: 'Изменить', remove: 'Удалить',
    unitPrice: 'Цена за единицу', total: 'Сумма', validation: 'Заполните название и раздел позиции.',
  } : {
    title: 'Poziții proprii', structureHint: 'Adăugați o lucrare, un material sau un serviciu care lipsește din catalog.',
    pricingHint: 'Indicați cantitatea și prețul unitar. Totalul se calculează automat.',
    add: 'Adaugă poziție proprie', addShort: 'Poziție nouă', name: 'Denumirea poziției',
    namePlaceholder: 'De exemplu, demontarea unui nod nestandard', kind: 'Tip', section: 'Secțiunea devizului',
    sectionPlaceholder: 'De exemplu, Lucrări suplimentare', quantity: 'Cantitate', unit: 'Unitate',
    note: 'Notă', notePlaceholder: 'Opțional: componență, marcă, condiții de execuție',
    save: 'Salvează poziția', cancel: 'Anulează', edit: 'Modifică', remove: 'Șterge',
    unitPrice: 'Preț unitar', total: 'Total', validation: 'Completați denumirea și secțiunea poziției.',
  };

  const kinds = useMemo(() => (['labor', 'material', 'service'] as const).map((value) => ({
    value,
    label: kindLabel(value, locale),
  })), [locale]);
  const units = useMemo(() => UNITS.map((value) => ({ value, label: displayUnit(value, locale) })), [locale]);

  const startAdd = () => {
    if (items.length >= 100) return;
    setEditingId(null);
    setDraft(createItem(locale));
    setError('');
  };
  const startEdit = (item: CustomEstimateItem) => {
    setEditingId(item.id);
    setDraft({ ...item });
    setError('');
  };
  const saveDraft = () => {
    if (!draft?.title.trim() || !draft.section.trim()) {
      setError(text.validation);
      return;
    }
    const next = {
      ...draft,
      title: draft.title.trim(),
      section: draft.section.trim(),
      note: draft.note?.trim() || undefined,
      quantity: sanitizeQuantity(draft.quantity),
    };
    onChange(editingId ? items.map((item) => item.id === editingId ? next : item) : [...items, next]);
    setDraft(null);
    setEditingId(null);
    setError('');
  };
  const patchItem = (id: string, patch: Partial<CustomEstimateItem>) => {
    onChange(items.map((item) => item.id === id ? { ...item, ...patch } : item));
  };
  const removeItem = (id: string) => {
    const index = items.findIndex((item) => item.id === id);
    if (index >= 0) setRemoved({ item: items[index], index });
    onChange(items.filter((item) => item.id !== id));
    if (editingId === id) {
      setDraft(null);
      setEditingId(null);
    }
  };
  useEffect(() => {
    if (!removed) return;
    const timer = window.setTimeout(() => setRemoved(null), 10_000);
    return () => window.clearTimeout(timer);
  }, [removed]);
  const restoreItem = () => {
    if (!removed || items.some((item) => item.id === removed.item.id)) return;
    const next = [...items];
    next.splice(Math.min(removed.index, next.length), 0, removed.item);
    onChange(next);
    setRemoved(null);
  };
  const setMinorPrice = (id: string, raw: string) => {
    const major = Number(raw);
    patchItem(id, { unitPriceMinor: Number.isFinite(major) && major > 0 ? Math.min(1_000_000_000, Math.round(major * 100)) : 0 });
  };

  return (
    <section className={`form-section custom-items custom-items-${mode}`}>
      <div className="custom-items-heading">
        <div>
          <span className="custom-items-icon"><Wrench size={18} /></span>
          <span><h3>{text.title}</h3><p>{mode === 'structure' ? text.structureHint : text.pricingHint}</p></span>
        </div>
        <button type="button" className="custom-item-add" onClick={startAdd} disabled={items.length >= 100 || Boolean(draft)}>
          <Plus size={17} />{mode === 'structure' ? text.add : text.addShort}
        </button>
      </div>

      {mode === 'structure' && items.length > 0 && (
        <div className="custom-item-summary-list">
          {items.map((item) => {
            const Icon = item.kind === 'material' ? Package : item.kind === 'service' ? BriefcaseBusiness : Wrench;
            return <div className="custom-item-summary" key={item.id}>
              <Icon size={17} />
              <span><strong>{item.title}</strong><small>{item.section} · {kindLabel(item.kind, locale)} · {item.quantity} {displayUnit(item.unit, locale)}</small></span>
              <button type="button" title={text.edit} aria-label={`${text.edit}: ${item.title}`} onClick={() => startEdit(item)}><Pencil size={15} /></button>
              <button type="button" title={text.remove} aria-label={`${text.remove}: ${item.title}`} onClick={() => removeItem(item.id)}><Trash2 size={15} /></button>
            </div>;
          })}
        </div>
      )}

      {mode === 'pricing' && items.length > 0 && (
        <div className="custom-pricing-list">
          {items.map((item) => (
            <div className="custom-price-row" key={item.id}>
              <span className="custom-price-name"><strong>{item.title}</strong><small>{item.section} · {kindLabel(item.kind, locale)}</small></span>
              <label className="custom-mini-field"><span>{text.quantity}</span><div className="custom-stepper">
                <button type="button" onClick={() => patchItem(item.id, { quantity: sanitizeQuantity(item.quantity - 1) })}><Minus size={13} /></button>
                <input type="number" min="0.001" max="1000000" step="0.001" value={item.quantity} onChange={(event) => patchItem(item.id, { quantity: sanitizeQuantity(Number(event.target.value)) })} />
                <button type="button" onClick={() => patchItem(item.id, { quantity: sanitizeQuantity(item.quantity + 1) })}><Plus size={13} /></button>
              </div></label>
              <SelectField className="custom-mini-field" label={text.unit} value={item.unit} options={units} onChange={(unit) => patchItem(item.id, { unit: unit as CustomEstimateItem['unit'] })} />
              <label className="custom-mini-field custom-unit-price"><span>{text.unitPrice}</span><div className="custom-stepper">
                <button type="button" onClick={() => setMinorPrice(item.id, String(Math.max(0, item.unitPriceMinor / 100 - 1)))}><Minus size={13} /></button>
                <MinorMoneyInput locale={locale} valueMinor={item.unitPriceMinor} onChange={(value) => patchItem(item.id, { unitPriceMinor: value })} />
                <b>MDL</b>
                <button type="button" onClick={() => setMinorPrice(item.id, String(item.unitPriceMinor / 100 + 1))}><Plus size={13} /></button>
              </div></label>
              <span className="custom-line-total"><small>{text.total}</small><strong>{new Intl.NumberFormat(locale === 'ru' ? 'ru-RU' : 'ro-MD', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Math.round(item.quantity * item.unitPriceMinor) / 100)} MDL</strong></span>
              <button type="button" className="custom-row-edit" title={text.edit} onClick={() => startEdit(item)}><Pencil size={15} /></button>
              <button type="button" className="custom-row-delete" title={text.remove} onClick={() => removeItem(item.id)}><Trash2 size={15} /></button>
            </div>
          ))}
        </div>
      )}

      {draft && (
        <div className="custom-item-editor">
          <label className="custom-item-field custom-title-field"><span>{text.name}</span><input autoFocus maxLength={120} placeholder={text.namePlaceholder} value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></label>
          <SelectField className="custom-item-field" label={text.kind} value={draft.kind} options={kinds} onChange={(kind) => setDraft({ ...draft, kind: kind as CustomEstimateItem['kind'] })} />
          <label className="custom-item-field"><span>{text.section}</span><input maxLength={80} placeholder={text.sectionPlaceholder} value={draft.section} onChange={(event) => setDraft({ ...draft, section: event.target.value })} /></label>
          <label className="custom-item-field"><span>{text.quantity}</span><input type="number" min="0.001" max="1000000" step="0.001" value={draft.quantity} onChange={(event) => setDraft({ ...draft, quantity: sanitizeQuantity(Number(event.target.value)) })} /></label>
          <SelectField className="custom-item-field" label={text.unit} value={draft.unit} options={units} onChange={(unit) => setDraft({ ...draft, unit: unit as CustomEstimateItem['unit'] })} />
          {mode === 'pricing' && <label className="custom-item-field"><span>{text.unitPrice}</span><div className="input-with-unit"><MinorMoneyInput locale={locale} valueMinor={draft.unitPriceMinor} onChange={(unitPriceMinor) => setDraft((current) => current ? { ...current, unitPriceMinor } : current)} /><b>MDL</b></div></label>}
          <label className="custom-item-field custom-note-field"><span>{text.note}</span><textarea maxLength={240} rows={2} placeholder={text.notePlaceholder} value={draft.note ?? ''} onChange={(event) => setDraft({ ...draft, note: event.target.value })} /></label>
          {error && <p className="custom-item-error">{error}</p>}
          <div className="custom-editor-actions">
            <button type="button" className="custom-cancel" onClick={() => { setDraft(null); setEditingId(null); setError(''); }}>{text.cancel}</button>
            <button type="button" className="custom-save" onClick={saveDraft}><Check size={16} />{text.save}</button>
          </div>
        </div>
      )}
      {removed && <div className="custom-item-undo" role="status"><span>{locale === 'ru' ? 'Позиция удалена' : 'Poziția a fost ștearsă'}: {removed.item.title}</span><button type="button" onClick={restoreItem}><RotateCcw size={14} />{locale === 'ru' ? 'Вернуть' : 'Restabilește'}</button></div>}
    </section>
  );
}

function formatMoneyInput(valueMinor: number, locale: Locale): string {
  if (valueMinor <= 0) return '';
  const value = (valueMinor / 100).toFixed(2);
  return locale === 'ru' || locale === 'ro' ? value.replace('.', ',') : value;
}

function MinorMoneyInput({ locale, valueMinor, onChange }: {
  locale: Locale;
  valueMinor: number;
  onChange: (valueMinor: number) => void;
}) {
  const [text, setText] = useState(() => formatMoneyInput(valueMinor, locale));
  const focused = useRef(false);

  useEffect(() => {
    if (!focused.current) setText(formatMoneyInput(valueMinor, locale));
  }, [locale, valueMinor]);

  const commit = (raw: string) => {
    const normalized = raw.replace(',', '.');
    const major = Number(normalized);
    const minor = Number.isFinite(major) && major > 0
      ? Math.min(1_000_000_000, Math.round(major * 100))
      : 0;
    onChange(minor);
    return minor;
  };

  return <input
    type="text"
    inputMode="decimal"
    autoComplete="off"
    placeholder="0,00"
    value={text}
    onFocus={(event) => {
      focused.current = true;
      event.currentTarget.select();
    }}
    onChange={(event) => {
      const raw = event.target.value.replace(/\s/g, '');
      if (!/^\d{0,8}(?:[.,]\d{0,2})?$/.test(raw)) return;
      setText(raw);
      if (raw !== '' && !/[.,]$/.test(raw)) commit(raw);
      if (raw === '') onChange(0);
    }}
    onBlur={() => {
      focused.current = false;
      const minor = commit(text);
      setText(formatMoneyInput(minor, locale));
    }}
  />;
}
