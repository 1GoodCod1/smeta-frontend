import { AlertCircle, BadgePercent, Check, FileDown, FileText, LoaderCircle, LockKeyhole, ReceiptText, RefreshCw, Wrench } from 'lucide-react';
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
  customItemCount: number;
  onEditCustomItems: () => void;
  onBranding: (branding: CompanyBranding) => void;
};

function ruPlural(count: number, [one, few, many]: [string, string, string]) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export function EstimateResult({ result, loading, error, locale, t, onRetry, onPay, onDownload, onApplyPromo, onResetCheckout, pdfOffer, launchPromotion, checkout, paid, branding, customItemCount, onEditCustomItems, onBranding }: Props) {
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [promoCode, setPromoCode] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);
  const branded = Boolean(branding.companyName.trim() || branding.logoDataUrl);
  const showOverviewPromo = Boolean(launchPromotion?.active && !paid);
  const baseTotalMinor = pdfOffer.pdfPriceMinor + (branded ? pdfOffer.brandingPriceMinor : 0);
  const checkoutTotalMinor = checkout?.pricing.totalMinor ?? baseTotalMinor;
  const checkoutSubtotalMinor = checkout?.pricing.subtotalMinor ?? baseTotalMinor;
  const visibleWarnings = result?.stages.length === 0 ? result.warnings.slice(1) : result?.warnings ?? [];
  const hasAdjustments = Boolean(result && (result.totals.riskReserveAmount > 0 || result.totals.marginAmount > 0 || result.totals.vatAmount > 0));
  const adjustmentTotal = result ? result.totals.grandTotalWithVat - result.totals.subtotal : 0;
  const detailedResources = Boolean(result?.resourceTotals && ((result.resourceTotals.equipment ?? 0) > 0 || (result.resourceTotals.subcontract ?? 0) > 0));
  const previewVisibleCount = result ? Math.ceil(result.stages.length / 2) : 0;
  const money = (value: number) => new Intl.NumberFormat(locale === 'ru' ? 'ru-RU' : 'ro-MD', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
  const canPurchase = Boolean(
    result
    && result.stages.length > 0
    && result.pricing.complete
    && result.totals.grandTotalWithVat > 0,
  );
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
    if (!canPurchase) {
      setPromoError(t.fillPricesFirst);
      return;
    }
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
    <aside className="result-panel er-sheet" aria-live="polite">
      <div className="result-sticky er-stack">
        {error ? (
          <div className="result-message error"><AlertCircle size={22} /><strong>{t.apiError}</strong><small>{error}</small><button type="button" onClick={onRetry}><RefreshCw size={16} />{t.retry}</button></div>
        ) : !result ? (
          <div className="result-message"><LoaderCircle className="spin" size={24} /><span>{t.load}</span></div>
        ) : (
          <>
            <div className={`result-overview er-overview${showOverviewPromo ? '' : ' er-overview--solo'}`}>
              <section className="grand-total er-total-card">
                <div className="result-kicker er-kicker"><span>{locale === 'ru' ? 'Итог сметы' : 'Total deviz'}</span><b>{result.category.name}</b></div>
                <div className="total-label-row"><span>{t.total}</span><small>MDL</small></div>
                <strong>{money(result.totals.grandTotalWithVat)}</strong>
                <div className="total-breakdown">
                  <div><span>{t.labor}</span><b>{money(detailedResources ? result.resourceTotals?.labor ?? 0 : result.totals.laborTotal)}</b></div>
                  <div><span>{t.material}</span><b>{money(detailedResources ? result.resourceTotals?.material ?? 0 : result.totals.materialTotal)}</b></div>
                  {detailedResources && Boolean(result.resourceTotals?.equipment) && <div><span>{locale === 'ru' ? 'Техника' : 'Utilaj'}</span><b>{money(result.resourceTotals?.equipment ?? 0)}</b></div>}
                  {detailedResources && Boolean(result.resourceTotals?.subcontract) && <div><span>{locale === 'ru' ? 'Субподряд' : 'Subcontract'}</span><b>{money(result.resourceTotals?.subcontract ?? 0)}</b></div>}
                  <div><span>{locale === 'ru' ? 'Корректировки' : 'Ajustări'}</span><b>{money(adjustmentTotal)}</b></div>
                </div>
              </section>
              {showOverviewPromo && launchPromotion && (
                <LaunchPromoPanel
                  launchPromotion={launchPromotion}
                  locale={locale}
                  t={t}
                  promoCode={promoCode}
                  promoLoading={promoLoading}
                  promoError={promoError}
                  canPurchase={canPurchase}
                  applied={Boolean(checkout?.pricing.promoCode)}
                  onPromoCodeChange={(value) => {
                    setPromoCode(value);
                    setPromoError(null);
                    if (checkout && !paid) onResetCheckout();
                  }}
                  onApply={() => void handleApplyPromo()}
                />
              )}
            </div>

            {result.projectSummary?.type === 'construction' && <section className="result-project-summary">
              <div><small>{locale === 'ru' ? 'ОБЪЕКТ' : 'OBIECT'}</small><strong>{result.projectSummary.title || (locale === 'ru' ? 'Без названия' : 'Fără denumire')}</strong><span>{result.projectSummary.location || '—'}</span></div>
              <dl>
                <div><dt>{locale === 'ru' ? 'Работы' : 'Lucrări'}</dt><dd>{constructionWorkLabel(result.projectSummary.workType, locale)}</dd></div>
                <div><dt>{locale === 'ru' ? 'Тип' : 'Tip'}</dt><dd>{constructionObjectLabel(result.projectSummary.objectType, locale)}</dd></div>
                <div><dt>{locale === 'ru' ? 'Площадь' : 'Suprafață'}</dt><dd>{result.projectSummary.grossAreaM2 || '—'} m²</dd></div>
                <div><dt>{locale === 'ru' ? 'Уровни' : 'Niveluri'}</dt><dd>{result.projectSummary.floors || '—'}</dd></div>
                <div><dt>{locale === 'ru' ? 'Этапы' : 'Etape'}</dt><dd>{result.projectSummary.phaseCount}</dd></div>
                <div><dt>{locale === 'ru' ? 'Предложение' : 'Oferta'}</dt><dd>{result.projectSummary.quoteValidDays} {locale === 'ru' ? 'дн.' : 'zile'}</dd></div>
              </dl>
              {result.projectSummary.milestones.length > 0 && <p>{locale === 'ru' ? 'Этапы оплаты' : 'Etape de plată'}: {result.projectSummary.milestones.map((item) => {
                const mdl = result.totals.grandTotalWithVat > 0 && item.paymentPct > 0
                  ? ` · ${money(result.totals.grandTotalWithVat * item.paymentPct / 100)} MDL`
                  : '';
                return `${item.name || '—'} ${item.paymentPct}%${mdl} / ${item.durationDays} ${locale === 'ru' ? 'дн.' : 'zile'}`;
              }).join(' · ')}</p>}
            </section>}

            {result.projectSummary?.type === 'roof' && <section className="result-project-summary">
              <div><small>{locale === 'ru' ? 'ОБЪЕКТ' : 'OBIECT'}</small><strong>{result.projectSummary.title || (locale === 'ru' ? 'Без названия' : 'Fără denumire')}</strong><span>{result.projectSummary.location || '—'}</span></div>
              <dl><div><dt>{locale === 'ru' ? 'Работы' : 'Lucrări'}</dt><dd>{roofWorkLabel(result.projectSummary.workType, locale)}</dd></div><div><dt>{locale === 'ru' ? 'Система' : 'Sistem'}</dt><dd>{roofSystemLabel(result.projectSummary.roofSystem, locale)}</dd></div><div><dt>{locale === 'ru' ? 'Зоны' : 'Zone'}</dt><dd>{result.projectSummary.zoneCount}</dd></div><div><dt>{locale === 'ru' ? 'Предложение' : 'Oferta'}</dt><dd>{result.projectSummary.quoteValidDays} {locale === 'ru' ? 'дн.' : 'zile'}</dd></div><div><dt>{locale === 'ru' ? 'Гарантия' : 'Garanție'}</dt><dd>{result.projectSummary.warrantyMonths || '—'}{result.projectSummary.warrantyMonths ? ` ${locale === 'ru' ? 'мес.' : 'luni'}` : ''}</dd></div></dl>
              {result.projectSummary.milestones.length > 0 && <p>{locale === 'ru' ? 'Этапы оплаты' : 'Etape de plată'}: {result.projectSummary.milestones.map((item) => `${item.name || '—'} ${item.paymentPct}%`).join(' · ')}</p>}
            </section>}

            {result.projectSummary?.type === 'windows_doors' && <section className="result-project-summary">
              <div><small>{locale === 'ru' ? 'ОБЪЕКТ' : 'OBIECT'}</small><strong>{result.projectSummary.title || (locale === 'ru' ? 'Без названия' : 'Fără denumire')}</strong><span>{result.projectSummary.location || '—'}</span></div>
              <dl><div><dt>{locale === 'ru' ? 'Сценарий' : 'Scenariu'}</dt><dd>{joineryWorkLabel(result.projectSummary.workType, locale)}</dd></div><div><dt>{locale === 'ru' ? 'Изделия' : 'Produse'}</dt><dd>{result.projectSummary.productCount}</dd></div><div><dt>{locale === 'ru' ? 'Площадь' : 'Suprafață'}</dt><dd>{result.projectSummary.totalAreaM2} m²</dd></div><div><dt>{locale === 'ru' ? 'Предложение' : 'Oferta'}</dt><dd>{result.projectSummary.quoteValidDays} {locale === 'ru' ? 'дн.' : 'zile'}</dd></div><div><dt>{locale === 'ru' ? 'Гарантия' : 'Garanție'}</dt><dd>{result.projectSummary.warrantyMonths || '—'}{result.projectSummary.warrantyMonths ? ` ${locale === 'ru' ? 'мес.' : 'luni'}` : ''}</dd></div></dl>
              {result.projectSummary.products.length > 0 && <p>{result.projectSummary.products.slice(0, 5).map((item) => `${item.name || '—'} · ${item.quantity} × ${item.widthMm}×${item.heightMm} mm`).join(' · ')}{result.projectSummary.products.length > 5 ? ` · +${result.projectSummary.products.length - 5}` : ''}</p>}
            </section>}

            {result.projectSummary?.type === 'paving' && <section className="result-project-summary">
              <div><small>{locale === 'ru' ? 'ОБЪЕКТ' : 'OBIECT'}</small><strong>{result.projectSummary.title || (locale === 'ru' ? 'Без названия' : 'Fără denumire')}</strong><span>{result.projectSummary.location || '—'}{result.projectSummary.outsideCityKm > 0 ? ` · ${result.projectSummary.outsideCityKm} km` : ''}</span></div>
              <dl>
                <div><dt>{locale === 'ru' ? 'Сценарий' : 'Scenariu'}</dt><dd>{pavingWorkLabel(result.projectSummary.workType, locale)}</dd></div>
                <div><dt>{locale === 'ru' ? 'Зоны' : 'Zone'}</dt><dd>{result.projectSummary.zoneCount}</dd></div>
                <div><dt>{locale === 'ru' ? 'Укладка' : 'Montaj'}</dt><dd>{result.projectSummary.pavementAreaM2} m²</dd></div>
                <div><dt>{locale === 'ru' ? 'Приёмка' : 'Predare'}</dt><dd>{result.projectSummary.handoverIncluded ? (locale === 'ru' ? 'Да' : 'Da') : (locale === 'ru' ? 'Нет' : 'Nu')}</dd></div>
              </dl>
            </section>}

            {result.projectSummary?.type === 'facade' && <section className="result-project-summary">
              <div><small>{locale === 'ru' ? 'ОБЪЕКТ' : 'OBIECT'}</small><strong>{result.projectSummary.title || (locale === 'ru' ? 'Без названия' : 'Fără denumire')}</strong><span>{result.projectSummary.location || '—'}{result.projectSummary.outsideCityKm > 0 ? ` · ${result.projectSummary.outsideCityKm} km` : ''}</span></div>
              <dl>
                <div><dt>{locale === 'ru' ? 'Работы' : 'Lucrări'}</dt><dd>{facadeWorkTypeLabel(result.projectSummary.workType, locale)}</dd></div>
                <div><dt>{locale === 'ru' ? 'Объект' : 'Obiect'}</dt><dd>{facadeObjectTypeLabel(result.projectSummary.objectType, locale)}</dd></div>
                <div><dt>{locale === 'ru' ? 'Зоны' : 'Zone'}</dt><dd>{result.projectSummary.zoneCount}</dd></div>
                <div><dt>{locale === 'ru' ? 'Чистая' : 'Netă'}</dt><dd>{result.projectSummary.netAreaM2} m²</dd></div>
                <div><dt>{locale === 'ru' ? 'Валовая' : 'Brută'}</dt><dd>{result.projectSummary.grossAreaM2} m²</dd></div>
                <div><dt>{locale === 'ru' ? 'Приёмка' : 'Predare'}</dt><dd>{result.projectSummary.handoverIncluded ? (locale === 'ru' ? 'Да' : 'Da') : (locale === 'ru' ? 'Нет' : 'Nu')}</dd></div>
              </dl>
            </section>}

            {result.projectSummary?.type === 'solar' && <section className="result-project-summary">
              <div><small>{locale === 'ru' ? 'ОБЪЕКТ' : 'OBIECT'}</small><strong>{result.projectSummary.title || (locale === 'ru' ? 'Без названия' : 'Fără denumire')}</strong><span>{result.projectSummary.location || '—'}</span></div>
              <dl><div><dt>{locale === 'ru' ? 'Режим' : 'Regim'}</dt><dd>{solarConnectionLabel(result.projectSummary.connectionMode, locale)}</dd></div><div><dt>{locale === 'ru' ? 'Архитектура' : 'Arhitectură'}</dt><dd>{solarArchitectureLabel(result.projectSummary.architecture, locale)}</dd></div><div><dt>DC</dt><dd>{result.projectSummary.dcPowerKwp} kWp</dd></div><div><dt>AC</dt><dd>{result.projectSummary.acPowerKw} kW</dd></div><div><dt>{locale === 'ru' ? 'Панели' : 'Panouri'}</dt><dd>{result.projectSummary.panelCount}</dd></div>{result.projectSummary.batteryUsableKwh > 0 && <div><dt>{locale === 'ru' ? 'Накопитель' : 'Stocare'}</dt><dd>{result.projectSummary.batteryUsableKwh} kWh</dd></div>}</dl>
              <p>{result.projectSummary.dso === 'premier' ? 'Premier Energy Distribution' : result.projectSummary.dso === 'red_nord' ? 'RED-Nord' : (locale === 'ru' ? 'Другой оператор' : 'Alt operator')} · {result.projectSummary.zoneCount} {locale === 'ru' ? 'зон' : 'zone'}</p>
            </section>}

            <div className="result-layout er-layout">
              <article className="estimate-review er-review facade-card">

            <div className="result-section-heading er-section-head">
              <span><ReceiptText size={19} /></span>
              <div><h2>{locale === 'ru' ? 'Состав сметы' : 'Conținutul devizului'}</h2><p>{result.stages.length} {locale === 'ru' ? ruPlural(result.stages.length, ['раздел', 'раздела', 'разделов']) : (result.stages.length === 1 ? 'secțiune' : 'secțiuni')}</p></div>
            </div>

            {customItemCount > 0 && (
              <div className="custom-result-link er-custom-link">
                <span><Wrench size={16} />{locale === 'ru' ? `Свои позиции: ${customItemCount}` : `Poziții proprii: ${customItemCount}`}</span>
                <button type="button" onClick={onEditCustomItems}>{locale === 'ru' ? 'Изменить цены' : 'Modifică prețurile'}</button>
              </div>
            )}

            {paid ? (
              <>
                <div className="estimate-assumptions er-assumptions">
                  <strong>{locale === 'ru' ? 'Что учтено в расчёте' : 'Ce este inclus în calcul'}</strong>
                  <span>{locale === 'ru' ? 'Доступ' : 'Acces'}: {result.assumptions.accessDifficulty}</span>
                  <span>{locale === 'ru' ? 'Срочность' : 'Urgență'}: {result.assumptions.urgency}</span>
                  <span>{locale === 'ru' ? 'Коэффициент работ' : 'Coeficient manoperă'}: ×{result.assumptions.laborMultiplier}</span>
                  <span>{locale === 'ru' ? 'Материалы' : 'Materiale'}: {result.assumptions.includeMaterials ? t.yes : t.no}</span>
                  <span>{t.margin}: {result.assumptions.marginPct}%</span>
                  <span>{t.reserve}: {result.assumptions.riskReservePct}%</span>
                  <span>{t.vat}: {result.assumptions.vatRate}%</span>
                </div>
                {hasAdjustments && <dl className="totals-list">
                  {result.totals.riskReserveAmount > 0 && <div><dt>{t.reserve}</dt><dd>{money(result.totals.riskReserveAmount)} MDL</dd></div>}
                  {result.totals.marginAmount > 0 && <div><dt>{t.margin}</dt><dd>{money(result.totals.marginAmount)} MDL</dd></div>}
                  {result.totals.vatAmount > 0 && <div><dt>{t.vat}</dt><dd>{money(result.totals.vatAmount)} MDL</dd></div>}
                </dl>}
                <div className="stage-list">
                  {result.stages.length ? result.stages.map((stage) => (
                    <details key={stage.code} open={result.stages.length < 5}>
                      <summary><span>{stage.name}</span><strong>{money(stage.total)}</strong></summary>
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
                <div className="preview-heading">
                  <span>{locale === 'ru' ? 'Состав расчёта' : 'Structura calculului'}</span>
                  <small>50% {locale === 'ru' ? 'открыто' : 'vizibil'}</small>
                </div>
                {result.stages.map((stage, index) => (
                  <div className={`preview-stage ${result.stages.length === 1 ? 'partial' : index >= previewVisibleCount ? 'locked' : ''}`} key={stage.code}>
                    <span>{stage.name}</span>
                    <strong>{money(stage.total)}</strong>
                  </div>
                ))}
                <div className="preview-lock" role="status"><LockKeyhole size={16} /><span><b>{locale === 'ru' ? 'Остальная часть защищена' : 'Restul calculului este protejat'}</b><small>{t.calculationLocked}</small></span></div>
              </div>
            ) : <p className="empty-result">{result.warnings[0] ? formatWarning(result.warnings[0], locale) : t.noResults}</p>}

            {visibleWarnings.length > 0 && (
              <div className="warning-list">
                {visibleWarnings.map((warning) => <p key={warning.key}><AlertCircle size={14} />{formatWarning(warning, locale)}</p>)}
              </div>
            )}
              </article>

            <div className="document-purchase er-checkout-wrap">
            <section className={`checkout-card er-checkout facade-card ${paid ? 'paid' : ''}`}>
              <div className="checkout-heading er-checkout-head">
                <span><FileText size={19} /></span>
                <div><b>{t.pdfDocument}</b><small>{t.checkoutSubtitle}</small></div>
                {paid && <strong><Check size={14} />{t.paidMock}</strong>}
              </div>

              <PdfBrandingEditor variant="flow" compact branding={branding} offer={pdfOffer} t={t} locale={locale} onChange={onBranding} />

              <div className="checkout-breakdown">
                <div><span>{t.pdfDocument}</span><strong>{formatMinor(pdfOffer.pdfPriceMinor, pdfOffer.currency, locale)}</strong></div>
                {branded && <div><span>{t.pdfBranding}</span><strong>+{formatMinor(pdfOffer.brandingPriceMinor, pdfOffer.currency, locale)}</strong></div>}
                {checkout?.pricing.promoCode && <div className="discount"><span>{checkout.pricing.promoCode} · −{checkout.pricing.discountPercent}%</span><strong>−{formatMinor(checkout.pricing.discountMinor, checkout.pricing.currency, locale)}</strong></div>}
                <div className="checkout-total"><span>{t.totalPay}</span><strong>{formatMinor(checkoutTotalMinor, pdfOffer.currency, locale)}</strong></div>
              </div>

              {pdfOffer.mode === 'mock' && !paid ? (
                <button type="button" className="print-button" disabled={loading || downloading || checkoutSubtotalMinor <= 0 || !canPurchase} onClick={() => void handlePay()}>
                  {downloading ? <LoaderCircle className="spin" size={18} /> : <FileDown size={18} />}
                  {downloading ? t.processingPayment : !canPurchase ? t.fillPricesFirst : `${t.payTest} · ${formatMinor(checkoutTotalMinor, pdfOffer.currency, locale)}`}
                </button>
              ) : (
                <button type="button" className="print-button" disabled={loading || downloading || !paid || !canPurchase} onClick={() => void handleDownload()}>
                  {downloading ? <LoaderCircle className="spin" size={18} /> : <FileDown size={18} />}
                  {downloading ? t.preparingPdf : paid ? (result.pricing.complete ? t.print : t.fillPricesFirst) : t.paymentSoonShort}
                </button>
              )}
              {downloadError && <p className="download-error"><AlertCircle size={13} />{t.pdfError}: {downloadError}</p>}
            </section>
            </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}

function LaunchPromoPanel({
  launchPromotion,
  locale,
  t,
  promoCode,
  promoLoading,
  promoError,
  canPurchase,
  applied,
  onPromoCodeChange,
  onApply,
}: {
  launchPromotion: LaunchPromotion;
  locale: Locale;
  t: Record<MessageKey, string>;
  promoCode: string;
  promoLoading: boolean;
  promoError: string | null;
  canPurchase: boolean;
  applied: boolean;
  onPromoCodeChange: (value: string) => void;
  onApply: () => void;
}) {
  return (
    <section className="er-promo-overview" aria-labelledby="er-promo-title">
      <div className="er-promo-top" id="er-promo-title">
        <BadgePercent size={18} aria-hidden="true" />
        <b>{t.launchOffer} −{launchPromotion.discountPercent}%</b>
      </div>
      <div className="er-promo-control">
        <input
          value={promoCode}
          maxLength={64}
          autoComplete="off"
          aria-label={t.promoCode}
          placeholder={launchPromotion.code}
          onChange={(event) => onPromoCodeChange(event.target.value.toUpperCase())}
        />
        <button type="button" disabled={promoLoading || !canPurchase} onClick={onApply}>
          {promoLoading ? <LoaderCircle className="spin" size={16} /> : applied ? <Check size={16} /> : null}
          <span>{promoLoading ? t.applyingPromo : applied ? (locale === 'ru' ? 'Готово' : 'Gata') : t.applyPromo}</span>
        </button>
      </div>
      {promoError && <p className="er-promo-error"><AlertCircle size={13} />{promoError}</p>}
    </section>
  );
}

function pavingWorkLabel(value: 'new' | 'replacement' | 'repair' | 'relaying', locale: 'ru' | 'ro') {
  const labels = {
    ru: { new: 'Новое мощение', replacement: 'Полная замена', repair: 'Частичный ремонт', relaying: 'Переукладка' },
    ro: { new: 'Pavaj nou', replacement: 'Înlocuire completă', repair: 'Reparație parțială', relaying: 'Remontare' },
  };
  return labels[locale][value];
}
function facadeWorkTypeLabel(value: 'new' | 'renovation' | 'repair' | 'painting', locale: 'ru' | 'ro') {
  const labels = {
    ru: { new: 'Полное утепление', renovation: 'Реконструкция', repair: 'Частичный ремонт', painting: 'Покраска' },
    ro: { new: 'Izolare completă', renovation: 'Renovare', repair: 'Reparație parțială', painting: 'Vopsire' },
  };
  return labels[locale][value];
}
function facadeObjectTypeLabel(value: 'house' | 'apartment_block' | 'commercial' | 'other', locale: 'ru' | 'ro') {
  const labels = {
    ru: { house: 'Частный дом', apartment_block: 'МКД', commercial: 'Коммерческое', other: 'Другое' },
    ro: { house: 'Casă', apartment_block: 'Bloc', commercial: 'Comercial', other: 'Altul' },
  };
  return labels[locale][value];
}
function constructionWorkLabel(value:'new'|'extension'|'reconstruction'|'repair',locale:'ru'|'ro'){const labels={ru:{new:'Новое строительство',extension:'Пристройка / расширение',reconstruction:'Реконструкция',repair:'Ремонт'},ro:{new:'Construcție nouă',extension:'Extindere',reconstruction:'Reconstrucție',repair:'Reparație'}};return labels[locale][value]}
function constructionObjectLabel(value:'house'|'multi_residential'|'commercial'|'industrial'|'civil_works'|'other',locale:'ru'|'ro'){const labels={ru:{house:'Частный дом',multi_residential:'Многоквартирный дом',commercial:'Коммерческое здание',industrial:'Промышленное здание',civil_works:'Инженерное сооружение',other:'Другое'},ro:{house:'Casă individuală',multi_residential:'Bloc locativ',commercial:'Clădire comercială',industrial:'Clădire industrială',civil_works:'Construcție inginerească',other:'Altul'}};return labels[locale][value]}
function roofWorkLabel(value:'new'|'replacement'|'repair',locale:'ru'|'ro'){const labels={ru:{new:'Новая крыша',replacement:'Полная замена',repair:'Локальный ремонт'},ro:{new:'Acoperiș nou',replacement:'Înlocuire completă',repair:'Reparație locală'}};return labels[locale][value]}
function roofSystemLabel(value:'pitched'|'flat'|'mixed',locale:'ru'|'ro'){const labels={ru:{pitched:'Скатная',flat:'Плоская',mixed:'Смешанная'},ro:{pitched:'Înclinat',flat:'Plat',mixed:'Mixt'}};return labels[locale][value]}
function joineryWorkLabel(value:'new'|'replacement'|'repair',locale:'ru'|'ro'){const labels={ru:{new:'Новые изделия',replacement:'Замена',repair:'Ремонт'},ro:{new:'Produse noi',replacement:'Înlocuire',repair:'Reparație'}};return labels[locale][value]}
function solarConnectionLabel(value:'grid'|'hybrid'|'off_grid',locale:'ru'|'ro'){const labels={ru:{grid:'Сетевая',hybrid:'Гибридная',off_grid:'Автономная'},ro:{grid:'On-grid',hybrid:'Hibridă',off_grid:'Off-grid'}};return labels[locale][value]}
function solarArchitectureLabel(value:'string'|'string_optimizers'|'microinverter',locale:'ru'|'ro'){const labels={ru:{string:'Стринговая',string_optimizers:'Стринговая с оптимизаторами',microinverter:'Микроинверторы'},ro:{string:'String',string_optimizers:'String cu optimizatoare',microinverter:'Microinvertoare'}};return labels[locale][value]}
