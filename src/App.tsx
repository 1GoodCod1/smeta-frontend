import { ArrowLeft, ArrowRight, BadgeDollarSign, CircleHelp, ClipboardList, Grid2X2, Mail, ReceiptText, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { calculateEstimate, checkoutPdf, confirmPdfCheckout, downloadEstimatePdf, getCategories, getCategory, getLaunchPromotion, getPdfExportOffer } from './api';
import { CategoryRail } from './components/CategoryRail';
import { SceneBackground } from './components/SceneBackground';
import { EstimateForm } from './components/EstimateForm';
import { EstimateResult } from './components/EstimateResult';
import { PrivacyModal } from './components/PrivacyModal';
import { SupportModal } from './components/SupportModal';
import { getMessages } from './i18n';
import type { CalculationSettings, Category, CategoryDetail, CompanyBranding, CustomEstimateItem, EstimateResult as Result, LaunchPromotion, Locale, PdfCheckout, PdfExportOffer, Room } from './types';

const DRAFT_KEY = 'forma-public-draft-v1';
const LEGACY_DRAFT_KEY = 'smeta-public-draft-v7';
const DEFAULT_SETTINGS: CalculationSettings = { marginPct: 12, riskReservePct: 5, vatRate: 0, accessDifficulty: 'easy', urgency: 'normal', siteFloor: 0 };
const DEFAULT_ROOMS: Room[] = [{ id: 'room-1', name: 'Помещение 1', width: 4, height: 5 }];

const DEFAULT_BRANDING: CompanyBranding = { companyName: '' };
const DEFAULT_PDF_OFFER: PdfExportOffer = { mode: 'placeholder', status: 'coming_soon', canExport: false, pdfPriceMinor: 0, brandingPriceMinor: 0, currency: 'MDL', fractionDigits: 2 };

type Draft = { categorySlug: string; diagnostic: Record<string, unknown>; rooms: Room[]; settings: CalculationSettings; branding: CompanyBranding; unitPrices: Record<string, number>; customItems: CustomEstimateItem[] };
type WizardStep = 0 | 1 | 2 | 3 | 4;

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
  const [customItems, setCustomItems] = useState<CustomEstimateItem[]>(Array.isArray(initial.customItems) ? initial.customItems : []);
  const [paymentToken, setPaymentToken] = useState<string | null>(null);
  const [checkout, setCheckout] = useState<PdfCheckout | null>(null);
  const [pdfOffer, setPdfOffer] = useState<PdfExportOffer>(DEFAULT_PDF_OFFER);
  const [launchPromotion, setLaunchPromotion] = useState<LaunchPromotion | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<'faq' | 'contacts' | 'privacy' | null>(null);
  const [wizardStep, setWizardStep] = useState<WizardStep>(0);
  const [previewCategory, setPreviewCategory] = useState<string | null>(null);
  const calculateAbort = useRef<AbortController | null>(null);
  const t = getMessages(locale);
  const wizard = locale === 'ru' ? {
    steps: ['Категория', 'Состав сметы', 'Цены', 'Условия', 'Итог и оплата'],
    back: 'Назад', next: 'Продолжить', result: 'Перейти к итогу',
  } : {
    steps: ['Categorie', 'Conținut', 'Prețuri', 'Condiții', 'Total și plată'],
    back: 'Înapoi', next: 'Continuă', result: 'Vezi totalul',
  };
  const pricesComplete = Boolean(result?.pricing.complete);
  // Ready-made work modules are optional: the estimator may continue to pricing
  // and build the estimate entirely from custom positions there.
  const maxAllowedStep: WizardStep = !detail ? 0 : !pricesComplete ? 2 : 4;

  useEffect(() => {
    document.documentElement.lang = locale;
    const controller = new AbortController();
    void getCategories(locale, controller.signal)
      .then(setCategories)
      .catch(() => { if (!controller.signal.aborted) setCategories([]); });
    return () => controller.abort();
  }, [locale]);

  useEffect(() => {
    if (wizardStep === 0) return;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [wizardStep]);

  useEffect(() => {
    // Force already-open tabs to refresh the brand icon.
    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (favicon) favicon.href = '/favicon.svg?v=9';
  }, []);

  useEffect(() => {
    let frame = 0;
    const root = document.documentElement;
    const updateScrollState = () => {
      root.classList.toggle('forma-scrolled', window.scrollY > 20);
      root.style.setProperty('--forma-scroll', `${Math.min(window.scrollY * 0.08, 42)}px`);
    };
    const updatePointer = (event: PointerEvent) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        root.style.setProperty('--forma-pointer-x', `${(event.clientX / window.innerWidth - 0.5) * 18}px`);
        root.style.setProperty('--forma-pointer-y', `${(event.clientY / window.innerHeight - 0.5) * 14}px`);
      });
    };
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('pointermove', updatePointer, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('pointermove', updatePointer);
      root.classList.remove('forma-scrolled');
    };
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
    calculateAbort.current?.abort();
    setDetail(null);
    setResult(null);
    setLoading(true);
    setError(null);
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
      customItems,
      usesRoomPlan: detail.config.professionalProfile?.usesRoomPlan === true,
    }, controller.signal)
      .then(setResult)
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : String(reason));
      })
      .finally(() => {
        if (calculateAbort.current === controller) setLoading(false);
      });
  }, [categorySlug, customItems, detail, diagnostic, locale, rooms, settings, unitPrices]);

  useEffect(() => {
    setLoading(true);
    const timer = window.setTimeout(runCalculation, 320);
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ categorySlug, diagnostic, rooms, settings, branding, unitPrices, customItems } satisfies Draft));
    } catch {
      // The calculator remains usable if browser storage is unavailable or full.
    }
    return () => window.clearTimeout(timer);
  }, [runCalculation, categorySlug, customItems, diagnostic, rooms, settings, branding, unitPrices]);

  const selectCategory = (slug: string) => {
    if (slug !== categorySlug) {
      setDetail(null);
      setCategorySlug(slug);
      setDiagnostic({});
      setUnitPrices({});
      setCustomItems([]);
      setPaymentToken(null);
      setCheckout(null);
      setResult(null);
    }
    setWizardStep(1);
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
      customItems,
      usesRoomPlan: detail.config.professionalProfile?.usesRoomPlan === true,
    }, branding, paymentToken);
  }, [branding, categorySlug, customItems, detail, diagnostic, locale, paymentToken, rooms, settings, unitPrices]);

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
    if (!result || result.stages.length === 0 || !result.pricing.complete || result.totals.grandTotalWithVat <= 0) {
      throw new Error(locale === 'ru'
        ? 'Сначала заполните объёмы и все используемые цены сметчика.'
        : 'Completați mai întâi cantitățile și toate prețurile utilizate.');
    }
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
  }, [branding, categorySlug, checkout, locale, refreshLaunchPromotion, result]);

  const clearDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    localStorage.removeItem(LEGACY_DRAFT_KEY);
    setRooms(DEFAULT_ROOMS.map((room) => ({ ...room, name: locale === 'ru' ? 'Помещение 1' : 'Încăpere 1' })));
    setSettings({ ...DEFAULT_SETTINGS, marginPct: detail?.config.defaultMarginPct ?? 12 });
    setBranding(DEFAULT_BRANDING);
    setUnitPrices({});
    setCustomItems([]);
    setPaymentToken(null);
    setCheckout(null);
    setDiagnostic(detail?.defaults ?? {});
  };

  return (
    <div className={`app-shell app-step-${wizardStep}`}>
      <SceneBackground step={wizardStep} slug={wizardStep === 0 ? (previewCategory ?? categorySlug) : categorySlug} />
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#top" aria-label="Forma">
            <span className="brand-mark"><FormaMark /></span>
            <span className="brand-copy">
              <b>FORMA</b>
              <small>{locale === 'ru' ? 'Смета без лишнего' : 'Devize fără complicații'}</small>
            </span>
          </a>
          <div className="product-label" aria-hidden="true">
            <i />
            <span>{locale === 'ru' ? 'Калькулятор смет' : 'Calculator de devize'}</span>
          </div>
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

      <div className="workspace wizard-workspace" id="top">
        <nav className={`wizard-progress wizard-step-${wizardStep}`} aria-label={locale === 'ru' ? 'Этапы создания сметы' : 'Etapele devizului'}>
          {wizard.steps.map((label, index) => {
            const Icon = [Grid2X2, ClipboardList, BadgeDollarSign, SlidersHorizontal, ReceiptText][index];
            return (
              <button
                key={label}
                type="button"
                className={`${wizardStep === index ? 'active' : ''} ${wizardStep > index ? 'complete' : ''}`}
                onClick={() => setWizardStep(index as WizardStep)}
                disabled={index > maxAllowedStep}
                aria-current={wizardStep === index ? 'step' : undefined}
              >
                <span><Icon size={17} /></span>
                <small>0{index + 1}</small>
                <b>{label}</b>
              </button>
            );
          })}
        </nav>

        {wizardStep === 0 ? (
          <section className="category-step">
            <CategoryRail variant="screen" locale={locale} title={t.categories} categories={categories} selected={categorySlug} onSelect={selectCategory} onPreview={setPreviewCategory} />
          </section>
        ) : (
          <section className={`wizard-stage-shell ${wizardStep === 2 ? 'wizard-prices' : ''} ${wizardStep === 4 ? 'wizard-result' : ''}`}>
            {wizardStep < 4 ? (
              detail ? (
                <EstimateForm view={wizardStep === 1 ? 'estimate' : wizardStep === 2 ? 'prices' : 'options'} categorySlug={categorySlug} locale={locale} categoryName={detail.name} config={detail.config} diagnostic={diagnostic} rooms={rooms} settings={settings} unitPrices={unitPrices} customItems={customItems} requiredPriceKeys={result?.pricing.requiredRuleKeys} t={t} onDiagnostic={setDiagnostic} onRooms={setRooms} onSettings={setSettings} onUnitPrices={setUnitPrices} onCustomItems={(items) => { setCustomItems(items); setPaymentToken(null); setCheckout(null); }} onClear={clearDraft} />
              ) : <main className="estimate-form loading-form">{t.load}</main>
            ) : (
              <>
                <EstimateResult result={result} loading={loading} error={error} locale={locale} t={t} onRetry={runCalculation} onPay={payForPdf} onDownload={downloadPdf} onApplyPromo={applyPromo} onResetCheckout={() => { setCheckout(null); setPaymentToken(null); }} pdfOffer={pdfOffer} launchPromotion={launchPromotion} checkout={checkout} paid={Boolean(paymentToken)} branding={branding} customItemCount={customItems.length} onEditCustomItems={() => setWizardStep(2)} onBranding={(next) => { setBranding(next); setPaymentToken(null); setCheckout(null); }} />
              </>
            )}

            <div className="wizard-actions">
              <button type="button" className="wizard-back" onClick={() => setWizardStep((wizardStep - 1) as WizardStep)}><ArrowLeft size={17} />{wizard.back}</button>
              {wizardStep < 4 && <button
                type="button"
                className="wizard-next"
                disabled={loading || (wizardStep >= 2 && !pricesComplete)}
                title={wizardStep >= 2 && !pricesComplete
                    ? (locale === 'ru' ? 'Заполните все цены используемых позиций.' : 'Completați toate prețurile pozițiilor utilizate.')
                    : undefined}
                onClick={() => setWizardStep((wizardStep + 1) as WizardStep)}
              >{wizardStep === 3 ? wizard.result : wizard.next}<ArrowRight size={17} /></button>}
            </div>
          </section>
        )}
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
          <stop stopColor="#F66B64" />
          <stop offset="1" stopColor="#F4564F" />
        </linearGradient>
      </defs>
      <path className="forma-sheet" d="M8 8.8A3.8 3.8 0 0 1 11.8 5h23.5L41 10.7v5.8H19v6.2h17v9.6H19V43h-7.2A3.8 3.8 0 0 1 8 39.2V8.8Z" />
      <path className="forma-fold" d="M35.3 5 41 10.7h-5.7V5Z" />
      <path className="forma-measure" d="M12.5 11.2h12.8M12.5 15.8h7.8M12.5 36.2v2.2M16.2 36.2v2.2" />
    </svg>
  );
}
