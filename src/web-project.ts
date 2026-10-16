import type { Locale } from './types';

export type WebProjectType = 'landing' | 'corporate' | 'catalog' | 'ecommerce' | 'webapp' | 'saas' | 'crm' | 'portal' | 'marketplace' | 'api' | 'other';
export type WebEngagement = 'new' | 'redesign' | 'migration' | 'extension' | 'audit' | 'support';
export type WebRole = 'analysis' | 'ux_ui' | 'frontend' | 'backend' | 'qa' | 'devops' | 'project_management' | 'content' | 'security' | 'training';
export type WebPageType = 'landing' | 'content' | 'listing' | 'detail' | 'form' | 'dashboard' | 'admin' | 'checkout' | 'other';
export type WebFeatureType = 'authentication' | 'cms' | 'ecommerce' | 'user_portal' | 'localization' | 'seo_analytics' | 'migration' | 'other';
export type WebIntegrationType = 'payment' | 'delivery' | 'accounting' | 'crm' | 'email' | 'sms' | 'analytics' | 'government' | 'other';
export type WebCurrency = 'MDL' | 'EUR' | 'USD' | 'RON';
export type WebEffort = Record<WebRole, number>;
export type WebScopeItem = { id: string; name: string; description: string; quantity: number; pricingMode: 'hours' | 'fixed'; fixedPriceMdl: number; effort: WebEffort; acceptanceCriteria: string };
export type WebPage = WebScopeItem & { type: WebPageType; publicAccess: boolean; localized: boolean };
export type WebFeature = WebScopeItem & { type: WebFeatureType };
export type WebIntegration = WebScopeItem & { type: WebIntegrationType; provider: string; documentationAvailable: boolean; sandboxAvailable: boolean; webhookRequired: boolean; credentialsOwner: 'client' | 'provider' | 'unknown' };
export type WebExpense = { id: string; type: 'hosting' | 'domain' | 'license' | 'api' | 'content' | 'payment_fee' | 'other'; name: string; supplier: string; currency: WebCurrency; amount: number; exchangeRate: number; saleAmountMdl: number; period: 'one_time' | 'month' | 'year'; periodsIncluded: number; paidBy: 'client' | 'provider' };
export type WebMilestone = { id: string; name: string; paymentPct: number; durationDays: number; acceptance: string };
export type WebProject = {
  version: 1; title: string; goal: string; type: WebProjectType; engagement: WebEngagement; customerType: 'private' | 'business' | 'ngo' | 'public'; market: 'moldova' | 'international' | 'both'; primaryLanguage: 'ro' | 'ru' | 'en' | 'other'; additionalLanguages: Array<'ro' | 'ru' | 'en' | 'other'>; quoteValidDays: number; totalDurationDays: number; rates: Record<WebRole, number>; pages: WebPage[]; features: WebFeature[]; integrations: WebIntegration[]; expenses: WebExpense[]; milestones: WebMilestone[]; contentOwner: 'client' | 'provider' | 'mixed' | 'unknown'; designSource: 'new' | 'client' | 'template' | 'existing' | 'unknown'; processesPersonalData: boolean; sensitiveData: boolean; childrenData: boolean; controllerDefined: boolean; legalBasisDefined: boolean; retentionDefined: boolean; processorsRecorded: boolean; internationalTransferReviewed: boolean; privacyPolicyIncluded: boolean; cookieConsentIncluded: boolean; paymentMethodConfirmed: boolean; sellerInfoConfirmed: boolean; termsIncluded: boolean; deliveryPolicyIncluded: boolean; returnPolicyIncluded: boolean; fiscalizationDecisionConfirmed: boolean; domainStatus: 'not_needed' | 'existing' | 'new' | 'unknown'; domainRegistrant: 'client' | 'provider' | 'unknown'; hostingOwner: 'client' | 'provider' | 'unknown'; stagingIncluded: boolean; backupsIncluded: boolean; monitoringIncluded: boolean; sourceCodeTransferred: boolean; repositoryTransferred: boolean; credentialsTransferred: boolean; documentationDelivered: boolean; trainingDelivered: boolean; acceptanceConfirmed: boolean; warrantyDays: number; supportHours: number; supportRateMdl: number;
};

