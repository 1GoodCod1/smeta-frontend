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
          step={field.type === 'number' ? '0.1' : undefined}
          placeholder={field.placeholder}
          onChange={(event) => onChange(field.type === 'number' ? Number(event.target.value) : event.target.value)}
        />
        {field.unit && <b>{displayUnit(field.unit, locale)}</b>}
      </div>
      {field.helpText && <small>{field.helpText}</small>}
    </label>
  );
}
