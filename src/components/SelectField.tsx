import { Check, ChevronDown } from 'lucide-react';
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: ReactNode;
};

type Props = {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  helpText?: string;
  className?: string;
  disabled?: boolean;
};

function nextEnabledIndex(options: SelectOption[], current: number, direction: 1 | -1): number {
  if (!options.length) return -1;
  for (let step = 1; step <= options.length; step += 1) {
    const index = (current + direction * step + options.length) % options.length;
    if (!options[index]?.disabled) return index;
  }
  return -1;
}

export function SelectField({
  label,
  value,
  options,
  onChange,
  placeholder = '—',
  helpText,
  className = 'input-field',
  disabled = false,
}: Props) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const [activeIndex, setActiveIndex] = useState(selectedIndex >= 0 ? selectedIndex : 0);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;
  const hasIcons = options.some((option) => option.icon);
  const enabledIndexes = useMemo(
    () => options.map((option, index) => ({ option, index })).filter(({ option }) => !option.disabled),
    [options],
  );

  const updateMenuDirection = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const rect = root.getBoundingClientRect();
    const estimatedHeight = Math.min(320, Math.max(56, options.length * (hasIcons ? 56 : 46) + 12));
    const roomBelow = window.innerHeight - rect.bottom;
    setOpenUp(roomBelow < estimatedHeight + 12 && rect.top > roomBelow);
  }, [hasIcons, options.length]);

  const openMenu = () => {
    updateMenuDirection();
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    updateMenuDirection();
    const refreshPosition = () => updateMenuDirection();
    window.addEventListener('resize', refreshPosition);
    window.addEventListener('scroll', refreshPosition, true);
    return () => {
      window.removeEventListener('resize', refreshPosition);
      window.removeEventListener('scroll', refreshPosition, true);
    };
  }, [open, updateMenuDirection]);

  useEffect(() => {
    if (!open) return;
    const fallback = enabledIndexes[0]?.index ?? -1;
    setActiveIndex(selectedIndex >= 0 && !options[selectedIndex]?.disabled ? selectedIndex : fallback);
  }, [open, selectedIndex, enabledIndexes, options]);

  const selectIndex = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    onChange(option.value);
    setOpen(false);
    requestAnimationFrame(() => buttonRef.current?.focus());
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      if (!open) {
        openMenu();
        return;
      }
      setActiveIndex((current) => nextEnabledIndex(options, current, direction));
      return;
    }
    if (event.key === 'Home' && open) {
      event.preventDefault();
      setActiveIndex(enabledIndexes[0]?.index ?? -1);
      return;
    }
    if (event.key === 'End' && open) {
      event.preventDefault();
      setActiveIndex(enabledIndexes.at(-1)?.index ?? -1);
      return;
    }
    if ((event.key === 'Enter' || event.key === ' ') && open) {
      event.preventDefault();
      selectIndex(activeIndex);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openMenu();
      return;
    }
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div className={className} ref={rootRef}>
      <span id={`${id}-label`}>{label}</span>
      <div className={`app-select ${open ? `open ${openUp ? 'open-up' : 'open-down'}` : ''} ${disabled ? 'disabled' : ''}`}>
        <button
          ref={buttonRef}
          type="button"
          className="app-select-trigger"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-listbox`}
          aria-haspopup="listbox"
          aria-labelledby={`${id}-label ${id}-value`}
          aria-activedescendant={open && activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined}
          disabled={disabled}
          onClick={() => {
            if (open) setOpen(false);
            else openMenu();
          }}
          onKeyDown={handleKeyDown}
          onBlur={(event) => {
            if (!rootRef.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
          }}
        >
          {selected?.icon && <span className="app-select-icon" aria-hidden="true">{selected.icon}</span>}
          <span id={`${id}-value`} className={!selected ? 'placeholder' : ''} title={selected?.label}>{selected?.label ?? placeholder}</span>
          <ChevronDown size={17} aria-hidden="true" />
        </button>

        {open && (
          <ul id={`${id}-listbox`} className={`app-select-menu${hasIcons ? ' with-icons' : ''}`} role="listbox" aria-labelledby={`${id}-label`}>
            {options.map((option, index) => (
              <li
                id={`${id}-option-${index}`}
                key={option.value}
                role="option"
                aria-selected={option.value === value}
                aria-disabled={option.disabled || undefined}
                className={`${option.value === value ? 'selected' : ''} ${index === activeIndex ? 'active' : ''} ${option.disabled ? 'disabled' : ''}`}
                onMouseEnter={() => !option.disabled && setActiveIndex(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectIndex(index)}
              >
                {option.icon && <span className="app-select-icon" aria-hidden="true">{option.icon}</span>}
                <span>{option.label}</span>
                {option.value === value && <Check size={16} aria-hidden="true" />}
              </li>
            ))}
          </ul>
        )}
      </div>
      {helpText && <small>{helpText}</small>}
    </div>
  );
}
