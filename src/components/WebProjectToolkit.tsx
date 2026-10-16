import { Building2, Copy, CreditCard, FileOutput, Globe2, Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { sectionReachBlock, type CompositionSection } from '../composition';
import type { EstimateResult, Locale } from '../types';
import {
  collectWebIssues, createWebExpense, createWebFeature, createWebIntegration, createWebMilestone, createWebPage,
  expenseSaleMdl, getWebProject, scopeTotal, WEB_LABELS, WEB_ROLES, webHasBillableWork, webId, webScopeHours,
  webSectionAdvanceBlock, webTotals,
  type WebCurrency, type WebExpense, type WebFeature, type WebFeatureType, type WebIntegration,
  type WebIntegrationType, type WebMilestone, type WebPage, type WebPageType, type WebProject, type WebScopeItem,
} from '../web-project';
import { SelectField } from './SelectField';
import { EstimatorPriceList, type EstimatorPriceEntry } from './EstimatorPrices';
import { mergeReviewIssues, ToolkitReviewCalculationStages, ToolkitReviewIssues, ToolkitReviewResultMoney, ToolkitReviewSection, ToolkitReviewShell } from './toolkit/CompositionReview';
import { ToolkitCheckOption, ToolkitExtrasBlock, ToolkitSheet, ToolkitTotal, ToolkitTotalsBar } from './toolkit/ToolkitLayout';
import { ToolkitTabs } from './toolkit/ToolkitTabs';

type DiagnosticProps = { locale: Locale; diagnostic: Record<string, unknown>; onApplyDiagnostic: (value: Record<string, unknown>) => void };
type Props = DiagnosticProps & { section?: CompositionSection; onSectionChange?: (section: CompositionSection) => void; result?: EstimateResult | null };
type ScopeKind = 'page' | 'feature' | 'integration';

const STEP_COPY: Array<{ id: CompositionSection; icon: typeof Building2; ru: string; ro: string }> = [
  { id: 1, icon: Building2, ru: 'Объект', ro: 'Obiect' },
  { id: 2, icon: Globe2, ru: 'Объём', ro: 'Volum' },
  { id: 3, icon: CreditCard, ru: 'Расходы', ro: 'Costuri' },
  { id: 4, icon: FileOutput, ru: 'Сдача', ro: 'Predare' },
  { id: 5, icon: FileOutput, ru: 'Проверка', ro: 'Verificare' },
];

export function WebProjectToolkit({ locale, diagnostic, onApplyDiagnostic, section = 1, onSectionChange, result }: Props) {
  const ru = locale === 'ru';
  const labels = WEB_LABELS[locale];
  const project = useMemo(() => getWebProject(diagnostic.webProject, locale), [diagnostic.webProject, locale]);
  const [kind, setKind] = useState<ScopeKind>('page');
  const [selectedId, setSelectedId] = useState('');
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [sectionBlockMessage, setSectionBlockMessage] = useState<string | null>(null);
  const step = section;
  const list = scopeList(project, kind);
  const selected = list.find((item) => item.id === selectedId) ?? list[0];
  const issues = collectWebIssues(project, ru);

  useEffect(() => {
    if (!diagnostic.webProject) onApplyDiagnostic({ ...diagnostic, webProject: project, enabledWorkModules: [] });
  }, [diagnostic, onApplyDiagnostic, project]);
  useEffect(() => {
    if (!list.some((item) => item.id === selectedId)) setSelectedId(list[0]?.id ?? '');
  }, [list, selectedId]);

  const commit = (next: WebProject) => onApplyDiagnostic({ ...diagnostic, webProject: next, enabledWorkModules: [] });
  const patch = (next: Partial<WebProject>) => commit({ ...project, ...next });
  const replaceList = (next: WebScopeItem[]) => patch(kind === 'page' ? { pages: next as WebPage[] } : kind === 'feature' ? { features: next as WebFeature[] } : { integrations: next as WebIntegration[] });

  const goToSection = (target: CompositionSection) => {
    if (target === step) return;
    const block = sectionReachBlock(step, target, (current) => webSectionAdvanceBlock(project, current, ru));
    if (block) {
      setSectionBlockMessage(block);
      return;
    }
    setSectionBlockMessage(null);
    onSectionChange?.(target);
  };

  const add = (type: string) => {
    const item = kind === 'page'
      ? createWebPage(type as WebPageType, locale)
      : kind === 'feature'
        ? createWebFeature(type as WebFeatureType, locale)
        : createWebIntegration(type as WebIntegrationType, locale);
    replaceList([...list, item]);
    setSelectedId(item.id);
  };
  const duplicate = (item: WebScopeItem) => {
    const copy = { ...item, effort: { ...item.effort }, id: webId(kind), name: `${item.name} · ${ru ? 'копия' : 'copie'}` };
    replaceList([...list, copy]);
    setSelectedId(copy.id);
  };

  const addLabels = kind === 'page' ? labels.pages : kind === 'feature' ? labels.features : labels.integrations;

  return (
    <ToolkitSheet className="web-sheet">
      <ToolkitTabs
        locale={locale}
        tabs={STEP_COPY}
        step={step}
        issues={issues}
        blockMessage={sectionBlockMessage}
        reachBlock={(target) => sectionReachBlock(step, target, (current) => webSectionAdvanceBlock(project, current, ru))}
        onSelect={goToSection}
        onBlocked={setSectionBlockMessage}
      />
      {step >= 2 && step <= 4 && (
        <ToolkitTotalsBar>
          <ToolkitTotal value={project.pages.length} label={ru ? 'экранов' : 'ecrane'} />
          <ToolkitTotal value={project.features.length} label={ru ? 'функций' : 'funcții'} />
          <ToolkitTotal value={project.integrations.length} label={ru ? 'интеграций' : 'integrări'} />
          <ToolkitTotal value={money(webScopeHours(project))} label={ru ? 'часов' : 'ore'} accent />
        </ToolkitTotalsBar>
      )}
      <article className="facade-card">
        {step === 1 && <ProjectBasis project={project} locale={locale} onChange={patch} />}
        {step === 2 && (
          <>
            <div className="web-kind-switch" role="tablist">
              {([['page', ru ? 'Экраны' : 'Ecrane'], ['feature', ru ? 'Функции' : 'Funcții'], ['integration', ru ? 'Интеграции' : 'Integrări']] as const).map(([value, label]) => (
                <button type="button" key={value} className={kind === value ? 'active' : ''} onClick={() => { setKind(value); setSelectedId(''); }}>{label}</button>
              ))}
            </div>
            <div className="facade-master">
              <aside className="facade-zone-list">
                {list.map((item, index) => (
                  <div key={item.id} className={`facade-zone-row ${item.id === selected?.id ? 'active' : ''}`}>
                    <button type="button" onClick={() => setSelectedId(item.id)}>
                      <b>{item.name || '—'}</b>
                      <small>{item.quantity} {ru ? 'шт.' : 'buc.'} · {scopeBadge(item, kind, locale)}</small>
                    </button>
                    <span>
                      <button type="button" disabled={index === 0} onClick={() => replaceList(move(list, index, index - 1))} aria-label={ru ? 'Выше' : 'Mai sus'}>↑</button>
                      <button type="button" disabled={index === list.length - 1} onClick={() => replaceList(move(list, index, index + 1))} aria-label={ru ? 'Ниже' : 'Mai jos'}>↓</button>
                      <button type="button" onClick={() => duplicate(item)} aria-label={ru ? 'Дублировать' : 'Duplică'}><Copy size={14} /></button>
                      <button type="button" onClick={() => setPendingDelete(item.id)} aria-label={ru ? 'Удалить' : 'Șterge'}><Trash2 size={14} /></button>
                    </span>
                  </div>
                ))}
                <div className="plumbing-add-zone">
                  {(Object.keys(addLabels) as Array<keyof typeof addLabels>).map((type) => (
                    <button type="button" key={type} onClick={() => add(type)}><Plus size={14} />{addLabels[type]}</button>
                  ))}
                </div>
              </aside>
              <div className="facade-zone-editor">
                {selected ? (
                  <ScopeEditor item={selected} kind={kind} project={project} locale={locale} onChange={(next) => replaceList(list.map((row) => row.id === selected.id ? next : row))} />
                ) : (
                  <div className="plumbing-empty"><Globe2 size={30} /><strong>{ru ? 'Добавьте первую позицию' : 'Adăugați prima poziție'}</strong></div>
                )}
                {pendingDelete && (
                  <div className="facade-confirm">
                    <strong>{ru ? `Удалить «${list.find((item) => item.id === pendingDelete)?.name ?? ''}»?` : `Ștergeți „${list.find((item) => item.id === pendingDelete)?.name ?? ''}”?`}</strong>
                    <span>
                      <button type="button" onClick={() => { replaceList(list.filter((item) => item.id !== pendingDelete)); setPendingDelete(null); }}>{ru ? 'Удалить' : 'Șterge'}</button>
                      <button type="button" onClick={() => setPendingDelete(null)}>{ru ? 'Отмена' : 'Anulează'}</button>
                    </span>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
        {step === 3 && <ExpensesStep project={project} locale={locale} onChange={patch} />}
        {step === 4 && <HandoverStep project={project} locale={locale} onChange={patch} />}
        {step === 5 && <WebReview project={project} locale={locale} result={result} onJump={goToSection} />}
      </article>
    </ToolkitSheet>
  );
}

function ProjectBasis({ project, locale, onChange }: { project: WebProject; locale: Locale; onChange: (patch: Partial<WebProject>) => void }) {
  const ru = locale === 'ru';
  const labels = WEB_LABELS[locale];
  return (
    <>
      <div className="facade-fields">
        <Text label={ru ? 'Название проекта' : 'Denumirea proiectului'} value={project.title} onChange={(title) => onChange({ title })} />
        <Choice label={ru ? 'Тип продукта' : 'Tip produs'} value={project.type} options={Object.entries(labels.projectTypes)} onChange={(type) => onChange({ type: type as WebProject['type'] })} />
        <Choice label={ru ? 'Характер работ' : 'Tip lucrare'} value={project.engagement} options={Object.entries(labels.engagements)} onChange={(engagement) => onChange({ engagement: engagement as WebProject['engagement'] })} />
        <Choice label={ru ? 'Заказчик' : 'Client'} value={project.customerType} options={ru ? [['business', 'Компания / SRL / II'], ['private', 'Физическое лицо'], ['ngo', 'НКО'], ['public', 'Государственная организация']] : [['business', 'Companie / SRL / ÎI'], ['private', 'Persoană fizică'], ['ngo', 'ONG'], ['public', 'Instituție publică']]} onChange={(customerType) => onChange({ customerType: customerType as WebProject['customerType'] })} />
        <Choice label={ru ? 'Рынок' : 'Piață'} value={project.market} options={ru ? [['moldova', 'Молдова'], ['international', 'Международный'], ['both', 'Молдова + международный']] : [['moldova', 'Moldova'], ['international', 'Internațional'], ['both', 'Moldova + internațional']]} onChange={(market) => onChange({ market: market as WebProject['market'] })} />
        <Choice label={ru ? 'Основной язык' : 'Limba principală'} value={project.primaryLanguage} options={[['ro', 'Română'], ['ru', 'Русский'], ['en', 'English'], ['other', 'Другое / Alta']]} onChange={(primaryLanguage) => onChange({ primaryLanguage: primaryLanguage as WebProject['primaryLanguage'], additionalLanguages: project.additionalLanguages.filter((item) => item !== primaryLanguage) })} />
        <Num label={ru ? 'Срок выполнения, дней' : 'Termen, zile'} value={project.totalDurationDays} max={3650} integer onChange={(totalDurationDays) => onChange({ totalDurationDays })} />
        <Num label={ru ? 'Предложение действительно, дней' : 'Valabilitatea ofertei, zile'} value={project.quoteValidDays} max={365} integer onChange={(quoteValidDays) => onChange({ quoteValidDays })} />
        <Choice label={ru ? 'Кто готовит контент' : 'Cine pregătește conținutul'} value={project.contentOwner} options={ru ? [['client', 'Клиент'], ['provider', 'Исполнитель'], ['mixed', 'Совместно'], ['unknown', 'Не определено']] : [['client', 'Clientul'], ['provider', 'Prestatorul'], ['mixed', 'Împreună'], ['unknown', 'Neclar']]} onChange={(contentOwner) => onChange({ contentOwner: contentOwner as WebProject['contentOwner'] })} />
        <Choice label={ru ? 'Источник дизайна' : 'Sursa designului'} value={project.designSource} options={ru ? [['new', 'Новый дизайн'], ['client', 'Макеты клиента'], ['template', 'Шаблон'], ['existing', 'Существующий продукт'], ['unknown', 'Не определено']] : [['new', 'Design nou'], ['client', 'Machetele clientului'], ['template', 'Șablon'], ['existing', 'Produs existent'], ['unknown', 'Neclar']]} onChange={(designSource) => onChange({ designSource: designSource as WebProject['designSource'] })} />
        <label className="facade-span"><span>{ru ? 'Цель и ожидаемый результат' : 'Scopul și rezultatul așteptat'}</span><textarea value={project.goal} maxLength={1200} onChange={(event) => onChange({ goal: event.target.value })} /></label>
      </div>
      <ToolkitExtrasBlock title={ru ? 'Дополнительные языки' : 'Limbi suplimentare'}>
        {(['ro', 'ru', 'en', 'other'] as const).filter((lang) => lang !== project.primaryLanguage).map((lang) => (
          <ToolkitCheckOption key={lang} checked={project.additionalLanguages.includes(lang)} onChange={() => onChange({ additionalLanguages: project.additionalLanguages.includes(lang) ? project.additionalLanguages.filter((item) => item !== lang) : [...project.additionalLanguages, lang] })} label={lang.toUpperCase()} />
        ))}
      </ToolkitExtrasBlock>
      <div className="electrical-section-title"><div><h3>{ru ? 'Ставки команды, MDL/час' : 'Tarife echipă, MDL/oră'}</h3></div></div>
      <div className="facade-fields">
        {WEB_ROLES.map((role) => <Num key={role} label={labels.roles[role]} value={project.rates[role]} max={1_000_000} onChange={(value) => onChange({ rates: { ...project.rates, [role]: value } })} />)}
      </div>
    </>
  );
}

function ScopeEditor({ item, kind, project, locale, onChange }: { item: WebPage | WebFeature | WebIntegration; kind: ScopeKind; project: WebProject; locale: Locale; onChange: (item: WebPage | WebFeature | WebIntegration) => void }) {
  const ru = locale === 'ru';
  const labels = WEB_LABELS[locale];
  const page = kind === 'page' ? item as WebPage : null;
  const feature = kind === 'feature' ? item as WebFeature : null;
  const integration = kind === 'integration' ? item as WebIntegration : null;
  return (
    <article className="plumbing-zone-card facade-zone">
      <header>
        <input aria-label={ru ? 'Название позиции' : 'Denumirea poziției'} value={item.name} maxLength={120} onChange={(event) => onChange({ ...item, name: event.target.value })} />
        <span>{scopeBadge(item, kind, locale)}</span>
      </header>
      <div className="plumbing-zone-block">
        <div className="facade-fields">
          {page && <Choice label={ru ? 'Тип экрана' : 'Tip ecran'} value={page.type} options={Object.entries(labels.pages)} onChange={(type) => onChange({ ...page, type: type as WebPageType })} />}
          {feature && <Choice label={ru ? 'Раздел функции' : 'Modul funcție'} value={feature.type} options={Object.entries(labels.features)} onChange={(type) => onChange({ ...feature, type: type as WebFeatureType })} />}
          {integration && <Choice label={ru ? 'Тип интеграции' : 'Tip integrare'} value={integration.type} options={Object.entries(labels.integrations)} onChange={(type) => onChange({ ...integration, type: type as WebIntegrationType })} />}
          <Num label={ru ? 'Количество' : 'Cantitate'} value={item.quantity} max={10000} integer onChange={(quantity) => onChange({ ...item, quantity })} />
          {integration && (
            <>
              <Text label={ru ? 'Провайдер / система' : 'Furnizor / sistem'} value={integration.provider} onChange={(provider) => onChange({ ...integration, provider })} />
              <Choice label={ru ? 'Кто даёт доступы' : 'Cine oferă accesul'} value={integration.credentialsOwner} options={ru ? [['client', 'Клиент'], ['provider', 'Исполнитель'], ['unknown', 'Не определено']] : [['client', 'Clientul'], ['provider', 'Prestatorul'], ['unknown', 'Neclar']]} onChange={(credentialsOwner) => onChange({ ...integration, credentialsOwner: credentialsOwner as WebIntegration['credentialsOwner'] })} />
            </>
          )}
          <label className="facade-span"><span>{ru ? 'Описание объёма' : 'Descrierea volumului'}</span><textarea value={item.description} maxLength={1000} onChange={(event) => onChange({ ...item, description: event.target.value })} /></label>
          <label className="facade-span"><span>{ru ? 'Критерий приёмки' : 'Criteriu de acceptare'}</span><textarea value={item.acceptanceCriteria} maxLength={1000} onChange={(event) => onChange({ ...item, acceptanceCriteria: event.target.value })} /></label>
          <Choice label={ru ? 'Расчёт' : 'Calcul'} value={item.pricingMode} options={ru ? [['hours', 'По часам команды'], ['fixed', 'Фиксированная цена']] : [['hours', 'După orele echipei'], ['fixed', 'Preț fix']]} onChange={(pricingMode) => onChange({ ...item, pricingMode: pricingMode as WebScopeItem['pricingMode'] })} />
          {item.pricingMode === 'fixed' && <Num label={ru ? 'Цена за позицию, MDL' : 'Preț per poziție, MDL'} value={item.fixedPriceMdl} max={100_000_000} onChange={(fixedPriceMdl) => onChange({ ...item, fixedPriceMdl })} />}
        </div>
        {page && (
          <ToolkitExtrasBlock title={ru ? 'Экран' : 'Ecran'}>
            <ToolkitCheckOption checked={page.publicAccess} onChange={() => onChange({ ...page, publicAccess: !page.publicAccess })} label={ru ? 'Публичный экран' : 'Ecran public'} />
            <ToolkitCheckOption checked={page.localized} onChange={() => onChange({ ...page, localized: !page.localized })} label={ru ? 'Нужна локализация' : 'Necesită localizare'} />
          </ToolkitExtrasBlock>
        )}
        {integration && (
          <ToolkitExtrasBlock title={ru ? 'Доступ' : 'Acces'}>
            <ToolkitCheckOption checked={integration.documentationAvailable} onChange={() => onChange({ ...integration, documentationAvailable: !integration.documentationAvailable })} label={ru ? 'Документация API получена' : 'Documentația API este primită'} />
            <ToolkitCheckOption checked={integration.sandboxAvailable} onChange={() => onChange({ ...integration, sandboxAvailable: !integration.sandboxAvailable })} label={ru ? 'Есть sandbox' : 'Există sandbox'} />
            <ToolkitCheckOption checked={integration.webhookRequired} onChange={() => onChange({ ...integration, webhookRequired: !integration.webhookRequired })} label={ru ? 'Нужен webhook' : 'Este necesar webhook'} />
          </ToolkitExtrasBlock>
        )}
        {item.pricingMode === 'hours' && (
          <>
            <div className="electrical-section-title"><div><h3>{ru ? 'Часы по ролям' : 'Ore pe roluri'}</h3></div></div>
            <div className="facade-fields">
              {WEB_ROLES.map((role) => <Num key={role} label={labels.roles[role]} value={item.effort[role]} max={1_000_000} onChange={(value) => onChange({ ...item, effort: { ...item.effort, [role]: value } })} />)}
            </div>
          </>
        )}
        <p className="finishing-calc-note">{ru ? 'Сумма позиции' : 'Total poziție'}: {money(scopeTotal(item, project))} MDL</p>
      </div>
    </article>
  );
}

function ExpensesStep({ project, locale, onChange }: { project: WebProject; locale: Locale; onChange: (patch: Partial<WebProject>) => void }) {
  const ru = locale === 'ru';
  const update = (id: string, next: Partial<WebExpense>) => onChange({ expenses: project.expenses.map((item) => item.id === id ? { ...item, ...next } : item) });
  return (
    <section>
      <div className="electrical-section-title">
        <div><h3>{ru ? 'Внешние и регулярные расходы' : 'Costuri externe și recurente'}</h3></div>
        <button type="button" onClick={() => onChange({ expenses: [...project.expenses, createWebExpense()] })}><Plus size={14} />{ru ? 'Добавить расход' : 'Adaugă cost'}</button>
      </div>
      <div className="electrical-lines">
        {project.expenses.map((item) => (
          <article className="electrical-line plumbing-route" key={item.id}>
            <header>
              <input aria-label={ru ? 'Название расхода' : 'Denumire cost'} value={item.name} maxLength={160} onChange={(event) => update(item.id, { name: event.target.value })} />
              <button type="button" aria-label={ru ? 'Дублировать' : 'Duplică'} onClick={() => onChange({ expenses: [...project.expenses, { ...item, id: webId('expense'), name: `${item.name} · ${ru ? 'копия' : 'copie'}` }] })}><Copy size={14} /></button>
              <button type="button" aria-label={ru ? 'Удалить' : 'Șterge'} onClick={() => onChange({ expenses: project.expenses.filter((candidate) => candidate.id !== item.id) })}><Trash2 size={14} /></button>
            </header>
            <div className="facade-fields">
              <Choice label={ru ? 'Тип' : 'Tip'} value={item.type} options={ru ? [['hosting', 'Hosting'], ['domain', 'Домен'], ['license', 'Лицензия'], ['api', 'API / сервис'], ['content', 'Контент'], ['payment_fee', 'Платёжная комиссия'], ['other', 'Другое']] : [['hosting', 'Hosting'], ['domain', 'Domeniu'], ['license', 'Licență'], ['api', 'API / serviciu'], ['content', 'Conținut'], ['payment_fee', 'Comision plată'], ['other', 'Altul']]} onChange={(type) => update(item.id, { type: type as WebExpense['type'] })} />
              <Text label={ru ? 'Поставщик' : 'Furnizor'} value={item.supplier} onChange={(supplier) => update(item.id, { supplier })} />
              <Choice label={ru ? 'Кто оплачивает' : 'Cine achită'} value={item.paidBy} options={ru ? [['provider', 'Исполнитель'], ['client', 'Клиент напрямую']] : [['provider', 'Prestatorul'], ['client', 'Clientul direct']]} onChange={(paidBy) => update(item.id, { paidBy: paidBy as WebExpense['paidBy'] })} />
              <Choice label={ru ? 'Валюта' : 'Valută'} value={item.currency} options={['MDL', 'EUR', 'USD', 'RON'].map((value) => [value, value])} onChange={(currency) => update(item.id, { currency: currency as WebCurrency, exchangeRate: currency === 'MDL' ? 1 : item.exchangeRate })} />
              <Num label={ru ? 'Закупка' : 'Achiziție'} value={item.amount} max={100_000_000} onChange={(amount) => update(item.id, { amount })} />
              {item.currency !== 'MDL' && <Num label={ru ? 'Курс в MDL' : 'Curs în MDL'} value={item.exchangeRate} max={10000} step={0.0001} onChange={(exchangeRate) => update(item.id, { exchangeRate })} />}
              <Num label={ru ? 'Цена клиенту за период, MDL' : 'Preț client / perioadă, MDL'} value={item.saleAmountMdl} max={100_000_000} onChange={(saleAmountMdl) => update(item.id, { saleAmountMdl })} />
              <Choice label={ru ? 'Период' : 'Perioadă'} value={item.period} options={ru ? [['one_time', 'Разово'], ['month', 'Ежемесячно'], ['year', 'Ежегодно']] : [['one_time', 'O singură dată'], ['month', 'Lunar'], ['year', 'Anual']]} onChange={(period) => update(item.id, { period: period as WebExpense['period'] })} />
              <Num label={ru ? 'Периодов в итог' : 'Perioade în total'} value={item.periodsIncluded} max={120} integer onChange={(periodsIncluded) => update(item.id, { periodsIncluded })} />
            </div>
            <p className="finishing-calc-note">{ru ? 'За период' : 'Per perioadă'}: {money(expenseSaleMdl(item))} MDL</p>
          </article>
        ))}
        {!project.expenses.length && <div className="plumbing-empty"><CreditCard size={28} /><strong>{ru ? 'Расходов пока нет.' : 'Nu sunt costuri.'}</strong></div>}
      </div>
    </section>
  );
}

function HandoverStep({ project, locale, onChange }: { project: WebProject; locale: Locale; onChange: (patch: Partial<WebProject>) => void }) {
  const ru = locale === 'ru';
  const ecommerce = project.type === 'ecommerce' || project.type === 'marketplace';
  const updateMilestone = (id: string, next: Partial<WebMilestone>) => onChange({ milestones: project.milestones.map((item) => item.id === id ? { ...item, ...next } : item) });
  const percent = project.milestones.reduce((sum, item) => sum + item.paymentPct, 0);
  return (
    <section>
      <div className="facade-fields">
        <Choice label={ru ? 'Домен' : 'Domeniu'} value={project.domainStatus} options={ru ? [['unknown', 'Не определено'], ['existing', 'Уже есть'], ['new', 'Новый'], ['not_needed', 'Не нужен']] : [['unknown', 'Neclar'], ['existing', 'Existent'], ['new', 'Nou'], ['not_needed', 'Nu este necesar']]} onChange={(domainStatus) => onChange({ domainStatus: domainStatus as WebProject['domainStatus'] })} />
        <Choice label={ru ? 'Registrant домена' : 'Registrant domeniu'} value={project.domainRegistrant} options={ru ? [['client', 'Клиент'], ['provider', 'Исполнитель'], ['unknown', 'Не определено']] : [['client', 'Clientul'], ['provider', 'Prestatorul'], ['unknown', 'Neclar']]} onChange={(domainRegistrant) => onChange({ domainRegistrant: domainRegistrant as WebProject['domainRegistrant'] })} />
        <Choice label={ru ? 'Владелец hosting' : 'Titular hosting'} value={project.hostingOwner} options={ru ? [['client', 'Клиент'], ['provider', 'Исполнитель'], ['unknown', 'Не определено']] : [['client', 'Clientul'], ['provider', 'Prestatorul'], ['unknown', 'Neclar']]} onChange={(hostingOwner) => onChange({ hostingOwner: hostingOwner as WebProject['hostingOwner'] })} />
        <Num label={ru ? 'Гарантия, дней' : 'Garanție, zile'} value={project.warrantyDays} max={3650} integer onChange={(warrantyDays) => onChange({ warrantyDays })} />
        <Num label={ru ? 'Часы поддержки' : 'Ore suport'} value={project.supportHours} max={1_000_000} onChange={(supportHours) => onChange({ supportHours })} />
        <Num label={ru ? 'Ставка поддержки, MDL/ч' : 'Tarif suport, MDL/oră'} value={project.supportRateMdl} max={1_000_000} onChange={(supportRateMdl) => onChange({ supportRateMdl })} />
      </div>
      <ToolkitExtrasBlock title={ru ? 'Передача' : 'Predare'}>
        <ToolkitCheckOption checked={project.stagingIncluded} onChange={() => onChange({ stagingIncluded: !project.stagingIncluded })} label="Staging" />
        <ToolkitCheckOption checked={project.backupsIncluded} onChange={() => onChange({ backupsIncluded: !project.backupsIncluded })} label={ru ? 'Резервное копирование' : 'Copii de rezervă'} />
        <ToolkitCheckOption checked={project.monitoringIncluded} onChange={() => onChange({ monitoringIncluded: !project.monitoringIncluded })} label={ru ? 'Мониторинг и алерты' : 'Monitorizare și alerte'} />
        <ToolkitCheckOption checked={project.sourceCodeTransferred} onChange={() => onChange({ sourceCodeTransferred: !project.sourceCodeTransferred })} label={ru ? 'Исходный код передан' : 'Codul sursă este predat'} />
        <ToolkitCheckOption checked={project.repositoryTransferred} onChange={() => onChange({ repositoryTransferred: !project.repositoryTransferred })} label={ru ? 'Git-репозиторий передан' : 'Repository Git predat'} />
        <ToolkitCheckOption checked={project.credentialsTransferred} onChange={() => onChange({ credentialsTransferred: !project.credentialsTransferred })} label={ru ? 'Доступы переданы безопасно' : 'Accesurile sunt predate securizat'} />
        <ToolkitCheckOption checked={project.documentationDelivered} onChange={() => onChange({ documentationDelivered: !project.documentationDelivered })} label={ru ? 'Документация передана' : 'Documentația este predată'} />
        <ToolkitCheckOption checked={project.trainingDelivered} onChange={() => onChange({ trainingDelivered: !project.trainingDelivered })} label={ru ? 'Обучение проведено' : 'Instruirea este efectuată'} />
        <ToolkitCheckOption checked={project.acceptanceConfirmed} onChange={() => onChange({ acceptanceConfirmed: !project.acceptanceConfirmed })} label={ru ? 'Приёмка подтверждена' : 'Recepția este confirmată'} />
      </ToolkitExtrasBlock>
      <ToolkitExtrasBlock title={ru ? 'Данные и требования Молдовы' : 'Date și cerințe pentru Moldova'}>
        <ToolkitCheckOption checked={project.processesPersonalData} onChange={() => onChange({ processesPersonalData: !project.processesPersonalData })} label={ru ? 'Проект обрабатывает персональные данные' : 'Proiectul prelucrează date personale'} />
        <ToolkitCheckOption checked={project.sensitiveData} onChange={() => onChange({ sensitiveData: !project.sensitiveData })} label={ru ? 'Есть чувствительные данные' : 'Există date sensibile'} />
        <ToolkitCheckOption checked={project.childrenData} onChange={() => onChange({ childrenData: !project.childrenData })} label={ru ? 'Есть данные детей' : 'Există date ale copiilor'} />
        {project.processesPersonalData && (
          <>
            <ToolkitCheckOption checked={project.controllerDefined} onChange={() => onChange({ controllerDefined: !project.controllerDefined })} label={ru ? 'Оператор данных определён' : 'Operatorul este definit'} />
            <ToolkitCheckOption checked={project.legalBasisDefined} onChange={() => onChange({ legalBasisDefined: !project.legalBasisDefined })} label={ru ? 'Правовые основания определены' : 'Temeiurile juridice sunt definite'} />
            <ToolkitCheckOption checked={project.retentionDefined} onChange={() => onChange({ retentionDefined: !project.retentionDefined })} label={ru ? 'Сроки хранения определены' : 'Termenele de păstrare sunt definite'} />
            <ToolkitCheckOption checked={project.processorsRecorded} onChange={() => onChange({ processorsRecorded: !project.processorsRecorded })} label={ru ? 'Обработчики и сервисы перечислены' : 'Persoanele împuternicite sunt înregistrate'} />
            <ToolkitCheckOption checked={project.internationalTransferReviewed} onChange={() => onChange({ internationalTransferReviewed: !project.internationalTransferReviewed })} label={ru ? 'Международная передача проверена' : 'Transferul internațional este verificat'} />
            <ToolkitCheckOption checked={project.privacyPolicyIncluded} onChange={() => onChange({ privacyPolicyIncluded: !project.privacyPolicyIncluded })} label={ru ? 'Privacy policy входит в объём' : 'Politica de confidențialitate este inclusă'} />
            <ToolkitCheckOption checked={project.cookieConsentIncluded} onChange={() => onChange({ cookieConsentIncluded: !project.cookieConsentIncluded })} label={ru ? 'Cookie consent входит в объём' : 'Consimțământul cookie este inclus'} />
          </>
        )}
        {ecommerce && (
          <>
            <ToolkitCheckOption checked={project.paymentMethodConfirmed} onChange={() => onChange({ paymentMethodConfirmed: !project.paymentMethodConfirmed })} label={ru ? 'Способ оплаты согласован' : 'Metoda de plată este confirmată'} />
            <ToolkitCheckOption checked={project.sellerInfoConfirmed} onChange={() => onChange({ sellerInfoConfirmed: !project.sellerInfoConfirmed })} label={ru ? 'Данные продавца подтверждены' : 'Datele comerciantului sunt confirmate'} />
            <ToolkitCheckOption checked={project.termsIncluded} onChange={() => onChange({ termsIncluded: !project.termsIncluded })} label={ru ? 'Условия продажи входят' : 'Termenii de vânzare sunt incluși'} />
            <ToolkitCheckOption checked={project.deliveryPolicyIncluded} onChange={() => onChange({ deliveryPolicyIncluded: !project.deliveryPolicyIncluded })} label={ru ? 'Политика доставки входит' : 'Politica de livrare este inclusă'} />
            <ToolkitCheckOption checked={project.returnPolicyIncluded} onChange={() => onChange({ returnPolicyIncluded: !project.returnPolicyIncluded })} label={ru ? 'Обмен и возврат описаны' : 'Schimbul și returul sunt descrise'} />
            <ToolkitCheckOption checked={project.fiscalizationDecisionConfirmed} onChange={() => onChange({ fiscalizationDecisionConfirmed: !project.fiscalizationDecisionConfirmed })} label={ru ? 'Решение по чеку и e-Factura подтверждено' : 'Decizia bon/e-Factura este confirmată'} />
          </>
        )}
      </ToolkitExtrasBlock>
      <p className="finishing-calc-note">{ru ? 'Чеклист объёма работ, а не юридическая консультация.' : 'Checklist de volum, nu consultanță juridică.'}</p>
      <div className="electrical-section-title">
        <div><h3>{ru ? 'Этапы оплаты' : 'Etape de plată'} · {percent}%</h3></div>
        <button type="button" onClick={() => onChange({ milestones: [...project.milestones, createWebMilestone()] })}><Plus size={14} />{ru ? 'Добавить этап' : 'Adaugă etapă'}</button>
      </div>
      <div className="electrical-lines">
        {project.milestones.map((item) => (
          <article className="electrical-line plumbing-route" key={item.id}>
            <header>
              <input aria-label={ru ? 'Этап' : 'Etapă'} value={item.name} maxLength={160} onChange={(event) => updateMilestone(item.id, { name: event.target.value })} />
              <span />
              <button type="button" aria-label={ru ? 'Удалить' : 'Șterge'} onClick={() => onChange({ milestones: project.milestones.filter((candidate) => candidate.id !== item.id) })}><Trash2 size={14} /></button>
            </header>
            <div className="facade-fields">
              <Num label="%" value={item.paymentPct} max={100} onChange={(paymentPct) => updateMilestone(item.id, { paymentPct })} />
              <Num label={ru ? 'Дней' : 'Zile'} value={item.durationDays} max={3650} integer onChange={(durationDays) => updateMilestone(item.id, { durationDays })} />
              <Text label={ru ? 'Условие оплаты и приёмки' : 'Condiție plată și acceptare'} value={item.acceptance} onChange={(acceptance) => updateMilestone(item.id, { acceptance })} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function WebReview({ project, locale, result, onJump }: { project: WebProject; locale: Locale; result?: EstimateResult | null; onJump: (section: CompositionSection) => void }) {
  const ru = locale === 'ru';
  const labels = WEB_LABELS[locale];
  const issues = mergeReviewIssues(collectWebIssues(project, ru), result);
  const totals = webTotals(project);
  return (
    <ToolkitReviewShell>
      <ToolkitReviewSection title={ru ? 'Обзор' : 'Rezumat'}>
        <div className="facade-metrics">
          <span><b>{labels.projectTypes[project.type]}</b><small>{project.title || (ru ? 'Проект' : 'Proiect')}</small></span>
          <span><b>{project.pages.length}</b><small>{ru ? 'экранов' : 'ecrane'}</small></span>
          <span><b>{project.features.length}</b><small>{ru ? 'функций' : 'funcții'}</small></span>
          <span><b>{project.integrations.length}</b><small>{ru ? 'интеграций' : 'integrări'}</small></span>
          <span><b>{money(webScopeHours(project))}</b><small>{ru ? 'часов' : 'ore'}</small></span>
          <span><b>{money(totals.total)}</b><small>MDL</small></span>
        </div>
        {result && <ToolkitReviewResultMoney locale={locale} result={result} />}
      </ToolkitReviewSection>
      {result && <ToolkitReviewCalculationStages locale={locale} result={result} />}
      <ToolkitReviewSection title={ru ? 'Позиции' : 'Poziții'}>
        <div className="facade-table">
          {[...project.pages, ...project.features, ...project.integrations].map((item) => (
            <div key={item.id} className="facade-line">
              <div className="facade-line-title"><strong>{item.name || '—'}</strong><small>{item.quantity} {ru ? 'шт.' : 'buc.'}</small></div>
              <span className="facade-line-source">{money(scopeTotal(item, project))} MDL</span>
            </div>
          ))}
          {project.expenses.map((item) => (
            <div key={item.id} className="facade-line">
              <div className="facade-line-title"><strong>{item.name || expenseLabel(item.type, ru)}</strong><small>{item.periodsIncluded}</small></div>
              <span className="facade-line-source">{money(expenseSaleMdl(item))} MDL</span>
            </div>
          ))}
          {!project.pages.length && !project.features.length && !project.integrations.length && !project.expenses.length && <p className="plumbing-inline-empty">{ru ? 'Позиций нет.' : 'Nu sunt poziții.'}</p>}
        </div>
      </ToolkitReviewSection>
      <ToolkitReviewIssues locale={locale} issues={issues} onJump={onJump} />
    </ToolkitReviewShell>
  );
}

export function WebProjectPricingEditor({ locale, diagnostic, onApplyDiagnostic }: DiagnosticProps) {
  const ru = locale === 'ru';
  const labels = WEB_LABELS[locale];
  const project = getWebProject(diagnostic.webProject, locale);
  const commit = (next: WebProject) => onApplyDiagnostic({ ...diagnostic, webProject: next, enabledWorkModules: [] });
  const allScope = [...project.pages, ...project.features, ...project.integrations];
  const usedRoles = WEB_ROLES.filter((role) => allScope.some((item) => item.quantity > 0 && item.pricingMode === 'hours' && item.effort[role] > 0));
  const entries: EstimatorPriceEntry[] = [];
  const values: Record<string, number> = {};
  const add = (key: string, description: string, unit: string, kind: 'labor' | 'material', value: number) => { entries.push({ key, description, unit, kind }); if (value > 0) values[key] = value; };
  usedRoles.forEach((role) => add(`rate:${role}`, labels.roles[role], 'ore', 'labor', project.rates[role]));
  allScope.filter((item) => item.quantity > 0 && item.pricingMode === 'fixed').forEach((item) => add(`scope:${item.id}`, item.name || '—', 'buc', 'labor', item.fixedPriceMdl));
  project.expenses.filter((item) => item.paidBy === 'provider' && item.periodsIncluded > 0).forEach((item) => add(`expense:${item.id}`, item.name || expenseLabel(item.type, ru), webPeriodUnit(item.period), 'material', expenseSaleMdl(item)));
  if (project.supportHours > 0) add('support', ru ? 'Поддержка' : 'Suport', 'ore', 'labor', project.supportRateMdl);
  const updateScope = <T extends WebScopeItem>(items: T[], next: Record<string, number>) => items.map((item) => item.pricingMode === 'fixed' ? { ...item, fixedPriceMdl: next[`scope:${item.id}`] ?? 0 } : item);
  const apply = (next: Record<string, number>) => commit({
    ...project,
    rates: { ...project.rates, ...Object.fromEntries(usedRoles.map((role) => [role, next[`rate:${role}`] ?? 0])) },
    pages: updateScope(project.pages, next),
    features: updateScope(project.features, next),
    integrations: updateScope(project.integrations, next),
    expenses: project.expenses.map((item) => item.paidBy === 'provider' ? { ...item, saleAmountMdl: next[`expense:${item.id}`] ?? 0 } : item),
    supportRateMdl: project.supportHours > 0 ? (next.support ?? 0) : project.supportRateMdl,
  });
  return <EstimatorPriceList categorySlug="it-web" locale={locale} entries={entries} values={values} onChange={apply} />;
}

function scopeList(project: WebProject, kind: ScopeKind): Array<WebPage | WebFeature | WebIntegration> {
  if (kind === 'page') return project.pages;
  if (kind === 'feature') return project.features;
  return project.integrations;
}
function scopeBadge(item: WebScopeItem, kind: ScopeKind, locale: Locale): string {
  const labels = WEB_LABELS[locale];
  if (kind === 'page') return labels.pages[(item as WebPage).type];
  if (kind === 'feature') return labels.features[(item as WebFeature).type];
  return labels.integrations[(item as WebIntegration).type];
}
function Choice({ label, value, options, onChange }: { label: string; value: string; options: ReadonlyArray<readonly [string, string]>; onChange: (value: string) => void }) {
  return <SelectField className="plumbing-toolkit-select" label={label} value={value} options={options.map(([optionValue, optionLabel]) => ({ value: optionValue, label: optionLabel }))} onChange={onChange} />;
}
function Text({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label><span>{label}</span><input value={value} maxLength={160} onChange={(event) => onChange(event.target.value)} /></label>;
}
function Num({ label, value, max, step = 0.25, integer, onChange }: { label: string; value: number; max: number; step?: number; integer?: boolean; onChange: (value: number) => void }) {
  return <label><span>{label}</span><input type="number" min="0" max={max} step={integer ? 1 : step} value={value || ''} placeholder="0" onChange={(event) => { const next = bound(event.target.value, max); onChange(integer ? Math.round(next) : next); }} /></label>;
}
function bound(raw: string, max: number): number {
  const value = Number(raw);
  return Number.isFinite(value) ? Math.round(Math.max(0, Math.min(max, value)) * 10000) / 10000 : 0;
}
function money(value: number): string {
  return new Intl.NumberFormat('ro-MD', { maximumFractionDigits: 2 }).format(value);
}
function webPeriodUnit(period: WebExpense['period']) {
  return period === 'month' ? 'luna' : period === 'year' ? 'an' : 'buc';
}
function expenseLabel(type: WebExpense['type'], ru: boolean) {
  const labels: Record<WebExpense['type'], readonly [string, string]> = { hosting: ['Hosting', 'Hosting'], domain: ['Домен', 'Domeniu'], license: ['Лицензия', 'Licență'], api: ['API / сервис', 'API / serviciu'], content: ['Контент', 'Conținut'], payment_fee: ['Платёжная комиссия', 'Comision plată'], other: ['Другой расход', 'Alt cost'] };
  return labels[type][ru ? 0 : 1];
}
function move<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  if (item === undefined) return items;
  next.splice(to, 0, item);
  return next;
}
