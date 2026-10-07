import { ShieldCheck } from 'lucide-react';
import type { MessageKey } from '../i18n';
import { ModalShell } from './ModalShell';

export function PrivacyModal({ open, t, onClose }: { open: boolean; t: Record<MessageKey, string>; onClose: () => void }) {
  return (
    <ModalShell open={open} title={t.privacyTitle} titleId="privacy-title" closeLabel={t.close} icon={<ShieldCheck size={22} />} onClose={onClose}>
      <p>{t.privacyBody}</p>
      <p>{t.rights}</p>
      <div className="privacy-facts"><span>{t.noCookies}</span><span>{t.localOnly}</span></div>
      <button className="modal-close" type="button" onClick={onClose}>{t.close}</button>
    </ModalShell>
  );
}
