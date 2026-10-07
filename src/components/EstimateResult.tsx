import { AlertCircle, BadgePercent, Check, Clock3, FileDown, FileText, Gauge, LoaderCircle, LockKeyhole, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { formatMinor } from '../money';
import type { CompanyBranding, EstimateResult as Result, LaunchPromotion, Locale, PdfCheckout, PdfExportOffer } from '../types';
import { formatWarning, type MessageKey } from '../i18n';
import { displayUnit } from '../units';
import { PdfBrandingEditor } from './PdfBrandingEditor';

type Props = {
  result: Result | null;
  loading: boolean;
  error: string | null;
  locale: Locale;
  t: Record<MessageKey, string>;
  onRetry: () => void;
  onPay: () => Promise<void>;
  onDownload: () => Promise<void>;
  onApplyPromo: (promoCode: string) => Promise<PdfCheckout>;
  onResetCheckout: () => void;
  pdfOffer: PdfExportOffer;
  launchPromotion: LaunchPromotion | null;
  checkout: PdfCheckout | null;
  paid: boolean;
  branding: CompanyBranding;
  onBranding: (branding: CompanyBranding) => void;
};

const money = (value: number) => new Intl.NumberFormat('ro-MD', { maximumFractionDigits: 2 }).format(value);

export function EstimateResult({ result, loading, error, locale, t, onRetry, onPay, onDownload, onApplyPromo, onResetCheckout, pdfOffer, launchPromotion, checkout, paid, branding, onBranding }: Props) {
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [promoCode, setPromoCode] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);
  const duration = result?.stages.reduce((sum, stage) => sum + (stage.durationDays ?? 0), 0) ?? 0;
  const branded = Boolean(branding.companyName.trim() || branding.logoDataUrl);
  const baseTotalMinor = pdfOffer.pdfPriceMinor + (branded ? pdfOffer.brandingPriceMinor : 0);
  const checkoutTotalMinor = checkout?.pricing.totalMinor ?? baseTotalMinor;
  const checkoutSubtotalMinor = checkout?.pricing.subtotalMinor ?? baseTotalMinor;
  const visibleWarnings = result?.stages.length === 0 ? result.warnings.slice(1) : result?.warnings ?? [];
  const hasAdjustments = Boolean(result && (result.totals.riskReserveAmount > 0 || result.totals.marginAmount > 0 || result.totals.vatAmount > 0));
  const handleDownload = async () => {
    setDownloading(true);
    setDownloadError(null);
    try {
      await onDownload();
    } catch (reason: unknown) {
      setDownloadError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      setDownloading(false);
    }
  };
  const handlePay = async () => {
    setDownloading(true);
    setDownloadError(null);
    try { await onPay(); }
    catch (reason: unknown) { setDownloadError(reason instanceof Error ? reason.message : String(reason)); }
    finally { setDownloading(false); }
  };
  const handleApplyPromo = async () => {
    if (!promoCode.trim()) {
      setPromoError(t.promoRequired);
      return;
    }
    setPromoLoading(true);
    setPromoError(null);
    try { await onApplyPromo(promoCode); }
    catch (reason: unknown) { setPromoError(reason instanceof Error ? reason.message : String(reason)); }
    finally { setPromoLoading(false); }
  };
  return (
    <aside className="result-panel" aria-live="polite">
      <div className="result-sticky">
        {error ? (
          <div className="result-message error"><AlertCircle size={22} /><strong>{t.apiError}</strong><small>{error}</small><button type="button" onClick={onRetry}><RefreshCw size={16} />{t.retry}</button></div>
        ) : !result ? (
          <div className="result-message"><LoaderCircle className="spin" size={24} /><span>{t.load}</span></div>
        ) : (
          <>
            <section className="grand-total">
              <div className="total-label-row"><span>{t.total}</span><small>MDL</small></div>
              <strong>{money(result.totals.grandTotalWithVat)}</strong>
              <div className="total-breakdown">
                <div><span>{t.labor}</span><b>{money(result.totals.laborTotal)}</b></div>
                <div><span>{t.material}</span><b>{money(result.totals.materialTotal)}</b></div>
              </div>
            </section>
            <div className={`quality-card quality-${result.quality.status}`}>
              <div className="quality-heading"><span><Gauge size={15} />{t.completeness}</span><strong>{result.quality.score}%</strong></div>
              <div className="quality-track"><i style={{ width: `${result.quality.score}%` }} /></div>
              <div className="quality-meta">
                <b><i />{t[result.quality.status]}</b>
                {duration > 0 && <span><Clock3 size={13} />{duration} {t.days}</span>}
              </div>
              {result.quality.missingFields.length > 0 && <small>{t.missingData}: {result.quality.missingFields.join(', ')}</small>}
            </div>

            {paid ? (
              <>
                {hasAdjustments && <dl className="totals-list">
                  {result.totals.riskReserveAmount > 0 && <div><dt>{t.reserve}</dt><dd>{money(result.totals.riskReserveAmount)} MDL</dd></div>}
                  {result.totals.marginAmount > 0 && <div><dt>{t.margin}</dt><dd>{money(result.totals.marginAmount)} MDL</dd></div>}
                  {result.totals.vatAmount > 0 && <div><dt>{t.vat}</dt><dd>{money(result.totals.vatAmount)} MDL</dd></div>}
                </dl>}
                <div className="stage-list">
                  {result.stages.length ? result.stages.map((stage) => (
                    <details key={stage.code} open={result.stages.length < 5}>
                      <summary><span>{stage.name}{stage.durationDays && <small><Clock3 size={11} />{stage.durationDays} {t.days}</small>}</span><strong>{money(stage.total)} MDL</strong></summary>
                      <div className="line-table">
                        {stage.lines.map((line) => (
                          <div className="line-row" key={`${line.ruleKey}-${line.description}`}>
                            <span>{line.description}<small>{line.qty} {displayUnit(line.unit, locale)} × {money(line.unitPrice)}</small></span>
                            <b>{money(line.lineTotal)}</b>
                          </div>
                        ))}
                      </div>
                    </details>
                  )) : <p className="empty-result">{result.warnings[0]?.message ?? t.noResults}</p>}
                </div>
              </>
            ) : result.stages.length > 0 ? (
              <div className="calculation-preview" aria-label={t.calculationLocked}>
                {result.stages.slice(0, 2).map((stage, index) => (
                  <div className={`preview-stage ${index > 0 ? 'faded' : ''}`} key={stage.code}>
                    <span>{stage.name}{stage.durationDays && <small><Clock3 size={11} />{stage.durationDays} {t.days}</small>}</span>
                    <strong>{money(stage.total)} MDL</strong>
                  </div>
                ))}
                <div className="preview-fade" aria-hidden="true" />
                <div className="preview-lock" role="status"><LockKeyhole size={16} />{t.calculationLocked}</div>
              </div>
            ) : <p className="empty-result">{result.warnings[0] ? formatWarning(result.warnings[0], locale) : t.noResults}</p>}

            {visibleWarnings.length > 0 && (
              <div className="warning-list">
                {visibleWarnings.map((warning) => <p key={warning.key}><AlertCircle size={14} />{formatWarning(warning, locale)}</p>)}
              </div>
            )}

            <section className={`checkout-card ${paid ? 'paid' : ''}`}>
              <div className="checkout-heading">
                <span><FileText size={19} /></span>
                <div><b>{t.pdfDocument}</b><small>{t.checkoutSubtitle}</small></div>
                {paid && <strong><Check size={14} />{t.paidMock}</strong>}
              </div>

              <PdfBrandingEditor compact branding={branding} offer={pdfOffer} t={t} locale={locale} onChange={onBranding} />

              {launchPromotion?.active && !paid && (
                <div className="launch-promo">
                  <div className="launch-promo-heading">
                    <span><BadgePercent size={18} /><b>{t.launchOffer} −{launchPromotion.discountPercent}%</b></span>
                    <strong>{t.remainingPromo.replace('{remaining}', String(launchPromotion.remaining)).replace('{limit}', String(launchPromotion.limit))}</strong>
                  </div>
                  <div className="promo-control">
                    <input
                      value={promoCode}
                      maxLength={64}
                      autoComplete="off"
                      aria-label={t.promoCode}
                      placeholder={launchPromotion.code}
                      onChange={(event) => {
                        setPromoCode(event.target.value.toUpperCase());
                        setPromoError(null);
                        if (checkout && !paid) onResetCheckout();
                      }}
                    />
                    <button type="button" disabled={promoLoading} onClick={() => void handleApplyPromo()}>
                      {promoLoading ? <LoaderCircle className="spin" size={16} /> : checkout?.pricing.promoCode ? <Check size={16} /> : null}
                      {promoLoading ? t.applyingPromo : t.applyPromo}
                    </button>
                  </div>
                  {promoError && <p className="promo-error"><AlertCircle size={13} />{promoError}</p>}
                </div>
              )}

              <div className="checkout-breakdown">
                <div><span>{t.pdfDocument}</span><strong>{formatMinor(pdfOffer.pdfPriceMinor, pdfOffer.currency, locale)}</strong></div>
                {branded && <div><span>{t.pdfBranding}</span><strong>+{formatMinor(pdfOffer.brandingPriceMinor, pdfOffer.currency, locale)}</strong></div>}
                {checkout?.pricing.promoCode && <div className="discount"><span>{checkout.pricing.promoCode} · −{checkout.pricing.discountPercent}%</span><strong>−{formatMinor(checkout.pricing.discountMinor, checkout.pricing.currency, locale)}</strong></div>}
                <div className="checkout-total"><span>{t.totalPay}</span><strong>{formatMinor(checkoutTotalMinor, pdfOffer.currency, locale)}</strong></div>
              </div>

              {pdfOffer.mode === 'mock' && !paid ? (
                <button type="button" className="print-button" disabled={loading || downloading || checkoutSubtotalMinor <= 0} onClick={() => void handlePay()}>
                  {downloading ? <LoaderCircle className="spin" size={18} /> : <FileDown size={18} />}
                  {downloading ? t.processingPayment : `${t.payTest} · ${formatMinor(checkoutTotalMinor, pdfOffer.currency, locale)}`}
                </button>
              ) : (
                <button type="button" className="print-button" disabled={loading || downloading || !paid || !result.pricing.complete} onClick={() => void handleDownload()}>
                  {downloading ? <LoaderCircle className="spin" size={18} /> : <FileDown size={18} />}
                  {downloading ? t.preparingPdf : paid ? (result.pricing.complete ? t.print : t.fillPricesFirst) : t.paymentSoonShort}
                </button>
              )}
              {downloadError && <p className="download-error"><AlertCircle size={13} />{t.pdfError}: {downloadError}</p>}
            </section>
          </>
        )}
      </div>
    </aside>
  );
}
