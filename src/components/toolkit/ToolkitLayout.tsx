import type { ReactNode } from 'react';

/** Shared shell for structured category toolkits. CSS hooks: toolkit-sheet + legacy facade-sheet. */

export function ToolkitSheet({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={['toolkit-sheet', 'facade-sheet', className].filter(Boolean).join(' ')}>{children}</section>;
}

export function ToolkitDocHead({ title, aside }: { title: ReactNode; aside?: ReactNode }) {
  return (
    <div className="facade-doc-head">
      <div><strong>{title}</strong></div>
      {aside}
    </div>
  );
}

export function ToolkitTotalsBar({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={['facade-totals-bar', className].filter(Boolean).join(' ')} aria-live="polite">{children}</div>;
}

export function ToolkitTotal({ value, label, accent }: { value: ReactNode; label: string; accent?: boolean }) {
  return (
    <span className={accent ? 'accent' : undefined}>
      <b>{value}</b>
      <small>{label}</small>
    </span>
  );
}

export function ToolkitCard({ className, title, children }: { className?: string; title?: ReactNode; children: ReactNode }) {
  return (
    <article className={['facade-card', className].filter(Boolean).join(' ')}>
      {title != null && title !== '' && (
        <header className="facade-card-head">
          <div><h2>{title}</h2></div>
        </header>
      )}
      {children}
    </article>
  );
}

export function ToolkitFields({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={['facade-fields', className].filter(Boolean).join(' ')}>{children}</div>;
}

export function ToolkitTemplateActions({ children }: { children: ReactNode }) {
  return <div className="facade-template-actions">{children}</div>;
}

export function ToolkitExtrasBlock({ title, children, className }: { title: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={['facade-system-extras', className].filter(Boolean).join(' ')}>
      <p className="facade-system-extras-title">{title}</p>
      <div className="facade-system-extras-options">{children}</div>
    </div>
  );
}

export function ToolkitCheckOption({
  checked,
  onChange,
  label,
  name,
}: {
  checked: boolean;
  onChange: () => void;
  label: ReactNode;
  name?: string;
}) {
  return (
    <label className="facade-extra-option">
      <input type="checkbox" name={name} checked={checked} onChange={onChange} />
      <span>{label}</span>
    </label>
  );
}
