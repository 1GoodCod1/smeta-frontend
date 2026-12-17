import { ArrowLeft, ArrowRight, BadgeDollarSign, ChevronDown, ClipboardList, Copy, FileText, FolderOpen, Grid2X2, Plus, ReceiptText, RotateCcw, SlidersHorizontal, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { calculateEstimate, checkoutPdf, confirmPdfCheckout, downloadEstimatePdf, getCategories, getCategory, getLaunchPromotion, getPdfExportOffer } from './api';
import { CategoryRail } from './components/CategoryRail';
import { SceneBackground } from './components/SceneBackground';
import { EstimateForm } from './components/EstimateForm';
import { EstimateResult } from './components/EstimateResult';
import { HelpPage } from './components/HelpPage';
import { HomePage, StartEstimateButton } from './components/HomePage';
import { PrivacyModal } from './components/PrivacyModal';
import { SupportModal } from './components/SupportModal';
import { EstimateSummary } from './components/EstimateSummary';
import { compositionSectionLabels } from './wizard-sections';
import { compositionToolkitFor } from './composition-toolkits';
import { parseCompositionSection, type CompositionSection } from './composition';
import { getMessages } from './i18n';
import type { CalculationSettings, Category, CategoryDetail, CompanyBranding, CustomEstimateItem, EstimateResult as Result, LaunchPromotion, Locale, PdfCheckout, PdfExportOffer, Room, SummarySection } from './types';

const DRAFT_KEY = 'forma-public-draft-v1';
const LEGACY_DRAFT_KEY = 'smeta-public-draft-v7';
const PROJECTS_KEY = 'forma-public-projects-v1';
const ACTIVE_PROJECT_KEY = 'forma-public-active-project-v1';
const DEFAULT_SETTINGS: CalculationSettings = { marginPct: 12, riskReservePct: 5, vatRate: 0, accessDifficulty: 'easy', urgency: 'normal', siteFloor: 0 };
const DEFAULT_ROOMS: Room[] = [{ id: 'room-1', name: 'Помещение 1', width: 4, height: 5 }];

const DEFAULT_BRANDING: CompanyBranding = { companyName: '' };
const DEFAULT_PDF_OFFER: PdfExportOffer = { mode: 'placeholder', status: 'coming_soon', canExport: false, pdfPriceMinor: 0, brandingPriceMinor: 0, currency: 'MDL', fractionDigits: 2 };

type Draft = {
  projectTitle: string;
  categorySlug: string;
  diagnostic: Record<string, unknown>;
  rooms: Room[];
  settings: CalculationSettings;
  branding: CompanyBranding;
  unitPrices: Record<string, number>;
  customItems: CustomEstimateItem[];
  compositionSection?: CompositionSection;
  facadeSection?: CompositionSection;
  finishingSection?: CompositionSection;
};
type StoredProject = Draft & { id: string; createdAt: string; updatedAt: string; deletedAt?: string };
type WizardStep = 0 | 1 | 2 | 3 | 4;
type AppPage = 'home' | 'estimate' | 'help';
type InfoModal = 'contacts' | 'privacy';

function pageFromPath(pathname: string): AppPage {
  if (pathname.startsWith('/estimate')) return 'estimate';
  if (pathname.startsWith('/help')) return 'help';
  return 'home';
}

function loadDraft(): Partial<Draft> {
  try { return JSON.parse(localStorage.getItem(DRAFT_KEY) ?? localStorage.getItem(LEGACY_DRAFT_KEY) ?? '{}') as Partial<Draft>; }
  catch { return {}; }
}

function projectId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `project-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadProjects(fallback: Partial<Draft>): { projects: StoredProject[]; activeId: string; active: Partial<Draft> } {
  try {
    const parsed = JSON.parse(localStorage.getItem(PROJECTS_KEY) ?? '[]') as StoredProject[];
    const projects = Array.isArray(parsed) ? parsed.filter((item) => item && typeof item.id === 'string') : [];
    const requested = localStorage.getItem(ACTIVE_PROJECT_KEY);
    const active = projects.find((item) => item.id === requested && !item.deletedAt) ?? projects.find((item) => !item.deletedAt);
    if (active) return { projects, activeId: active.id, active };
  } catch {
    // The legacy draft below remains available when storage contains invalid data.
  }
  return { projects: [], activeId: projectId(), active: fallback };
}

function initialSections(draft: Partial<Draft>): Record<string, CompositionSection> {
  const sections: Record<string, CompositionSection> = {
    fatade: parseCompositionSection(draft.facadeSection),
    'lucrari-finisaj': parseCompositionSection(draft.finishingSection),
  };
  const toolkit = compositionToolkitFor(draft.categorySlug);
  if (toolkit && draft.categorySlug) {
    sections[draft.categorySlug] = parseCompositionSection(toolkit.readSection(draft));
  }
  return sections;
}

export function App() {
  const legacyDraft = useMemo(loadDraft, []);
  const initialWorkspace = useMemo(() => loadProjects(legacyDraft), [legacyDraft]);
  const initial = initialWorkspace.active;
  const routeCategory = useMemo(() => new URLSearchParams(window.location.search).get('category'), []);
  const [page, setPage] = useState<AppPage>(() => pageFromPath(window.location.pathname));
  const [compactHome, setCompactHome] = useState(() => window.matchMedia('(max-width: 700px)').matches);
  const [activeModal, setActiveModal] = useState<InfoModal | null>(null);
  const [locale, setLocale] = useState<Locale>('ru');
  const [categories, setCategories] = useState<Category[]>([]);
  const [projectTitle, setProjectTitle] = useState(initial.projectTitle ?? '');
  const [categorySlug, setCategorySlug] = useState(routeCategory ?? initial.categorySlug ?? 'constructii');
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
  const [wizardStep, setWizardStep] = useState<WizardStep>(() => routeCategory ? 1 : 0);
  const [sectionsBySlug, setSectionsBySlug] = useState<Record<string, CompositionSection>>(() => initialSections(initial));
  const [previewCategory, setPreviewCategory] = useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] = useState(initialWorkspace.activeId);
  const [projects, setProjects] = useState<StoredProject[]>(initialWorkspace.projects);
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
  const compositionToolkit = compositionToolkitFor(categorySlug);
  const isCompositionWizard = compositionToolkit != null;
  const compositionSectionCount = compositionToolkit?.sectionCount ?? 0;
  const compositionSection = sectionsBySlug[categorySlug] ?? 1;
  const ru = locale === 'ru';
  const setCompositionSection = useCallback((next: CompositionSection | ((current: CompositionSection) => CompositionSection)) => {
    setSectionsBySlug((current) => {
      const prev = current[categorySlug] ?? 1;
      const value = typeof next === 'function' ? next(prev) : next;
      return { ...current, [categorySlug]: value };
    });
  }, [categorySlug]);
  const compositionReady = useMemo(() => {
    if (!compositionToolkit) return true;
    return compositionToolkit.isReady(diagnostic, locale);
  }, [compositionToolkit, diagnostic, locale]);
  // Ready-made work modules are optional: the estimator may continue to pricing
  // and build the estimate entirely from custom positions there.
  const maxAllowedStep: WizardStep = useMemo(() => {
    let step: WizardStep = !detail ? 0 : !pricesComplete ? 2 : 4;
    if (isCompositionWizard && !compositionReady) step = Math.min(step, 1) as WizardStep;
    return step;
  }, [compositionReady, detail, isCompositionWizard, pricesComplete]);
  const compositionAdvanceBlock = useMemo(() => {
    if (wizardStep !== 1 || !compositionToolkit) return undefined;
    return compositionToolkit.advanceBlock(diagnostic, compositionSection, locale);
  }, [compositionSection, compositionToolkit, diagnostic, locale, wizardStep]);
  const trySetCompositionSection = useCallback((next: CompositionSection) => {
    if (!compositionToolkit) {
      setCompositionSection(next);
      return;
    }
    if (next === compositionSection) return;
    if (compositionToolkit.reachBlock(diagnostic, compositionSection, next, locale)) return;
    setCompositionSection(next);
  }, [compositionSection, compositionToolkit, diagnostic, locale, setCompositionSection]);

  const wizardBack = useCallback(() => {
    if (wizardStep === 0) {
      if (window.location.pathname !== '/') window.history.pushState({}, '', '/');
      setPage('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (wizardStep === 1 && compositionToolkit && compositionSection > 1) {
      setCompositionSection((current) => (current - 1) as CompositionSection);
      return;
    }
    setWizardStep((current) => (current - 1) as WizardStep);
  }, [compositionSection, compositionToolkit, setCompositionSection, wizardStep]);

  const wizardNext = useCallback(() => {
    if (wizardStep === 1 && compositionToolkit) {
      if (compositionToolkit.advanceBlock(diagnostic, compositionSection, locale)) return;
      if (compositionSection < compositionToolkit.sectionCount) {
        setCompositionSection((current) => (current + 1) as CompositionSection);
        return;
      }
    }
    setWizardStep((current) => (current + 1) as WizardStep);
  }, [compositionSection, compositionToolkit, diagnostic, locale, setCompositionSection, wizardStep]);

  const wizardNextDisabled = wizardStep === 0
    ? !categorySlug
    : loading
      || (wizardStep >= 2 && !pricesComplete)
      || (wizardStep === 1 && isCompositionWizard && Boolean(compositionAdvanceBlock))
      || (wizardStep === 1 && isCompositionWizard && compositionSection === compositionSectionCount && !compositionReady);

  const wizardFooterHint = wizardStep === 1 && isCompositionWizard
    ? (locale === 'ru'
      ? `Раздел ${compositionSection} из ${compositionSectionCount} · ${wizard.steps[1]}`
      : `Secțiunea ${compositionSection} din ${compositionSectionCount} · ${wizard.steps[1]}`)
    : (locale === 'ru' ? `Шаг ${wizardStep + 1} из 5` : `Pasul ${wizardStep + 1} din 5`);

  const wizardNextTitle = wizardStep >= 2 && !pricesComplete
    ? (ru ? 'Заполните все цены используемых позиций.' : 'Completați toate prețurile pozițiilor utilizate.')
    : wizardStep === 1 && isCompositionWizard && compositionAdvanceBlock
      ? compositionAdvanceBlock
      : wizardStep === 1 && isCompositionWizard && compositionSection === compositionSectionCount && !compositionReady
        ? (ru ? 'Добавьте работы с объёмом больше нуля.' : 'Adăugați lucrări cu cantitate mai mare decât zero.')
        : undefined;
  const wizardStepBlockedTitle = (index: number): string | undefined => {
    if (index <= wizardStep || index <= maxAllowedStep) return undefined;
    if (isCompositionWizard && index >= 2 && !compositionReady) {
      return ru ? 'Завершите состав сметы перед переходом к ценам.' : 'Finalizați compoziția devizului înainte de prețuri.';
    }
    if (index >= 2 && !pricesComplete) {
      return ru ? 'Заполните все цены используемых позиций.' : 'Completați toate prețurile pozițiilor utilizate.';
    }
    return undefined;
  };

  const summarySteps: SummarySection[] = wizard.steps.map((label, index) => {
    const done = [Boolean(categorySlug && detail), compositionReady, pricesComplete, pricesComplete, Boolean(paymentToken)][index];
    return { label, status: index === wizardStep ? 'current' : done ? 'done' : 'todo' };
  });
  const summarySections: SummarySection[] = compositionToolkit
    ? compositionSectionLabels(categorySlug, locale).map((label, index) => {
      const section = (index + 1) as CompositionSection;
      const done = compositionReady || (section < compositionSection && !compositionToolkit.advanceBlock(diagnostic, section, locale));
      return { label, status: wizardStep === 1 && compositionSection === section ? 'current' : done ? 'done' : 'todo' };
    })
    : [];

  const wizardNextLabel = wizardStep === 3
    ? wizard.result
    : wizardStep === 1 && isCompositionWizard && compositionSection === compositionSectionCount
      ? (locale === 'ru' ? 'К ценам' : 'La prețuri')
      : (locale === 'ru' ? 'Далее' : 'Continuă');

  useEffect(() => {
    const onPopState = () => {
      setPage(pageFromPath(window.location.pathname));
      const slug = new URLSearchParams(window.location.search).get('category');
      if (slug) {
        setCategorySlug(slug);
        setWizardStep(1);
      } else if (window.location.pathname.startsWith('/estimate')) {
        setWizardStep(0);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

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
  }, [wizardStep, compositionSection]);

  useEffect(() => {
    // Force already-open tabs to refresh the brand icon.
    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (favicon) favicon.href = '/favicon.svg?v=18';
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
            'customDurationDays',
            'plumbingProject',
            'electricalProject',
            'finishingProject',
            'facadeProject',
            'climateProject',
            'itProject',
            'webProject',
            'constructionProject',
            'roofProject',
            'windowsDoorsProject',
            'solarProject',
            'pavingProject',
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
    const draft = {
      projectTitle,
      categorySlug,
      diagnostic,
      rooms,
      settings,
      branding,
      unitPrices,
      customItems,
      ...(compositionToolkit ? compositionToolkit.writeSection(compositionSection) : {}),
    } satisfies Draft;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      localStorage.setItem(ACTIVE_PROJECT_KEY, activeProjectId);
      setProjects((current) => {
        const now = new Date().toISOString();
        const existing = current.find((item) => item.id === activeProjectId);
        const next: StoredProject = { ...draft, id: activeProjectId, createdAt: existing?.createdAt ?? now, updatedAt: now };
        const updated = existing
          ? current.map((item) => item.id === activeProjectId ? next : item)
          : [next, ...current];
        localStorage.setItem(PROJECTS_KEY, JSON.stringify(updated));
        return updated;
      });
    } catch {
      // The calculator remains usable if browser storage is unavailable or full.
    }
    return () => window.clearTimeout(timer);
  }, [runCalculation, projectTitle, categorySlug, customItems, diagnostic, rooms, settings, branding, unitPrices, activeProjectId, compositionSection, compositionToolkit]);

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
    if (!window.location.pathname.startsWith('/estimate') || new URLSearchParams(window.location.search).get('category') !== slug) {
      window.history.pushState({}, '', `/estimate?category=${encodeURIComponent(slug)}`);
    }
    setPage('estimate');
    setWizardStep(1);
    setSectionsBySlug((current) => ({ ...current, [slug]: 1 }));
  };

  useEffect(() => {
    const closeLocaleMenu = (event: PointerEvent) => {
      const menu = document.querySelector<HTMLDetailsElement>('.locale-menu[open]');
      if (menu && !menu.contains(event.target as Node)) menu.removeAttribute('open');
    };
    document.addEventListener('pointerdown', closeLocaleMenu);
    return () => document.removeEventListener('pointerdown', closeLocaleMenu);
  }, []);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 700px)');
    const sync = () => setCompactHome(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const openEstimate = () => {
    if (!window.location.pathname.startsWith('/estimate')) window.history.pushState({}, '', '/estimate');
    setPage('estimate');
    setWizardStep(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openHome = () => {
    if (window.location.pathname !== '/') window.history.pushState({}, '', '/');
    setPage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openHelp = () => {
    if (!window.location.pathname.startsWith('/help')) window.history.pushState({}, '', '/help');
    setPage('help');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openHomeSection = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (page === 'home') return;
    event.preventDefault();
    openHome();
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 60);
  };

  const loadProject = (project: StoredProject) => {
    setActiveProjectId(project.id);
    setProjectTitle(project.projectTitle);
    setCategorySlug(project.categorySlug);
    setDiagnostic(project.diagnostic);
    setRooms(project.rooms?.length ? project.rooms : DEFAULT_ROOMS);
    setSettings(project.settings ?? DEFAULT_SETTINGS);
    setBranding(project.branding ?? DEFAULT_BRANDING);
    setUnitPrices(project.unitPrices ?? {});
    setCustomItems(project.customItems ?? []);
    setPaymentToken(null);
    setCheckout(null);
    setResult(null);
    setSectionsBySlug((current) => ({
      ...current,
      [project.categorySlug]: parseCompositionSection(compositionToolkitFor(project.categorySlug)?.readSection(project)),
    }));
    setWizardStep(1);
    setPage('estimate');
  };

  const createProject = () => {
    setActiveProjectId(projectId());
    setProjectTitle('');
    setDiagnostic({});
    setRooms(DEFAULT_ROOMS.map((room) => ({ ...room, name: locale === 'ru' ? 'Помещение 1' : 'Încăpere 1' })));
    setSettings(DEFAULT_SETTINGS);
    setBranding(DEFAULT_BRANDING);
    setUnitPrices({});
    setCustomItems([]);
    setPaymentToken(null);
    setCheckout(null);
    setResult(null);
    setWizardStep(0);
    setSectionsBySlug({});
  };

  const duplicateProject = (source: StoredProject) => {
    const now = new Date().toISOString();
    const copy: StoredProject = {
      ...source,
      id: projectId(),
      projectTitle: `${source.projectTitle || (locale === 'ru' ? 'Без названия' : 'Fără titlu')} · ${locale === 'ru' ? 'копия' : 'copie'}`,
      diagnostic: structuredClone(source.diagnostic),
      rooms: structuredClone(source.rooms),
      settings: { ...source.settings },
      branding: { ...source.branding },
      unitPrices: { ...source.unitPrices },
      customItems: structuredClone(source.customItems),
      createdAt: now,
      updatedAt: now,
      deletedAt: undefined,
    };
    const next = [copy, ...projects];
    try { localStorage.setItem(PROJECTS_KEY, JSON.stringify(next)); } catch { /* keep the in-memory copy */ }
    setProjects(next);
    loadProject(copy);
  };

  const softDeleteProject = (id: string) => {
    const now = new Date().toISOString();
    const next = projects.map((item) => item.id === id ? { ...item, deletedAt: now, updatedAt: now } : item);
    try { localStorage.setItem(PROJECTS_KEY, JSON.stringify(next)); } catch { /* keep the in-memory trash */ }
    setProjects(next);
    if (id === activeProjectId) {
      const replacement = next.find((item) => !item.deletedAt);
      if (replacement) loadProject(replacement);
      else createProject();
    }
  };

  const restoreProject = (id: string) => {
    const next = projects.map((item) => item.id === id ? { ...item, deletedAt: undefined, updatedAt: new Date().toISOString() } : item);
    try { localStorage.setItem(PROJECTS_KEY, JSON.stringify(next)); } catch { /* keep the in-memory restore */ }
    setProjects(next);
  };

  const emptyProjectTrash = () => {
    const deletedCount = projects.filter((item) => item.deletedAt).length;
    if (deletedCount === 0) return;
    const confirmed = window.confirm(locale === 'ru'
      ? `Удалить навсегда проектов: ${deletedCount}? Это действие нельзя отменить.`
      : `Ștergeți definitiv ${deletedCount} proiecte? Acțiunea nu poate fi anulată.`);
    if (!confirmed) return;
    const next = projects.filter((item) => !item.deletedAt);
    try { localStorage.setItem(PROJECTS_KEY, JSON.stringify(next)); } catch { /* keep the in-memory cleanup */ }
    setProjects(next);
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
    }, branding, paymentToken, projectTitle);
  }, [branding, categorySlug, customItems, detail, diagnostic, locale, paymentToken, projectTitle, rooms, settings, unitPrices]);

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
    if (!window.confirm(locale === 'ru' ? 'Очистить текущую смету? Проект останется в списке, но его данные будут сброшены.' : 'Goliți devizul curent? Proiectul rămâne în listă, dar datele lui vor fi resetate.')) return;
    localStorage.removeItem(DRAFT_KEY);
    localStorage.removeItem(LEGACY_DRAFT_KEY);
    setRooms(DEFAULT_ROOMS.map((room) => ({ ...room, name: locale === 'ru' ? 'Помещение 1' : 'Încăpere 1' })));
    setSettings({ ...DEFAULT_SETTINGS, marginPct: detail?.config.defaultMarginPct ?? 12 });
    setProjectTitle('');
    setBranding(DEFAULT_BRANDING);
    setUnitPrices({});
    setCustomItems([]);
    setPaymentToken(null);
    setCheckout(null);
    setDiagnostic(detail?.defaults ?? {});
    setSectionsBySlug({});
  };

  const localeMenu = (
    <details className="locale-menu">
      <summary aria-label={locale === 'ru' ? 'Язык: русский' : 'Limba: română'}>{locale.toUpperCase()}<ChevronDown size={14} aria-hidden="true" /></summary>
      <div className="locale-menu-list" role="menu">
        {([['ru', 'Русский'], ['ro', 'Română']] as const).map(([code, label]) => (
          <button key={code} type="button" role="menuitemradio" aria-checked={locale === code} className={locale === code ? 'active' : ''} onClick={(event) => { setLocale(code); event.currentTarget.closest('details')?.removeAttribute('open'); }}>
            <span>{label}</span><small className="doc-mono">{code.toUpperCase()}</small>
          </button>
        ))}
      </div>
    </details>
  );

  return (
    <div className={`app-shell app-page-${page} app-step-${wizardStep}`}>
      {page === 'estimate' && <SceneBackground step={wizardStep} slug={wizardStep === 0 ? (previewCategory ?? categorySlug) : categorySlug} />}
      {page !== 'estimate' && <header className="topbar doc-topbar">
        <div className="topbar-inner">
          <a className="brand" href="/" aria-label="Forma" onClick={(event) => { event.preventDefault(); openHome(); }}>
            <svg className="brand-word" viewBox="0 0 132 38" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth="5.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 34V13.5C12 6.8 15.4 3.2 21.2 4.6M6 15.5h15" />
                <path d="M28.5 24.5c0-6.2 3.7-10.2 9.2-10.2s9.2 4 9.2 10.2-3.7 10.1-9.2 10.1-9.2-3.9-9.2-10.1Z" />
                <path d="M55.5 34V14.8m0 7.1c2.1-5.2 5.3-7.6 10.3-7.6" />
                <path d="M73.2 34V14.8m0 6.2c1.7-4.4 4.4-6.7 8.1-6.7 4.2 0 6.5 2.9 6.5 7.6V34m0-13c1.7-4.4 4.4-6.7 8.1-6.7 4.2 0 6.5 2.9 6.5 7.6V34" />
                <path d="M126 15v19m0-9.6c0-6.1-3.7-10.1-9-10.1-5.5 0-9.1 4-9.1 10.1s3.6 10.2 9.1 10.2c5.3 0 9-4 9-10.2Z" />
              </g>
            </svg>
          </a>
          <nav className="home-nav" aria-label={locale === 'ru' ? 'Основная навигация' : 'Navigare principală'}>
            <a href="/#process" onClick={(event) => openHomeSection(event, 'process')}>{locale === 'ru' ? 'Как это работает' : 'Cum funcționează'}</a>
            <a href="/#categories" onClick={(event) => openHomeSection(event, 'categories')}>{locale === 'ru' ? 'Направления' : 'Direcții'}</a>
            <a href="/help" className={page === 'help' ? 'active' : undefined} aria-current={page === 'help' ? 'page' : undefined} onClick={(event) => { event.preventDefault(); openHelp(); }}>
              {locale === 'ru' ? 'Помощь' : 'Ajutor'}
            </a>
          </nav>
          <div className="header-actions">
            {!compactHome && <StartEstimateButton locale={locale} onStart={openEstimate} />}
            {localeMenu}
          </div>
        </div>
      </header>}
      {page === 'home' && compactHome && <StartEstimateButton locale={locale} onStart={openEstimate} />}

      {page === 'home' ? (
        <HomePage categories={categories} locale={locale} pdfOffer={pdfOffer} launchPromotion={launchPromotion} onStart={openEstimate} />
      ) : page === 'help' ? (
        <HelpPage locale={locale} t={t} onStart={openEstimate} onPrivacy={() => setActiveModal('privacy')} />
      ) : <div className="workspace wizard-workspace estimate-flow" id="top">
        <section className="wizard-main-panel">
          <header className="estimate-doc-head">
            <button type="button" className="facade-doc-back" onClick={wizardBack} aria-label={wizard.back}><ArrowLeft size={18} /></button>
            <div>
              <strong>{projectTitle.trim() || (locale === 'ru' ? 'Смета без названия' : 'Deviz fără titlu')}</strong>
              <small><i />{(() => {
                const savedAt = projects.find((item) => item.id === activeProjectId)?.updatedAt;
                const savedClock = savedAt ? new Date(savedAt) : null;
                return savedClock && !Number.isNaN(savedClock.getTime())
                  ? `${locale === 'ru' ? 'Сохранено' : 'Salvat'} ${savedClock.toLocaleTimeString(locale === 'ru' ? 'ru-RU' : 'ro-RO', { hour: '2-digit', minute: '2-digit' })}`
                  : (locale === 'ru' ? 'Черновик' : 'Ciornă');
              })()}</small>
            </div>
            <div className="estimate-doc-tools">{localeMenu}</div>
          </header>
          <nav className="facade-pills estimate-stage-pills" aria-label={locale === 'ru' ? 'Этапы создания сметы' : 'Etapele devizului'}>
            {wizard.steps.map((label, index) => {
              const Icon = [Grid2X2, ClipboardList, BadgeDollarSign, SlidersHorizontal, ReceiptText][index];
              return (
                <button
                  key={label}
                  type="button"
                  className={wizardStep === index ? 'active' : ''}
                  onClick={() => setWizardStep(index as WizardStep)}
                  disabled={index !== wizardStep && index > maxAllowedStep}
                  title={wizardStepBlockedTitle(index)}
                  aria-current={wizardStep === index ? 'step' : undefined}
                >
                  {Icon && <Icon size={15} />}
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
          {wizardStep === 0 ? (
            <section className="category-step">
              <CategoryRail variant="screen" locale={locale} title={t.categories} categories={categories} selected={categorySlug} onSelect={selectCategory} onPreview={setPreviewCategory} headerTools={
                <div className="project-compact">
                  <label className="project-compact-title">
                    <FileText size={15} />
                    <span><input type="text" value={projectTitle} maxLength={120} autoComplete="off" placeholder={locale === 'ru' ? 'Название проекта' : 'Denumirea proiectului'} onChange={(event) => setProjectTitle(event.target.value)} /></span>
                    <i title={locale === 'ru' ? 'Сохраняется автоматически' : 'Se salvează automat'} />
                  </label>
                  <details className="project-switcher">
                    <summary><FolderOpen size={15} /><span>{locale === 'ru' ? 'Проекты' : 'Proiecte'}</span><b>{projects.filter((item) => !item.deletedAt).length}</b><ChevronDown size={14} /></summary>
                    <div className="project-switcher-menu">
                      <header><div><strong>{locale === 'ru' ? 'Мои проекты' : 'Proiectele mele'}</strong><small>{locale === 'ru' ? 'Автосохранение включено' : 'Salvarea automată este activă'}</small></div><button type="button" onClick={createProject}><Plus size={14} />{locale === 'ru' ? 'Новый' : 'Nou'}</button></header>
                      <div className="project-switcher-list">
                        {projects.filter((item) => !item.deletedAt).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map((item) => (
                          <article key={item.id} className={item.id === activeProjectId ? 'active' : ''}>
                            <button type="button" className="project-open" onClick={(event) => { loadProject(item); event.currentTarget.closest('details')?.removeAttribute('open'); }}><FileText size={14} /><span><b>{item.projectTitle || (locale === 'ru' ? 'Без названия' : 'Fără titlu')}</b><small>{item.categorySlug} · {new Date(item.updatedAt).toLocaleDateString(locale === 'ru' ? 'ru-RU' : 'ro-MD')}</small></span></button>
                            <div className="project-item-actions"><button type="button" title={locale === 'ru' ? 'Создать копию' : 'Duplică'} onClick={() => duplicateProject(item)}><Copy size={12} /></button><button type="button" title={locale === 'ru' ? 'Переместить в корзину' : 'Mută în coș'} onClick={() => softDeleteProject(item.id)}><Trash2 size={12} /></button></div>
                          </article>
                        ))}
                        {projects.filter((item) => !item.deletedAt).length === 0 && <p>{locale === 'ru' ? 'Сохранённых проектов пока нет.' : 'Nu există încă proiecte salvate.'}</p>}
                      </div>
                      {projects.some((item) => item.deletedAt) && <details className="project-trash"><summary>{locale === 'ru' ? 'Корзина' : 'Coș'} · {projects.filter((item) => item.deletedAt).length}</summary><div>{projects.filter((item) => item.deletedAt).map((item) => <button type="button" key={item.id} onClick={() => restoreProject(item.id)}><RotateCcw size={12} />{item.projectTitle || (locale === 'ru' ? 'Без названия' : 'Fără titlu')}</button>)}<button type="button" className="project-trash-clear" onClick={emptyProjectTrash}><Trash2 size={12} />{locale === 'ru' ? 'Очистить корзину' : 'Golește coșul'}</button></div></details>}
                    </div>
                  </details>
                  <button type="button" className="project-compact-new" title={locale === 'ru' ? 'Новый проект' : 'Proiect nou'} onClick={createProject}><Plus size={16} /></button>
                </div>
              } />
              <div className="facade-footer estimate-stage-footer category-stage-footer">
                <button type="button" className="back" onClick={wizardBack}><ArrowLeft size={16} />{wizard.back}</button>
                <small>{wizardFooterHint}</small>
                <button
                  type="button"
                  className="next"
                  disabled={wizardNextDisabled}
                  title={wizardNextTitle}
                  onClick={wizardNext}
                >{wizardNextLabel}<ArrowRight size={16} /></button>
              </div>
            </section>
          ) : (
            <section className={`wizard-stage-shell ${wizardStep === 2 ? 'wizard-prices' : ''} ${wizardStep === 4 ? 'wizard-result' : ''}`}>
              {wizardStep < 4 ? (
                detail ? (
                  <EstimateForm view={wizardStep === 1 ? 'estimate' : wizardStep === 2 ? 'prices' : 'options'} categorySlug={categorySlug} locale={locale} categoryName={detail.name} config={detail.config} diagnostic={diagnostic} rooms={rooms} settings={settings} unitPrices={unitPrices} customItems={customItems} requiredPriceKeys={result?.pricing.requiredRuleKeys?.length ? result.pricing.requiredRuleKeys : undefined} t={t} onDiagnostic={setDiagnostic} onRooms={setRooms} onSettings={setSettings} onUnitPrices={setUnitPrices} onCustomItems={(items) => { setCustomItems(items); setPaymentToken(null); setCheckout(null); }} onClear={clearDraft} projectTitle={projectTitle} onProjectTitle={setProjectTitle} result={result} savedAt={projects.find((item) => item.id === activeProjectId)?.updatedAt} compositionSection={isCompositionWizard ? compositionSection : undefined} onCompositionSection={trySetCompositionSection} />
                ) : <main className="estimate-form loading-form">{t.load}</main>
              ) : (
                <EstimateResult result={result} loading={loading} error={error} locale={locale} t={t} onRetry={runCalculation} onPay={payForPdf} onDownload={downloadPdf} onApplyPromo={applyPromo} onResetCheckout={() => { setCheckout(null); setPaymentToken(null); }} pdfOffer={pdfOffer} launchPromotion={launchPromotion} checkout={checkout} paid={Boolean(paymentToken)} branding={branding} customItemCount={customItems.length} onEditCustomItems={() => setWizardStep(2)} onBranding={(next) => { setBranding(next); setPaymentToken(null); setCheckout(null); }} />
              )}

            </section>
          )}
          {wizardStep > 0 && <div className="facade-footer estimate-stage-footer">
            <button type="button" className="back" onClick={wizardBack}><ArrowLeft size={16} />{wizard.back}</button>
            <small>{wizardFooterHint}</small>
            {wizardStep < 4 && <button
              type="button"
              className="next"
              disabled={wizardNextDisabled}
              title={wizardNextTitle}
              onClick={wizardNext}
            >{wizardNextLabel}<ArrowRight size={16} /></button>}
          </div>}
          <EstimateSummary
            locale={locale}
            projectTitle={projectTitle}
            categorySlug={categorySlug}
            categoryName={detail?.name ?? categories.find((item) => item.slug === categorySlug)?.name}
            steps={summarySteps}
            sections={summarySections}
            result={result}
            loading={loading}
            settings={settings}
            materialsIncluded={diagnostic.materialIncluded !== false}
            customItemCount={customItems.length}
            blocker={wizardNextDisabled && wizardStep > 0 ? wizardNextTitle : undefined}
            ready={maxAllowedStep === 4}
          />
        </section>
      </div>}

      <footer>
        <span>FORMA · Moldova · 2026</span>
        <p>{t.disclaimer}</p>
        <div className="footer-links">
          <button type="button" onClick={openHelp}>{locale === 'ru' ? 'Помощь' : 'Ajutor'}</button>
          <button type="button" onClick={() => setActiveModal('contacts')}>{t.contacts}</button>
          <button type="button" onClick={() => setActiveModal('privacy')}>{t.privacy}</button>
        </div>
      </footer>

      {activeModal === 'contacts' && <SupportModal kind="contacts" t={t} onClose={() => setActiveModal(null)} />}
      {activeModal === 'privacy' && <PrivacyModal t={t} onClose={() => setActiveModal(null)} />}
    </div>
  );
}