export const WEB_ROLES: WebRole[] = ['analysis','ux_ui','frontend','backend','qa','devops','project_management','content','security','training'];
export const WEB_LABELS = {
  ru: {
    projectTypes: { landing:'Landing page', corporate:'Корпоративный сайт', catalog:'Каталог', ecommerce:'Интернет-магазин', webapp:'Web-приложение', saas:'SaaS', crm:'CRM / ERP', portal:'Личный кабинет / портал', marketplace:'Marketplace', api:'API / интеграционный сервис', other:'Другой продукт' },
    engagements: { new:'С нуля', redesign:'Редизайн', migration:'Миграция', extension:'Доработка', audit:'Аудит', support:'Поддержка' },
    roles: { analysis:'Анализ', ux_ui:'UX/UI', frontend:'Frontend', backend:'Backend', qa:'QA', devops:'DevOps', project_management:'Управление', content:'Контент', security:'Безопасность', training:'Обучение' },
    pages: { landing:'Landing', content:'Контентная', listing:'Список / каталог', detail:'Карточка / детали', form:'Форма', dashboard:'Dashboard', admin:'Админ-панель', checkout:'Checkout', other:'Другой экран' },
    features: { authentication:'Авторизация и роли', cms:'CMS / админка', ecommerce:'E-commerce', user_portal:'Личный кабинет', localization:'Локализация', seo_analytics:'SEO / аналитика', migration:'Миграция данных', other:'Другая функция' },
    integrations: { payment:'Оплата', delivery:'Доставка', accounting:'Бухгалтерия / учёт', crm:'CRM', email:'Email', sms:'SMS', analytics:'Аналитика', government:'Государственный сервис', other:'Другая интеграция' },
  },
  ro: {
    projectTypes: { landing:'Landing page', corporate:'Site corporativ', catalog:'Catalog', ecommerce:'Magazin online', webapp:'Aplicație web', saas:'SaaS', crm:'CRM / ERP', portal:'Cont client / portal', marketplace:'Marketplace', api:'API / serviciu de integrare', other:'Alt produs' },
    engagements: { new:'De la zero', redesign:'Redesign', migration:'Migrare', extension:'Extindere', audit:'Audit', support:'Suport' },
    roles: { analysis:'Analiză', ux_ui:'UX/UI', frontend:'Frontend', backend:'Backend', qa:'QA', devops:'DevOps', project_management:'Management', content:'Conținut', security:'Securitate', training:'Instruire' },
    pages: { landing:'Landing', content:'Pagină de conținut', listing:'Listă / catalog', detail:'Detalii', form:'Formular', dashboard:'Dashboard', admin:'Administrare', checkout:'Checkout', other:'Alt ecran' },
    features: { authentication:'Autentificare și roluri', cms:'CMS / administrare', ecommerce:'E-commerce', user_portal:'Cont client', localization:'Localizare', seo_analytics:'SEO / analytics', migration:'Migrare date', other:'Altă funcție' },
    integrations: { payment:'Plată', delivery:'Livrare', accounting:'Contabilitate / gestiune', crm:'CRM', email:'Email', sms:'SMS', analytics:'Analytics', government:'Serviciu guvernamental', other:'Altă integrare' },
  },
} as const;

