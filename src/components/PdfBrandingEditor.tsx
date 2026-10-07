import { Building2, ImagePlus, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import type { MessageKey } from '../i18n';
import { formatMinor } from '../money';
import type { CompanyBranding, Locale, PdfExportOffer } from '../types';

type Props = {
  branding: CompanyBranding;
  offer: PdfExportOffer;
  t: Record<MessageKey, string>;
  locale: Locale;
  onChange: (branding: CompanyBranding) => void;
  compact?: boolean;
};

export function PdfBrandingEditor({ branding, offer, t, locale, onChange, compact = false }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectLogo = async (file?: File) => {
    if (!file) return;
    setError(null);
    try {
      const logoDataUrl = await normalizeLogo(file);
      onChange({ ...branding, logoDataUrl });
    } catch {
      setError(t.logoError);
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <section className={`form-section branding-section ${compact ? 'compact' : ''}`}>
      <div className="section-title">
        <span><Building2 size={17} /></span>
        <h3>{t.pdfBranding}</h3>
        <small className={`payment-badge ${offer.canExport ? 'paid' : ''}`}>
          +{formatMinor(offer.brandingPriceMinor, offer.currency, locale)}
        </small>
      </div>
      <div className="branding-grid">
        <div className="logo-control">
          <div className="logo-preview">
            {branding.logoDataUrl
              ? <img src={branding.logoDataUrl} alt="" />
              : <Building2 size={28} aria-hidden="true" />}
          </div>
          <div className="logo-actions">
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg"
              hidden
              onChange={(event) => void selectLogo(event.target.files?.[0])}
            />
            <button type="button" className="icon-text-button" onClick={() => inputRef.current?.click()}>
              <ImagePlus size={16} />{t.uploadLogo}
            </button>
            {branding.logoDataUrl && (
              <button type="button" className="remove-logo" onClick={() => onChange({ ...branding, logoDataUrl: undefined })}>
                <Trash2 size={15} />{t.removeLogo}
              </button>
            )}
          </div>
        </div>
        <label className="input-field company-name-field">
          <span>{t.companyName}</span>
          <input
            value={branding.companyName}
            maxLength={80}
            autoComplete="organization"
            placeholder={t.companyNamePlaceholder}
            onChange={(event) => onChange({ ...branding, companyName: event.target.value })}
          />
        </label>
      </div>
      {error && <p className="branding-error">{error}</p>}
    </section>
  );
}

async function normalizeLogo(file: File): Promise<string> {
  if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 2 * 1024 * 1024) {
    throw new Error('invalid logo');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(objectUrl);
    const scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('canvas unavailable');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.86));
    if (!blob || blob.size > 256 * 1024) throw new Error('logo too large');
    return await blobToDataUrl(blob);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('invalid result'));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
