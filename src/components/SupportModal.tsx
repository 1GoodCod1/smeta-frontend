import { CircleHelp, ClipboardList, Coins, FileText, HardDrive, Mail, X } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import type { MessageKey } from '../i18n';

type Messages = Record<MessageKey, string>;

const supportEmail = (import.meta.env.VITE_SUPPORT_EMAIL as string | undefined)?.trim() || '';

type FaqItem = { icon: ReactNode; q: keyof Messages; a: keyof Messages };

const faqItems: FaqItem[] = [
  { icon: <ClipboardList size={16} />, q: 'faqCalculationQ', a: 'faqCalculationA' },
  { icon: <Coins size={16} />, q: 'faqPricesQ', a: 'faqPricesA' },
  { icon: <CircleHelp size={16} />, q: 'faqEmptyQ', a: 'faqEmptyA' },
  { icon: <HardDrive size={16} />, q: 'faqStorageQ', a: 'faqStorageA' },
  { icon: <FileText size={16} />, q: 'faqPdfQ', a: 'faqPdfA' },
];

export function SupportModal({
  kind,
  t,
  onClose,
}: {
  kind: 'faq' | 'contacts';
  t: Messages;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const title = kind === 'faq' ? t.faqTitle : t.contactsTitle;
  const lead = kind === 'faq' ? t.faqIntro : t.contactsIntro;
  const Icon = kind === 'faq' ? CircleHelp : Mail;

  return (
    <div
      className="modal-backdrop forma-info-modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="info-modal forma-info-modal" role="dialog" aria-modal="true" aria-labelledby="support-modal-title">
        <header className="modal-heading">
          <span className="modal-icon" aria-hidden="true">
            <Icon size={20} />
          </span>
          <h2 id="support-modal-title">{title}</h2>
          <button type="button" className="modal-dismiss" onClick={onClose} aria-label={t.close}>
            <X size={18} />
          </button>
        </header>
        <p className="modal-lead">{lead}</p>
        {kind === 'faq' ? (
          <div className="faq-list">
            {faqItems.map((item) => (
              <details key={item.q}>
                <summary>
                  <span aria-hidden="true">{item.icon}</span>
                  {t[item.q]}
                </summary>
                <p>{t[item.a]}</p>
              </details>
            ))}
          </div>
        ) : (
          <>
            <div className="contact-card">
              <span className="contact-card-icon" aria-hidden="true">
                <Mail size={20} />
              </span>
              <div>
                <span>{t.supportEmail}</span>
                {supportEmail ? (
                  <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
                ) : (
                  <strong>{t.contactNotConfigured}</strong>
                )}
              </div>
            </div>
            <p className="contact-note">{supportEmail ? t.contactReply : t.contactDevNote}</p>
          </>
        )}
        <button type="button" className="modal-close" onClick={onClose}>
          {t.close}
        </button>
      </div>
    </div>
  );
}
