import { CircleHelp, Mail, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { calculateEstimate, checkoutPdf, confirmPdfCheckout, downloadEstimatePdf, getCategories, getCategory, getLaunchPromotion, getPdfExportOffer } from './api';
import { CategoryRail } from './components/CategoryRail';
import { EstimateForm } from './components/EstimateForm';
import { EstimateResult } from './components/EstimateResult';
import { PrivacyModal } from './components/PrivacyModal';
import { SupportModal } from './components/SupportModal';
import { getMessages } from './i18n';
import type { CalculationSettings, Category, CategoryDetail, CompanyBranding, EstimateResult as Result, LaunchPromotion, Locale, PdfCheckout, PdfExportOffer, Room } from './types';

const DRAFT_KEY = 'forma-public-draft-v1';
const LEGACY_DRAFT_KEY = 'smeta-public-draft-v7';
const DEFAULT_SETTINGS: CalculationSettings = { marginPct: 12, riskReservePct: 5, vatRate: 0, accessDifficulty: 'easy', urgency: 'normal', siteFloor: 0 };
const DEFAULT_ROOMS: Room[] = [{ id: 'room-1', name: 'Помещение 1', width: 4, height: 5 }];

const DEFAULT_BRANDING: CompanyBranding = { companyName: '' };
const DEFAULT_PDF_OFFER: PdfExportOffer = { mode: 'placeholder', status: 'coming_soon', canExport: false, pdfPriceMinor: 0, brandingPriceMinor: 0, currency: 'MDL', fractionDigits: 2 };

type Draft = { categorySlug: string; diagnostic: Record<string, unknown>; rooms: Room[]; settings: CalculationSettings; branding: CompanyBranding; unitPrices: Record<string, number> };

function loadDraft(): Partial<Draft> {
  try { return JSON.parse(localStorage.getItem(DRAFT_KEY) ?? localStorage.getItem(LEGACY_DRAFT_KEY) ?? '{}') as Partial<Draft>; }
  catch { return {}; }
}

export function App() {
  const initial = useMemo(loadDraft, []);
  const [locale, setLocale] = useState<Locale>('ru');
  const [categories, setCategories] = useState<Category[]>([]);
  const [categorySlug, setCategorySlug] = useState(initial.categorySlug ?? 'constructii');
  const [detail, setDetail] = useState<CategoryDetail | null>(null);
  const [diagnostic, setDiagnostic] = useState<Record<string, unknown>>(initial.diagnostic ?? {});
  const [rooms, setRooms] = useState<Room[]>(initial.rooms?.length ? initial.rooms : DEFAULT_ROOMS);
  const [settings, setSettings] = useState<CalculationSettings>(initial.settings ?? DEFAULT_SETTINGS);
  const [branding, setBranding] = useState<CompanyBranding>(initial.branding ?? DEFAULT_BRANDING);
  const [unitPrices, setUnitPrices] = useState<Record<string, number>>(initial.unitPrices ?? {});
  const [paymentToken, setPaymentToken] = useState<string | null>(null);
  const [checkout, setCheckout] = useState<PdfCheckout | null>(null);
  const [pdfOffer, setPdfOffer] = useState<PdfExportOffer>(DEFAULT_PDF_OFFER);
  const [launchPromotion, setLaunchPromotion] = useState<LaunchPromotion | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<'faq' | 'contacts' | 'privacy' | null>(null);
  const calculateAbort = useRef<AbortController | null>(null);
  const t = getMessages(locale);

  useEffect(() => {
    document.documentElement.lang = locale;
    const controller = new AbortController();
    void getCategories(locale, controller.signal)
      .then(setCategories)
      .catch(() => { if (!controller.signal.aborted) setCategories([]); });
    return () => controller.abort();
  }, [locale]);

  useEffect(() => {
    // Force already-open tabs to refresh the brand icon.
    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (favicon) favicon.href = '/favicon.svg?v=9';
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void getPdfExportOffer(controller.signal).then(setPdfOffer).catch(() => setPdfOffer(DEFAULT_PDF_OFFER));
    return () => controller.abort();
  }, []);

  const refreshLaunchPromotion = useCallback((signal?: AbortSignal) => {
    return getLaunchPromotion(signal).then(setLaunchPromotion).catch(() => setLaunchPromotion(null));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void refreshLaunchPromotion(controller.signal);
    const timer = window.setInterval(() => void refreshLaunchPromotion(controller.signal), 30_000);
    return () => {
      window.clearInterval(timer);
      controller.abort();
    };
  }, [refreshLaunchPromotion]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    void getCategory(categorySlug, locale, controller.signal)
      .then((next) => {
        setDetail(next);
        setDiagnostic((current) => {
          if (!current || Object.keys(current).length === 0) return next.defaults;
          const allowedKeys = new Set([
            'enabledWorkModules',
            'materialIncluded',
            ...(next.config.customFields ?? []).map((f) => f.key),
            ...(next.config.diagnosticQuestions ?? []).map((q) => q.key),
          ]);
          const filtered: Record<string, unknown> = {};
          for (const [k, v] of Object.entries(current)) {
            if (allowedKeys.has(k)) filtered[k] = v;
          }
          return Object.keys(filtered).length > 0 ? filtered : next.defaults;
        });
        setUnitPrices((current) => {
          const valid = new Set(next.config.pricingRules.map((rule) => rule.priceKey));
          return Object.fromEntries(Object.entries(current).filter(([key]) => valid.has(key)));
        });
        setSettings((current) => ({ ...current, marginPct: current.marginPct ?? next.config.defaultMarginPct }));
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : String(reason));
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [categorySlug, locale]);

  const runCalculation = useCallback(() => {
    if (!detail) return;
    calculateAbort.current?.abort();
    const controller = new AbortController();
    calculateAbort.current = controller;
    setLoading(true);
    setError(null);
    void calculateEstimate({
      categorySlug,
      locale,
      diagnostic,
      rooms,
      settings,
      unitPrices,
      usesRoomPlan: detail.config.professionalProfile?.usesRoomPlan === true,
    }, controller.signal)
      .then(setResult)
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : String(reason));
      })
      .finally(() => {
        if (calculateAbort.current === controller) setLoading(false);
      });
  }, [categorySlug, detail, diagnostic, locale, rooms, settings, unitPrices]);

  useEffect(() => {
    const timer = window.setTimeout(runCalculation, 320);
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ categorySlug, diagnostic, rooms, settings, branding, unitPrices } satisfies Draft));
    } catch {
      // The calculator remains usable if browser storage is unavailable or full.
    }
    return () => window.clearTimeout(timer);
  }, [runCalculation, categorySlug, diagnostic, rooms, settings, branding, unitPrices]);

  const selectCategory = (slug: string) => {
    setCategorySlug(slug);
    setDiagnostic({});
    setUnitPrices({});
    setPaymentToken(null);
    setCheckout(null);
    setResult(null);
  };

  const downloadPdf = useCallback(() => {
    if (!detail) return Promise.reject(new Error('Category is not loaded'));
    if (!paymentToken) return Promise.reject(new Error(locale === 'ru' ? 'Сначала выполните тестовую оплату.' : 'Efectuați mai întâi plata de test.'));
    return downloadEstimatePdf({
      categorySlug,
      locale,
      diagnostic,
      rooms,
      settings,
      unitPrices,
      usesRoomPlan: detail.config.professionalProfile?.usesRoomPlan === true,
    }, branding, paymentToken);
  }, [branding, categorySlug, detail, diagnostic, locale, paymentToken, rooms, settings, unitPrices]);

  const applyPromo = useCallback(async (promoCode: string) => {
    const branded = Boolean(branding.companyName.trim() || branding.logoDataUrl);
    try {
      const nextCheckout = await checkoutPdf(categorySlug, branded, locale, promoCode);
      setCheckout(nextCheckout);
      setPaymentToken(null);
      return nextCheckout;
    } finally {
      await refreshLaunchPromotion();
    }
  }, [branding, categorySlug, locale, refreshLaunchPromotion]);

  const payForPdf = useCallback(async () => {
    const branded = Boolean(branding.companyName.trim() || branding.logoDataUrl);
    const pending = checkout ?? await checkoutPdf(categorySlug, branded, locale);
    setCheckout(pending);
    try {
      const confirmed = await confirmPdfCheckout(pending.checkoutToken, locale);
      setPaymentToken(confirmed.paymentToken);
      setCheckout({ ...pending, pricing: confirmed.pricing });
    } finally {
      await refreshLaunchPromotion();
    }
  }, [branding, categorySlug, checkout, locale, refreshLaunchPromotion]);

  const clearDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    localStorage.removeItem(LEGACY_DRAFT_KEY);
    setRooms(DEFAULT_ROOMS.map((room) => ({ ...room, name: locale === 'ru' ? 'Помещение 1' : 'Încăpere 1' })));
    setSettings({ ...DEFAULT_SETTINGS, marginPct: detail?.config.defaultMarginPct ?? 12 });
    setBranding(DEFAULT_BRANDING);
    setUnitPrices({});
    setPaymentToken(null);
    setCheckout(null);
    setDiagnostic(detail?.defaults ?? {});
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#top" aria-label="Forma">
            <span className="brand-mark"><FormaMark /></span>
            <span className="brand-copy"><b>FORMA</b></span>
          </a>
          <div className="header-actions">
            <nav>
              <button type="button" onClick={() => setActiveModal('faq')}><CircleHelp size={16} />{t.faq}</button>
              <button type="button" onClick={() => setActiveModal('contacts')}><Mail size={16} />{t.contacts}</button>
              <button type="button" onClick={() => setActiveModal('privacy')}><ShieldCheck size={16} />{t.privacy}</button>
            </nav>
            <div className="locale-switch" aria-label="Language"><button className={locale === 'ru' ? 'active' : ''} onClick={() => setLocale('ru')}>RU</button><button className={locale === 'ro' ? 'active' : ''} onClick={() => setLocale('ro')}>RO</button></div>
          </div>
        </div>
      </header>

      <div className="workspace" id="top">
        <CategoryRail title={t.categories} searchLabel={t.search} categories={categories} selected={categorySlug} onSelect={selectCategory} />
        {detail ? (
          <EstimateForm categorySlug={categorySlug} locale={locale} categoryName={detail.name} config={detail.config} diagnostic={diagnostic} rooms={rooms} settings={settings} unitPrices={unitPrices} requiredPriceKeys={result?.pricing.requiredRuleKeys} t={t} onDiagnostic={setDiagnostic} onRooms={setRooms} onSettings={setSettings} onUnitPrices={setUnitPrices} onClear={clearDraft} />
        ) : <main className="estimate-form loading-form">{t.load}</main>}
        <EstimateResult result={result} loading={loading} error={error} locale={locale} t={t} onRetry={runCalculation} onPay={payForPdf} onDownload={downloadPdf} onApplyPromo={applyPromo} onResetCheckout={() => { setCheckout(null); setPaymentToken(null); }} pdfOffer={pdfOffer} launchPromotion={launchPromotion} checkout={checkout} paid={Boolean(paymentToken)} branding={branding} onBranding={(next) => { setBranding(next); setPaymentToken(null); setCheckout(null); }} />
      </div>

      <footer>
        <span>FORMA · Moldova · 2026</span>
        <div className="footer-links">
          <button type="button" onClick={() => setActiveModal('faq')}>{t.faq}</button>
          <button type="button" onClick={() => setActiveModal('contacts')}>{t.contacts}</button>
          <button type="button" onClick={() => setActiveModal('privacy')}>{t.privacy}</button>
        </div>
        <p>{t.disclaimer}</p>
      </footer>
      <SupportModal kind="faq" open={activeModal === 'faq'} t={t} onClose={() => setActiveModal(null)} />
      <SupportModal kind="contacts" open={activeModal === 'contacts'} t={t} onClose={() => setActiveModal(null)} />
      <PrivacyModal open={activeModal === 'privacy'} t={t} onClose={() => setActiveModal(null)} />
    </div>
  );
}

function FormaMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="forma-mark-gradient" x1="8" y1="5" x2="39" y2="43" gradientUnits="userSpaceOnUse">
          <stop stopColor="#23B76A" />
          <stop offset="1" stopColor="#087A43" />
        </linearGradient>
      </defs>
      <path className="forma-sheet" d="M8 8.8A3.8 3.8 0 0 1 11.8 5h23.5L41 10.7v5.8H19v6.2h17v9.6H19V43h-7.2A3.8 3.8 0 0 1 8 39.2V8.8Z" />
      <path className="forma-fold" d="M35.3 5 41 10.7h-5.7V5Z" />
      <path className="forma-measure" d="M12.5 11.2h12.8M12.5 15.8h7.8M12.5 36.2v2.2M16.2 36.2v2.2" />
    </svg>
  );
}
