import { ArrowRight, Mail, Plus } from 'lucide-react';
import type { MessageKey } from '../i18n';
import type { Locale } from '../types';

type Messages = Record<MessageKey, string>;

const supportEmail = (import.meta.env.VITE_SUPPORT_EMAIL as string | undefined)?.trim() || '';

const faqKeys: Array<[MessageKey, MessageKey]> = [
  ['faqCalculationQ', 'faqCalculationA'],
  ['faqPricesQ', 'faqPricesA'],
  ['faqEmptyQ', 'faqEmptyA'],
  ['faqStorageQ', 'faqStorageA'],
  ['faqPdfQ', 'faqPdfA'],
];

type Props = {
  locale: Locale;
  t: Messages;
  onStart: () => void;
  onPrivacy: () => void;
};

export function HelpPage({ locale, t, onStart, onPrivacy }: Props) {
  const ru = locale === 'ru';
  return (
    <main className="doc-help" id="top">
      <article className="doc-sheet doc-help-sheet">
        <header className="doc-help-head">
          <h1>{t.faqTitle}</h1>
          <p>{t.faqIntro}</p>
        </header>

        <div className="doc-help-faq">
          {faqKeys.map(([q, a], index) => (
            <details key={q} open={index === 0}>
              <summary>
                <span className="doc-mono">{String(index + 1).padStart(2, '0')}</span>
                <strong>{t[q]}</strong>
                <Plus size={18} aria-hidden="true" />
              </summary>
              <p>{t[a]}</p>
            </details>
          ))}
        </div>

        <footer className="doc-help-contact">
          <div>
            <span className="doc-help-contact-icon" aria-hidden="true"><Mail size={18} /></span>
            <div>
              <strong>{ru ? 'Не нашли ответ?' : 'Nu ați găsit răspunsul?'}</strong>
              {supportEmail
                ? <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
                : <span>{t.contactNotConfigured}</span>}
            </div>
          </div>
          <div className="doc-help-actions">
            <button type="button" className="doc-btn doc-btn-ghost" onClick={onPrivacy}>{t.privacy}</button>
            <button type="button" className="doc-btn doc-btn-primary" onClick={onStart}>
              {ru ? 'Составить смету' : 'Întocmiți devizul'}
              <ArrowRight size={17} />
            </button>
          </div>
        </footer>
      </article>
    </main>
  );
}
