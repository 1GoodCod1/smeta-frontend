import { Calculator, CircleHelp, FileText, Mail, Save, WalletCards } from 'lucide-react';
import type { MessageKey } from '../i18n';
import { ModalShell } from './ModalShell';

type SupportModalProps = {
  kind: 'faq' | 'contacts';
  open: boolean;
  t: Record<MessageKey, string>;
  onClose: () => void;
};

const SUPPORT_EMAIL = String(import.meta.env.VITE_SUPPORT_EMAIL ?? '').trim();

export function SupportModal({ kind, open, t, onClose }: SupportModalProps) {
  if (kind === 'contacts') {
    return (
      <ModalShell open={open} title={t.contactsTitle} titleId="contacts-title" closeLabel={t.close} icon={<Mail size={22} />} onClose={onClose}>
        <p className="modal-lead">{t.contactsIntro}</p>
        <div className="contact-card">
          <div className="contact-card-icon"><Mail size={22} /></div>
          <div>
            <span>{t.supportEmail}</span>
            {SUPPORT_EMAIL ? <a href={`mailto:${SUPPORT_EMAIL}?subject=FORMA`}>{SUPPORT_EMAIL}</a> : <strong>{t.contactNotConfigured}</strong>}
          </div>
        </div>
        <div className="contact-note">{SUPPORT_EMAIL ? t.contactReply : t.contactDevNote}</div>
        <button className="modal-close" type="button" onClick={onClose}>{t.close}</button>
      </ModalShell>
    );
  }

  const questions = [
    { icon: <Calculator size={18} />, question: t.faqCalculationQ, answer: t.faqCalculationA },
    { icon: <WalletCards size={18} />, question: t.faqPricesQ, answer: t.faqPricesA },
    { icon: <CircleHelp size={18} />, question: t.faqEmptyQ, answer: t.faqEmptyA },
    { icon: <Save size={18} />, question: t.faqStorageQ, answer: t.faqStorageA },
    { icon: <FileText size={18} />, question: t.faqPdfQ, answer: t.faqPdfA },
  ];

  return (
    <ModalShell open={open} title={t.faqTitle} titleId="faq-title" closeLabel={t.close} icon={<CircleHelp size={22} />} onClose={onClose}>
      <p className="modal-lead">{t.faqIntro}</p>
      <div className="faq-list">
        {questions.map((item, index) => (
          <details key={item.question} open={index === 0}>
            <summary><span>{item.icon}</span>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
      <button className="modal-close" type="button" onClick={onClose}>{t.close}</button>
    </ModalShell>
  );
}
