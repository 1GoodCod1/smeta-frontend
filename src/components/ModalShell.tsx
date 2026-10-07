import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

type ModalShellProps = {
  open: boolean;
  title: string;
  titleId: string;
  closeLabel: string;
  icon: ReactNode;
  children: ReactNode;
  onClose: () => void;
};

export function ModalShell({ open, title, titleId, closeLabel, icon, children, onClose }: ModalShellProps) {
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    window.setTimeout(() => closeButton.current?.focus(), 0);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="info-modal" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="modal-heading">
          <span className="modal-icon" aria-hidden="true">{icon}</span>
          <h2 id={titleId}>{title}</h2>
          <button ref={closeButton} className="icon-button" type="button" aria-label={closeLabel} title={closeLabel} onClick={onClose}><X size={19} /></button>
        </div>
        {children}
      </section>
    </div>
  );
}
