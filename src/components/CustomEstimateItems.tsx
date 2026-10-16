import { BriefcaseBusiness, Minus, Package, Pencil, Plus, Trash2, Wrench } from 'lucide-react';
import { CustomEstimateAddButton } from './CustomEstimateAddButton';
import { CustomEstimateEditorActions } from './CustomEstimateEditorActions';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CustomEstimateItem, Locale } from '../types';
import { displayUnit } from '../units';
import { SelectField } from './SelectField';

type Props = {
  locale: Locale;
  mode: 'structure' | 'pricing';
  items: CustomEstimateItem[];
  onChange: (items: CustomEstimateItem[]) => void;
  /** Sheet-style block (prices step) instead of legacy teal form-section */
  variant?: 'default' | 'facade' | 'sheet';
  /** Toolkit «Работы» — same header row as facade prices, without duplicate form section chrome */
  toolkitSection?: 'works';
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

export function CustomEstimateItems({ locale, mode, items, onChange, variant = 'default', toolkitSection }: Props) {
  const isSheet = variant === 'facade' || variant === 'sheet';
  const isWorksToolkit = toolkitSection === 'works' && mode === 'structure';
  const useSheetHeader = (isSheet && mode === 'pricing') || isWorksToolkit;
  const [draft, setDraft] = useState<CustomEstimateItem | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const text = locale === 'ru' ? {
    add: 'Добавить свою позицию', addShort: 'Новая позиция', name: 'Название позиции',
    namePlaceholder: 'Например, демонтаж нестандартного узла', kind: 'Тип', section: 'Раздел сметы',
    sectionPlaceholder: 'Например, Дополнительные работы', quantity: 'Количество', unit: 'Единица',
    note: 'Примечание', notePlaceholder: 'Необязательно: состав, марка, условие выполнения',
    save: 'Сохранить позицию', cancel: 'Отмена', edit: 'Изменить', remove: 'Удалить',
    unitPrice: 'Цена за единицу', total: 'Сумма',     validation: 'Заполните название и раздел позиции.',
    facadeTitle: 'Свои позиции',
    facadeHint: 'Дополнительные работы и материалы, которых нет в стандартном составе.',
  } : {
    add: 'Adaugă poziție proprie', addShort: 'Poziție nouă', name: 'Denumirea poziției',
    namePlaceholder: 'De exemplu, demontarea unui nod nestandard', kind: 'Tip', section: 'Secțiunea devizului',
    sectionPlaceholder: 'De exemplu, Lucrări suplimentare', quantity: 'Cantitate', unit: 'Unitate',
    note: 'Notă', notePlaceholder: 'Opțional: componență, marcă, condiții de execuție',
    save: 'Salvează poziția', cancel: 'Anulează', edit: 'Modifică', remove: 'Șterge',
    unitPrice: 'Preț unitar', total: 'Total', validation: 'Completați denumirea și secțiunea poziției.',
    facadeTitle: 'Poziții proprii',
    facadeHint: 'Lucrări și materiale suplimentare care nu sunt în compoziția standard.',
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
    onChange(items.filter((item) => item.id !== id));
    if (editingId === id) {
      setDraft(null);
      setEditingId(null);
    }
  };
  const setMinorPrice = (id: string, raw: string) => {
    const major = Number(raw);
    patchItem(id, { unitPriceMinor: Number.isFinite(major) && major > 0 ? Math.min(1_000_000_000, Math.round(major * 100)) : 0 });
  };

  const addButton = (
    <CustomEstimateAddButton
      onClick={startAdd}
      disabled={items.length >= 100 || Boolean(draft)}
    >
      {isWorksToolkit || mode === 'pricing' ? text.addShort : text.add}
    </CustomEstimateAddButton>
  );

  return (
    <section className={`custom-items custom-items-${mode}${useSheetHeader || isSheet ? ' fp-custom-items' : ' form-section'}${isWorksToolkit ? ' custom-items-works' : ''}`}>
      {isWorksToolkit ? (
        <div className="custom-items-works-action">{addButton}</div>
      ) : useSheetHeader ? (
        <header className="fp-custom-head">
          <div>
            <h3>{text.facadeTitle}</h3>
            {mode === 'pricing' && isSheet ? null : <p>{text.facadeHint}</p>}
          </div>
          {addButton}
        </header>
      ) : (
        <div className="custom-items-heading custom-items-heading-action">{addButton}</div>
      )}

      {useSheetHeader && !isWorksToolkit && !(mode === 'pricing' && isSheet) && items.length === 0 && !draft && (
        <p className="fp-custom-empty">{locale === 'ru' ? 'Пока нет своих позиций — добавьте при необходимости.' : 'Încă nu există poziții proprii — adăugați dacă e necesar.'}</p>
      )}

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
        <div className={isSheet ? 'fp-custom-table' : 'custom-pricing-list'}>
          {isSheet && (
            <div className="fp-custom-table-head" aria-hidden="true">
              <span>{locale === 'ru' ? 'Позиция' : 'Poziție'}</span>
              <span>{text.quantity}</span>
              <span>{text.unit}</span>
              <span>{text.unitPrice}</span>
              <span>{text.total}</span>
              <span />
            </div>
          )}
          {items.map((item) => (
            <div className={isSheet ? 'fp-custom-row' : 'custom-price-row'} key={item.id}>
              <span className={isSheet ? 'fp-custom-name custom-price-name' : 'custom-price-name'}><strong>{item.title}</strong><small>{item.section} · {kindLabel(item.kind, locale)}</small></span>
              <label className={`custom-mini-field${isSheet ? ' fp-custom-field' : ''}`}><span>{isSheet ? '' : text.quantity}</span><div className={`custom-stepper${isSheet ? ' fp-custom-stepper' : ''}`}>
                <button type="button" onClick={() => patchItem(item.id, { quantity: sanitizeQuantity(item.quantity - 1) })}><Minus size={13} /></button>
                <input type="number" min="0.001" max="1000000" step="0.001" value={item.quantity} onChange={(event) => patchItem(item.id, { quantity: sanitizeQuantity(Number(event.target.value)) })} />
                <button type="button" onClick={() => patchItem(item.id, { quantity: sanitizeQuantity(item.quantity + 1) })}><Plus size={13} /></button>
              </div></label>
              <SelectField className={`custom-mini-field${isSheet ? ' fp-custom-field' : ''}`} label={isSheet ? '' : text.unit} value={item.unit} options={units} onChange={(unit) => patchItem(item.id, { unit: unit as CustomEstimateItem['unit'] })} />
              <label className={`custom-mini-field custom-unit-price${isSheet ? ' fp-custom-field' : ''}`}><span>{isSheet ? '' : text.unitPrice}</span><div className={`custom-stepper${isSheet ? ' fp-custom-stepper' : ''}`}>
                <button type="button" onClick={() => setMinorPrice(item.id, String(Math.max(0, item.unitPriceMinor / 100 - 1)))}><Minus size={13} /></button>
                <MinorMoneyInput locale={locale} valueMinor={item.unitPriceMinor} onChange={(value) => patchItem(item.id, { unitPriceMinor: value })} />
                <b>MDL</b>
                <button type="button" onClick={() => setMinorPrice(item.id, String(item.unitPriceMinor / 100 + 1))}><Plus size={13} /></button>
              </div></label>
              <span className={isSheet ? 'fp-custom-total custom-line-total' : 'custom-line-total'}><small>{isSheet ? text.total : text.total}</small><strong>{new Intl.NumberFormat(locale === 'ru' ? 'ru-RU' : 'ro-MD', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Math.round(item.quantity * item.unitPriceMinor) / 100)} MDL</strong></span>
              <div className={isSheet ? 'fp-custom-row-actions' : undefined}>
                <button type="button" className={isSheet ? 'fp-custom-icon' : 'custom-row-edit'} title={text.edit} onClick={() => startEdit(item)}><Pencil size={15} /></button>
                <button type="button" className={isSheet ? 'fp-custom-icon danger' : 'custom-row-delete'} title={text.remove} onClick={() => removeItem(item.id)}><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {draft && (
        <div className="estimate-custom-editor custom-item-editor">
          <label className="custom-item-field custom-title-field"><span>{text.name}</span><input autoFocus maxLength={120} placeholder={text.namePlaceholder} value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></label>
          <SelectField className="custom-item-field" label={text.kind} value={draft.kind} options={kinds} onChange={(kind) => setDraft({ ...draft, kind: kind as CustomEstimateItem['kind'] })} />
          <label className="custom-item-field"><span>{text.section}</span><input maxLength={80} placeholder={text.sectionPlaceholder} value={draft.section} onChange={(event) => setDraft({ ...draft, section: event.target.value })} /></label>
          <label className="custom-item-field"><span>{text.quantity}</span><input type="number" min="0.001" max="1000000" step="0.001" value={draft.quantity} onChange={(event) => setDraft({ ...draft, quantity: sanitizeQuantity(Number(event.target.value)) })} /></label>
          <SelectField className="custom-item-field" label={text.unit} value={draft.unit} options={units} onChange={(unit) => setDraft({ ...draft, unit: unit as CustomEstimateItem['unit'] })} />
          {mode === 'pricing' && <label className="custom-item-field"><span>{text.unitPrice}</span><div className="input-with-unit"><MinorMoneyInput locale={locale} valueMinor={draft.unitPriceMinor} onChange={(unitPriceMinor) => setDraft((current) => current ? { ...current, unitPriceMinor } : current)} /><b>MDL</b></div></label>}
          <label className="custom-item-field custom-note-field"><span>{text.note}</span><textarea maxLength={240} rows={2} placeholder={text.notePlaceholder} value={draft.note ?? ''} onChange={(event) => setDraft({ ...draft, note: event.target.value })} /></label>
          {error && <p className="custom-item-error">{error}</p>}
          <CustomEstimateEditorActions
            cancelLabel={text.cancel}
            saveLabel={text.save}
            onCancel={() => { setDraft(null); setEditingId(null); setError(''); }}
            onSave={saveDraft}
          />
        </div>
      )}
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
