import { Shield, X } from 'lucide-react';
import { useEffect } from 'react';
import type { MessageKey } from '../i18n';

type Messages = Record<MessageKey, string>;

export function PrivacyModal({ t, onClose }: { t: Messages; onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop forma-info-modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="info-modal forma-info-modal" role="dialog" aria-modal="true" aria-labelledby="privacy-modal-title">
        <header className="modal-heading">
          <span className="modal-icon" aria-hidden="true">
            <Shield size={20} />
          </span>
          <h2 id="privacy-modal-title">{t.privacyTitle}</h2>
          <button type="button" className="modal-dismiss" onClick={onClose} aria-label={t.close}>
            <X size={18} />
          </button>
        </header>
        <p>{t.privacyBody}</p>
        <p>{t.rights}</p>
        <div className="privacy-facts" aria-label={t.localOnly}>
          <span>{t.localOnly}</span>
          <span>{t.noCookies}</span>
        </div>
        <button type="button" className="modal-close" onClick={onClose}>
          {t.close}
        </button>
      </div>
    </div>
  );
}