export function webId(prefix: string): string { if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `${prefix}-${crypto.randomUUID()}`; return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2,8)}`; }
export function emptyWebEffort(): WebEffort { return { analysis:0, ux_ui:0, frontend:0, backend:0, qa:0, devops:0, project_management:0, content:0, security:0, training:0 }; }
export function createWebProject(): WebProject { return { version:1, title:'', goal:'', type:'corporate', engagement:'new', customerType:'business', market:'moldova', primaryLanguage:'ro', additionalLanguages:[], quoteValidDays:7, totalDurationDays:0, rates:{ analysis:0, ux_ui:0, frontend:0, backend:0, qa:0, devops:0, project_management:0, content:0, security:0, training:0 }, pages:[], features:[], integrations:[], expenses:[], milestones:[], contentOwner:'unknown', designSource:'unknown', processesPersonalData:false, sensitiveData:false, childrenData:false, controllerDefined:false, legalBasisDefined:false, retentionDefined:false, processorsRecorded:false, internationalTransferReviewed:false, privacyPolicyIncluded:false, cookieConsentIncluded:false, paymentMethodConfirmed:false, sellerInfoConfirmed:false, termsIncluded:false, deliveryPolicyIncluded:false, returnPolicyIncluded:false, fiscalizationDecisionConfirmed:false, domainStatus:'unknown', domainRegistrant:'unknown', hostingOwner:'unknown', stagingIncluded:false, backupsIncluded:false, monitoringIncluded:false, sourceCodeTransferred:false, repositoryTransferred:false, credentialsTransferred:false, documentationDelivered:false, trainingDelivered:false, acceptanceConfirmed:false, warrantyDays:0, supportHours:0, supportRateMdl:0 }; }
function scopeBase(name = ''): WebScopeItem { return { id:webId('scope'), name, description:'', quantity:1, pricingMode:'hours', fixedPriceMdl:0, effort:emptyWebEffort(), acceptanceCriteria:'' }; }
export function createWebPage(type: WebPageType, locale: Locale): WebPage { return { ...scopeBase(WEB_LABELS[locale].pages[type]), type, publicAccess:true, localized:false }; }
export function createWebFeature(type: WebFeatureType, locale: Locale): WebFeature { return { ...scopeBase(WEB_LABELS[locale].features[type]), type }; }
export function createWebIntegration(type: WebIntegrationType, locale: Locale): WebIntegration { return { ...scopeBase(WEB_LABELS[locale].integrations[type]), type, provider:'', documentationAvailable:false, sandboxAvailable:false, webhookRequired:false, credentialsOwner:'unknown' }; }
export function createWebExpense(): WebExpense { return { id:webId('expense'), type:'hosting', name:'', supplier:'', currency:'MDL', amount:0, exchangeRate:1, saleAmountMdl:0, period:'one_time', periodsIncluded:1, paidBy:'provider' }; }
export function createWebMilestone(): WebMilestone { return { id:webId('milestone'), name:'', paymentPct:0, durationDays:0, acceptance:'' }; }
export function scopeTotal(item: WebScopeItem, project: WebProject): number { if (item.pricingMode === 'fixed') return item.quantity * item.fixedPriceMdl; return item.quantity * WEB_ROLES.reduce((sum, role) => sum + item.effort[role] * project.rates[role], 0); }
export function expenseSaleMdl(item: WebExpense): number { if (item.saleAmountMdl > 0) return item.saleAmountMdl; return item.amount * (item.currency === 'MDL' ? 1 : item.exchangeRate); }
export function webTotals(project: WebProject) { const work = [...project.pages,...project.features,...project.integrations].reduce((sum,item) => sum + scopeTotal(item,project),0) + project.supportHours * project.supportRateMdl; const includedExpenses = project.expenses.filter((item) => item.paidBy === 'provider').reduce((sum,item) => sum + expenseSaleMdl(item) * item.periodsIncluded,0); const monthly = project.expenses.filter((item) => item.period === 'month').reduce((sum,item) => sum + expenseSaleMdl(item),0); const yearly = project.expenses.filter((item) => item.period === 'year').reduce((sum,item) => sum + expenseSaleMdl(item),0); return { work, includedExpenses, monthly, yearly, total:work+includedExpenses }; }

export function webScopeItems(project: WebProject): WebScopeItem[] {
  return [...project.pages, ...project.features, ...project.integrations];
}

export function webScopeHours(project: WebProject): number {
  return webScopeItems(project).reduce((sum, item) => sum + item.quantity * WEB_ROLES.reduce((hours, role) => hours + item.effort[role], 0), 0);
}

export function webHasBillableWork(project: WebProject): boolean {
  const scope = webScopeItems(project).some((item) => item.quantity > 0 && (item.pricingMode === 'fixed' || WEB_ROLES.some((role) => item.effort[role] > 0)));
  const expense = project.expenses.some((item) => item.periodsIncluded > 0 && (item.amount > 0 || item.saleAmountMdl > 0));
  return scope || expense || project.supportHours > 0;
}

export type WebIssue = { level: 'critical' | 'warning'; step: 1 | 2 | 3 | 4 | 5; text: string };

export function collectWebIssues(project: WebProject, ru: boolean): WebIssue[] {
  const issues: WebIssue[] = [];
  const items = webScopeItems(project);
  if (!items.length && !project.expenses.length && project.supportHours <= 0) {
    issues.push({ level: 'critical', step: 2, text: ru ? 'Добавьте экран, функцию или интеграцию.' : 'Adăugați un ecran, o funcție sau o integrare.' });
  }
  const blank = items.filter((item) => item.quantity > 0 && item.pricingMode === 'hours' && WEB_ROLES.every((role) => item.effort[role] <= 0));
  if (blank.length) {
    issues.push({
      level: 'warning',
      step: 2,
      text: ru
        ? `Позиции без часов: ${blank.map((item) => item.name || '—').join(', ')}.`
        : `Poziții fără ore: ${blank.map((item) => item.name || '—').join(', ')}.`,
    });
  }
  if ((items.length > 0 || project.expenses.length > 0) && !webHasBillableWork(project)) {
    issues.push({
      level: 'warning',
      step: 4,
      text: ru ? 'Укажите часы, фиксированную цену или расход больше нуля.' : 'Indicați ore, un preț fix sau un cost mai mare decât zero.',
    });
  }
  return issues;
}

export function webSectionAdvanceBlock(project: WebProject, section: 1 | 2 | 3 | 4 | 5, ru: boolean): string | undefined {
  if (section === 4 && !webHasBillableWork(project)) {
    return ru ? 'Добавьте объём работ.' : 'Adăugați volumul lucrărilor.';
  }
  return undefined;
}

function normalizeEffort(value: unknown): WebEffort { const raw = value && typeof value === 'object' && !Array.isArray(value) ? value as Partial<WebEffort> : {}; return Object.fromEntries(WEB_ROLES.map((role) => [role, typeof raw[role] === 'number' ? raw[role] : 0])) as WebEffort; }
function normalizeScope<T extends WebScopeItem>(item: Partial<T>, base: T): T { return { ...base, ...item, id:typeof item.id === 'string' ? item.id : base.id, effort:normalizeEffort(item.effort) }; }
export function getWebProject(value: unknown, locale: Locale = 'ru'): WebProject {
  const fallback=createWebProject(); if (!value || typeof value !== 'object' || Array.isArray(value) || (value as {version?:number}).version !== 1) return fallback; const source=value as Partial<WebProject>; const rates={...fallback.rates,...(source.rates ?? {})}; const shallow={...fallback,...source,version:1 as const,rates,pages:[],features:[],integrations:[],expenses:[],milestones:[]};
  const pages=Array.isArray(source.pages)?source.pages.filter((item):item is WebPage=>Boolean(item&&typeof item==='object')).map((item)=>normalizeScope(item,createWebPage(item.type ?? 'other',locale))):[];
  const features=Array.isArray(source.features)?source.features.filter((item):item is WebFeature=>Boolean(item&&typeof item==='object')).map((item)=>normalizeScope(item,createWebFeature(item.type ?? 'other',locale))):[];
  const integrations=Array.isArray(source.integrations)?source.integrations.filter((item):item is WebIntegration=>Boolean(item&&typeof item==='object')).map((item)=>normalizeScope(item,createWebIntegration(item.type ?? 'other',locale))):[];
  const expenses=Array.isArray(source.expenses)?source.expenses.filter((item):item is WebExpense=>Boolean(item&&typeof item==='object')).map((item)=>({...createWebExpense(),...item,id:typeof item.id==='string'?item.id:webId('expense')})):[];
  const milestones=Array.isArray(source.milestones)?source.milestones.filter((item):item is WebMilestone=>Boolean(item&&typeof item==='object')).map((item)=>({...createWebMilestone(),...item,id:typeof item.id==='string'?item.id:webId('milestone')})):[];
  return {...shallow,pages,features,integrations,expenses,milestones};
}
