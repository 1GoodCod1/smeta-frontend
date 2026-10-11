import { optionLabel } from '../i18n';
import type { CustomField, Locale } from '../types';
import { displayUnit } from '../units';
import { SelectField } from './SelectField';

type Props = {
  field: CustomField;
  locale: Locale;
  value: unknown;
  yes: string;
  no: string;
  onChange: (value: unknown) => void;
};

export function DynamicField({ field, locale, value, yes, no, onChange }: Props) {
  if (field.type === 'boolean') {
    const checked = value === true;
    return (
      <label className="toggle-field">
        <span><strong>{field.label}</strong>{field.helpText && <small>{field.helpText}</small>}</span>
        <button type="button" role="switch" aria-checked={checked} className={`switch ${checked ? 'on' : ''}`} onClick={() => onChange(!checked)}>
          <span /> <b>{checked ? yes : no}</b>
        </button>
      </label>
    );
  }

  if (field.type === 'select') {
    return (
      <SelectField
        label={field.label}
        value={String(value ?? '')}
        options={[{ value: '', label: '—' }, ...(field.options ?? []).map((option) => ({ value: option, label: optionLabel(option, locale) }))]}
        onChange={onChange}
        helpText={field.helpText}
      />
    );
  }

  return (
    <label className="input-field">
      <span>{field.label}</span>
      <div className="input-with-unit">
        <input
          type={field.type === 'number' ? 'number' : 'text'}
          value={typeof value === 'number' || typeof value === 'string' ? value : ''}
          min={field.validation?.min}
          max={field.validation?.max}
          step={field.type === 'number' ? (field.unit === 'buc' ? '1' : '0.1') : undefined}
          inputMode={field.type === 'number' ? (field.unit === 'buc' ? 'numeric' : 'decimal') : undefined}
          placeholder={field.placeholder}
          onChange={(event) => {
            if (field.type !== 'number') {
              onChange(event.target.value);
              return;
            }
            if (event.target.value === '') {
              onChange(undefined);
              return;
            }
            const parsed = Number(event.target.value);
            if (!Number.isFinite(parsed)) return;
            const integral = field.unit === 'buc' ? Math.round(parsed) : parsed;
            const withMin = field.validation?.min === undefined ? integral : Math.max(field.validation.min, integral);
            const bounded = field.validation?.max === undefined ? withMin : Math.min(field.validation.max, withMin);
            onChange(bounded);
          }}
        />
        {field.unit && <b>{displayUnit(field.unit, locale)}</b>}
      </div>
      {field.helpText && <small>{field.helpText}</small>}
    </label>
  );
}
