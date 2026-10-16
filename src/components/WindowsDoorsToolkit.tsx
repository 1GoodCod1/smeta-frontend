import { Building2, ClipboardCheck, Copy, DoorOpen, FileOutput, ListChecks, Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { sectionReachBlock, type CompositionSection } from '../composition';
import type { EstimateResult, Locale } from '../types';
import {
  collectWindowsDoorsIssues, createJoineryExtra, createJoineryProduct, getWindowsDoorsProject, joineryArea,
  joineryDripLength, joineryExtraTotal, joineryId, joineryOpeningArea, joineryPerimeter, joinerySealingLength,
  joinerySillLength, joinerySlopeArea, joineryTotal, migrateLegacyWindowsDoorsProject, windowsDoorsAreaM2,
  windowsDoorsProjectTotal, windowsDoorsSectionAdvanceBlock,
  type DocumentStatus, type JoineryExtraItem, type JoineryExtraPhase, type JoineryKind, type JoineryProduct,
  type WindowsDoorsProject,
} from '../windows-doors-project';
import { SelectField } from './SelectField';
import { EstimatorPriceList, type EstimatorPriceEntry } from './EstimatorPrices';
import { mergeReviewIssues, ToolkitReviewCalculationStages, ToolkitReviewIssues, ToolkitReviewResultMoney, ToolkitReviewSection, ToolkitReviewShell } from './toolkit/CompositionReview';
import { ToolkitCheckOption, ToolkitExtrasBlock, ToolkitSheet, ToolkitTotal, ToolkitTotalsBar } from './toolkit/ToolkitLayout';
import { ToolkitTabs } from './toolkit/ToolkitTabs';

type Props = {
  locale: Locale;
  diagnostic: Record<string, unknown>;
  onApplyDiagnostic: (value: Record<string, unknown>) => void;
  section?: CompositionSection;
  onSectionChange?: (section: CompositionSection) => void;
  result?: EstimateResult | null;
};

const KINDS: ReadonlyArray<readonly [JoineryKind, string, string]> = [
  ['window', 'Окно', 'Fereastră'],
  ['balcony_block', 'Балконный блок', 'Bloc balcon'],
  ['exterior_door', 'Входная дверь', 'Ușă exterioară'],
  ['sliding_door', 'Раздвижная дверь', 'Ușă culisantă'],
  ['interior_door', 'Межкомнатная дверь', 'Ușă interioară'],
  ['service', 'Ремонт / сервис', 'Reparație / service'],
];
const MATERIALS = [['pvc', 'PVC', 'PVC'], ['aluminium', 'Алюминий', 'Aluminiu'], ['timber', 'Дерево', 'Lemn'], ['steel', 'Сталь', 'Oțel'], ['other', 'Другое', 'Altul']] as const;
const SUBSTRATES = [['unknown', 'Не указано', 'Neindicat'], ['concrete', 'Бетон', 'Beton'], ['brick', 'Кирпич', 'Cărămidă'], ['aac', 'Газобетон', 'BCA'], ['timber', 'Дерево', 'Lemn'], ['metal', 'Металл', 'Metal'], ['mixed', 'Смешанное', 'Mixt']] as const;
const STATUSES = [['unknown', 'Не указано', 'Neclar'], ['not_required', 'Не требуется', 'Nu este necesar'], ['required_missing', 'Нужно, отсутствует', 'Necesar, lipsește'], ['available', 'Есть', 'Disponibil']] as const;
const EXTRA_PHASES = [['measurement', 'Замер', 'Măsurare'], ['protection', 'Защита', 'Protecție'], ['logistics', 'Логистика', 'Logistică'], ['access', 'Доступ', 'Acces'], ['quality_handover', 'Сдача', 'Predare'], ['other', 'Другое', 'Altele']] as const;
const EXTRA_UNITS = [['m2', 'м²'], ['m', 'м'], ['pcs', 'шт.'], ['hours', 'ч'], ['days', 'дн.'], ['trip', 'рейс'], ['set', 'компл.'], ['lump', 'лот']] as const;

const STEP_COPY: Array<{ id: CompositionSection; icon: typeof Building2; ru: string; ro: string }> = [
  { id: 1, icon: Building2, ru: 'Объект', ro: 'Obiect' },
  { id: 2, icon: DoorOpen, ru: 'Изделия', ro: 'Produse' },
  { id: 3, icon: ClipboardCheck, ru: 'Спецификация', ro: 'Specificație' },
  { id: 4, icon: ListChecks, ru: 'Работы', ro: 'Lucrări' },
  { id: 5, icon: FileOutput, ru: 'Проверка', ro: 'Verificare' },
];

export function WindowsDoorsToolkit({ locale, diagnostic, onApplyDiagnostic, section = 1, onSectionChange, result }: Props) {
  const ru = locale === 'ru';
  const project = useMemo(() => diagnostic.windowsDoorsProject
    ? getWindowsDoorsProject(diagnostic.windowsDoorsProject, locale)
    : migrateLegacyWindowsDoorsProject(diagnostic, locale), [diagnostic, locale]);
  const [selectedId, setSelectedId] = useState(project.products[0]?.id ?? '');
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [sectionBlockMessage, setSectionBlockMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!diagnostic.windowsDoorsProject) onApplyDiagnostic({ ...diagnostic, windowsDoorsProject: project, enabledWorkModules: [] });
  }, [diagnostic, onApplyDiagnostic, project]);
  useEffect(() => {
    if (!project.products.some((item) => item.id === selectedId)) setSelectedId(project.products[0]?.id ?? '');
  }, [project.products, selectedId]);

  const commit = (next: WindowsDoorsProject) => onApplyDiagnostic({ ...diagnostic, windowsDoorsProject: next, enabledWorkModules: [] });
  const patch = (next: Partial<WindowsDoorsProject>) => commit({ ...project, ...next });
  const update = (id: string, next: Partial<JoineryProduct>) => patch({ products: project.products.map((item) => item.id === id ? { ...item, ...next } : item) });
  const selected = project.products.find((item) => item.id === selectedId) ?? project.products[0];
  const issues = collectWindowsDoorsIssues(project, ru);
  const step = section;

  const goToSection = (target: CompositionSection) => {
    if (target === step) return;
    const block = sectionReachBlock(step, target, (current) => windowsDoorsSectionAdvanceBlock(project, current, ru));
    if (block) {
      setSectionBlockMessage(block);
      return;
    }
    setSectionBlockMessage(null);
    onSectionChange?.(target);
  };

  const add = (kind: JoineryKind) => {
    const item = createJoineryProduct(kind, locale);
    patch({ products: [...project.products, item] });
    setSelectedId(item.id);
  };
  const duplicate = (item: JoineryProduct) => {
    const id = joineryId();
    patch({ products: [...project.products, { ...item, id, name: `${item.name} — ${ru ? 'копия' : 'copie'}` }] });
    setSelectedId(id);
  };

  return (
    <ToolkitSheet className="joinery-sheet">
      <ToolkitTabs
        locale={locale}
        tabs={STEP_COPY}
        step={step}
        issues={issues}
        blockMessage={sectionBlockMessage}
        reachBlock={(target) => sectionReachBlock(step, target, (current) => windowsDoorsSectionAdvanceBlock(project, current, ru))}
        onSelect={goToSection}
        onBlocked={setSectionBlockMessage}
      />

      {step >= 2 && step <= 4 && (
        <ToolkitTotalsBar>
          <ToolkitTotal value={project.products.length} label={ru ? 'изделий' : 'produse'} />
          <ToolkitTotal value={fmt(windowsDoorsAreaM2(project))} label="m²" />
          <ToolkitTotal value={project.extras.length} label={ru ? 'работ' : 'lucrări'} accent />
        </ToolkitTotalsBar>
      )}

      <article className="facade-card">
        {step === 1 && (
          <div className="facade-fields">
            <Text label={ru ? 'Объект' : 'Obiect'} value={project.title} onChange={(title) => patch({ title })} />
            <Text label={ru ? 'Адрес / объект' : 'Adresă / obiect'} value={project.location} onChange={(location) => patch({ location })} />
            <Choice label={ru ? 'Сценарий' : 'Scenariu'} value={project.workType} options={[['new', ru ? 'Новые изделия' : 'Produse noi'], ['replacement', ru ? 'Замена' : 'Înlocuire'], ['repair', ru ? 'Ремонт' : 'Reparație']]} onChange={(workType) => patch({ workType: workType as WindowsDoorsProject['workType'] })} />
            <Num label={ru ? 'Общий срок заказа, раб. дней' : 'Termen total al comenzii, zile lucr.'} value={project.totalDurationDays} integer onChange={(totalDurationDays) => patch({ totalDurationDays })} />
            <Num label={ru ? 'Предложение, дн.' : 'Ofertă, zile'} value={project.quoteValidDays} integer onChange={(quoteValidDays) => patch({ quoteValidDays })} />
            <Num label={ru ? 'Гарантия, мес.' : 'Garanție, luni'} value={project.warrantyMonths} integer onChange={(warrantyMonths) => patch({ warrantyMonths })} />
          </div>
        )}

        {(step === 2 || step === 3) && (
          <div className="facade-master">
            <aside className="facade-zone-list">
              {project.products.map((item, index) => (
                <div key={item.id} className={`facade-zone-row ${item.id === selected?.id ? 'active' : ''}`}>
                  <button type="button" onClick={() => setSelectedId(item.id)}>
                    <b>{item.name || kindLabel(item.kind, ru)}</b>
                    <small>{item.quantity} {ru ? 'шт.' : 'buc.'} · {kindLabel(item.kind, ru)}</small>
                  </button>
                  <span>
                    <button type="button" disabled={index === 0} onClick={() => patch({ products: move(project.products, index, index - 1) })} aria-label={ru ? 'Выше' : 'Mai sus'}>↑</button>
                    <button type="button" disabled={index === project.products.length - 1} onClick={() => patch({ products: move(project.products, index, index + 1) })} aria-label={ru ? 'Ниже' : 'Mai jos'}>↓</button>
                    <button type="button" onClick={() => duplicate(item)} aria-label={ru ? 'Дублировать' : 'Duplică'}><Copy size={14} /></button>
                    <button type="button" onClick={() => setPendingDelete(item.id)} aria-label={ru ? 'Удалить' : 'Șterge'}><Trash2 size={14} /></button>
                  </span>
                </div>
              ))}
              <div className="plumbing-add-zone">
                {KINDS.map(([kind, ruLabel, roLabel]) => (
                  <button type="button" key={kind} onClick={() => add(kind)}><Plus size={14} />{ru ? ruLabel : roLabel}</button>
                ))}
              </div>
            </aside>
            <div className="facade-zone-editor">
              {selected ? (
                step === 2
                  ? <ProductScope item={selected} locale={locale} onChange={(next) => update(selected.id, next)} />
                  : <ProductSpec item={selected} locale={locale} onChange={(next) => update(selected.id, next)} />
              ) : (
                <div className="plumbing-empty"><DoorOpen size={30} /><strong>{ru ? 'Добавьте первое изделие' : 'Adăugați primul produs'}</strong></div>
              )}
              {pendingDelete && (
                <div className="facade-confirm">
                  <strong>{ru ? `Удалить «${project.products.find((item) => item.id === pendingDelete)?.name ?? ''}»?` : `Ștergeți „${project.products.find((item) => item.id === pendingDelete)?.name ?? ''}”?`}</strong>
                  <span>
                    <button type="button" onClick={() => { patch({ products: project.products.filter((item) => item.id !== pendingDelete) }); setPendingDelete(null); }}>{ru ? 'Удалить' : 'Șterge'}</button>
                    <button type="button" onClick={() => setPendingDelete(null)}>{ru ? 'Отмена' : 'Anulează'}</button>
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 4 && <WorksStep project={project} locale={locale} onChange={patch} />}
        {step === 5 && <JoineryReview locale={locale} project={project} result={result} onJump={goToSection} />}
      </article>
    </ToolkitSheet>
  );
}

function ProductScope({ item, locale, onChange }: { item: JoineryProduct; locale: Locale; onChange: (patch: Partial<JoineryProduct>) => void }) {
  const ru = locale === 'ru';
  const service = item.kind === 'service';
  const changeKind = (kind: JoineryKind) => onChange({
    kind,
    installationType: kind === 'service' ? 'service' : item.installationType === 'service' ? 'standard' : item.installationType,
  });
  return (
    <article className="plumbing-zone-card facade-zone">
      <header>
        <input aria-label={ru ? 'Название изделия' : 'Denumire produs'} value={item.name} maxLength={240} onChange={(event) => onChange({ name: event.target.value })} />
        <span>{kindLabel(item.kind, ru)}</span>
      </header>
      <div className="plumbing-zone-block">
        <div className="facade-fields">
          <Choice label={ru ? 'Тип' : 'Tip'} value={item.kind} options={KINDS.map(([value, ruLabel, roLabel]) => [value, ru ? ruLabel : roLabel])} onChange={(kind) => changeKind(kind as JoineryKind)} />
          <Num label={ru ? 'Количество' : 'Cantitate'} value={item.quantity} integer onChange={(quantity) => onChange({ quantity })} />
          {!service && (
            <>
              <Choice label={ru ? 'Материал' : 'Material'} value={item.material} options={MATERIALS.map(([value, ruLabel, roLabel]) => [value, ru ? ruLabel : roLabel])} onChange={(material) => onChange({ material: material as JoineryProduct['material'] })} />
              <Choice label={ru ? 'Монтаж' : 'Montaj'} value={item.installationType} options={[['standard', ru ? 'Стандартный' : 'Standard'], ['warm', ru ? 'Тёплый монтаж' : 'Montaj cald']]} onChange={(installationType) => onChange({ installationType: installationType as JoineryProduct['installationType'] })} />
            </>
          )}
        </div>
        {!service && (
          <>
            <div className="facade-fields">
              <Num label={ru ? 'Ширина изделия, мм' : 'Lățime produs, mm'} value={item.widthMm} integer onChange={(widthMm) => onChange({ widthMm })} />
              <Num label={ru ? 'Высота изделия, мм' : 'Înălțime produs, mm'} value={item.heightMm} integer onChange={(heightMm) => onChange({ heightMm })} />
              <Num label={ru ? 'Ширина проёма, мм' : 'Lățime gol, mm'} value={item.openingWidthMm} integer onChange={(openingWidthMm) => onChange({ openingWidthMm })} />
              <Num label={ru ? 'Высота проёма, мм' : 'Înălțime gol, mm'} value={item.openingHeightMm} integer onChange={(openingHeightMm) => onChange({ openingHeightMm })} />
              <Choice label={ru ? 'Основание крепления' : 'Suport de fixare'} value={item.substrate} options={SUBSTRATES.map(([value, ruLabel, roLabel]) => [value, ru ? ruLabel : roLabel])} onChange={(substrate) => onChange({ substrate: substrate as JoineryProduct['substrate'] })} />
              <Num label={ru ? 'Пена, баллоны' : 'Spumă, tuburi'} value={item.foamTubes} onChange={(foamTubes) => onChange({ foamTubes })} />
              <Num label={ru ? 'Крепёж, шт.' : 'Fixări, buc.'} value={item.fixingCount} integer onChange={(fixingCount) => onChange({ fixingCount })} />
              <Num label={ru ? 'Шаг крепежа, мм' : 'Pas fixare, mm'} value={item.fixingSpacingMm} integer onChange={(fixingSpacingMm) => onChange({ fixingSpacingMm })} />
              <Num label={ru ? 'Шов вручную, м (0 = расчёт)' : 'Rost manual, m (0 = calcul)'} value={item.sealingLengthMOverride} onChange={(sealingLengthMOverride) => onChange({ sealingLengthMOverride })} />
              <Num label={ru ? 'Внутр. лента вручную, м' : 'Bandă interioară manual, m'} value={item.warmInnerTapeLengthMOverride} onChange={(warmInnerTapeLengthMOverride) => onChange({ warmInnerTapeLengthMOverride })} />
              <Num label={ru ? 'Наруж. лента вручную, м' : 'Bandă exterioară manual, m'} value={item.warmOuterTapeLengthMOverride} onChange={(warmOuterTapeLengthMOverride) => onChange({ warmOuterTapeLengthMOverride })} />
            </div>
            <p className="finishing-calc-note">{ru ? 'Изделия' : 'Produse'} {fmt(joineryArea(item))} m² · {ru ? 'проёмы' : 'goluri'} {fmt(joineryOpeningArea(item))} m² · {ru ? 'шов' : 'rost'} {fmt(joinerySealingLength(item))} m · {ru ? 'периметр' : 'perimetru'} {fmt(joineryPerimeter(item))} m</p>
          </>
        )}
        <ToolkitExtrasBlock title={ru ? 'Состав' : 'Componență'}>
          <ToolkitCheckOption checked={item.supplyIncluded} onChange={() => onChange({ supplyIncluded: !item.supplyIncluded })} label={ru ? 'Поставка изделия' : 'Furnizare produs'} />
          <ToolkitCheckOption checked={item.installationIncluded} onChange={() => onChange({ installationIncluded: !item.installationIncluded })} label={ru ? 'Монтаж / сервис' : 'Montaj / service'} />
          {!service && <ToolkitCheckOption checked={item.highAccess} onChange={() => onChange({ highAccess: !item.highAccess })} label={ru ? 'Сложный доступ / высота' : 'Acces dificil / înălțime'} />}
          <ToolkitCheckOption checked={item.dismantleExisting} onChange={() => onChange({ dismantleExisting: !item.dismantleExisting })} label={ru ? 'Демонтировать старое' : 'Demontare existent'} />
          <ToolkitCheckOption checked={item.disposalIncluded} onChange={() => onChange({ disposalIncluded: !item.disposalIncluded })} label={ru ? 'Включить вывоз' : 'Include evacuarea'} />
          {!service && (
            <>
              <ToolkitCheckOption checked={item.interiorSill} onChange={() => onChange({ interiorSill: !item.interiorSill })} label={ru ? 'Внутренний подоконник' : 'Glaf interior'} />
              <ToolkitCheckOption checked={item.exteriorDrip} onChange={() => onChange({ exteriorDrip: !item.exteriorDrip })} label={ru ? 'Наружный отлив' : 'Glaf exterior'} />
              <ToolkitCheckOption checked={item.slopesIncluded} onChange={() => onChange({ slopesIncluded: !item.slopesIncluded })} label={ru ? 'Внутренние откосы' : 'Pante interioare'} />
              <ToolkitCheckOption checked={item.mosquitoNet} onChange={() => onChange({ mosquitoNet: !item.mosquitoNet })} label={ru ? 'Москитная сетка' : 'Plasă anti-insecte'} />
            </>
          )}
        </ToolkitExtrasBlock>
        {!service && (item.interiorSill || item.exteriorDrip || item.slopesIncluded || item.mosquitoNet) && (
          <div className="facade-fields">
            {item.interiorSill && (
              <>
                <Num label={ru ? 'Запуск подоконника, мм/сторона' : 'Adaos glaf interior, mm/latură'} value={item.sillSideAllowanceMm} integer onChange={(sillSideAllowanceMm) => onChange({ sillSideAllowanceMm })} />
                <Num label={`${ru ? 'Длина подоконника вручную, м' : 'Lungime glaf interior manual, m'} · ${fmt(joinerySillLength(item))} m`} value={item.interiorSillLengthMOverride} onChange={(interiorSillLengthMOverride) => onChange({ interiorSillLengthMOverride })} />
              </>
            )}
            {item.exteriorDrip && (
              <>
                <Num label={ru ? 'Запуск отлива, мм/сторона' : 'Adaos glaf exterior, mm/latură'} value={item.dripSideAllowanceMm} integer onChange={(dripSideAllowanceMm) => onChange({ dripSideAllowanceMm })} />
                <Num label={`${ru ? 'Длина отлива вручную, м' : 'Lungime glaf exterior manual, m'} · ${fmt(joineryDripLength(item))} m`} value={item.exteriorDripLengthMOverride} onChange={(exteriorDripLengthMOverride) => onChange({ exteriorDripLengthMOverride })} />
              </>
            )}
            {item.slopesIncluded && (
              <>
                <Num label={ru ? 'Глубина откоса, мм' : 'Adâncime pantă, mm'} value={item.revealDepthMm} integer onChange={(revealDepthMm) => onChange({ revealDepthMm })} />
                <Num label={`${ru ? 'Площадь откосов вручную, м²' : 'Suprafață pante manual, m²'} · ${fmt(joinerySlopeArea(item))} m²`} value={item.slopeAreaM2Override} onChange={(slopeAreaM2Override) => onChange({ slopeAreaM2Override })} />
              </>
            )}
            {item.mosquitoNet && <Num label={ru ? 'Сеток, шт. (0 = как изделий)' : 'Plase, buc. (0 = ca produsele)'} value={item.mosquitoNetQuantity} integer onChange={(mosquitoNetQuantity) => onChange({ mosquitoNetQuantity })} />}
          </div>
        )}
      </div>
    </article>
  );
}

function ProductSpec({ item, locale, onChange }: { item: JoineryProduct; locale: Locale; onChange: (patch: Partial<JoineryProduct>) => void }) {
  const ru = locale === 'ru';
  return (
    <article className="plumbing-zone-card facade-zone">
      <header>
        <input aria-label={ru ? 'Название изделия' : 'Denumire produs'} value={item.name} maxLength={240} onChange={(event) => onChange({ name: event.target.value })} />
        <span>{kindLabel(item.kind, ru)}</span>
      </header>
      <div className="plumbing-zone-block">
        <div className="facade-fields">
          <Text label={ru ? 'Система профиля' : 'Sistem profil'} value={item.profileSystem} onChange={(profileSystem) => onChange({ profileSystem })} />
          <Num label={ru ? 'Глубина профиля, мм' : 'Adâncime profil, mm'} value={item.profileDepthMm} integer onChange={(profileDepthMm) => onChange({ profileDepthMm })} />
          <Num label={ru ? 'Камер профиля' : 'Camere profil'} value={item.chambersCount} integer onChange={(chambersCount) => onChange({ chambersCount })} />
          <Text label={ru ? 'Армирование' : 'Armare'} value={item.reinforcementSpec} onChange={(reinforcementSpec) => onChange({ reinforcementSpec })} />
          <Text label={ru ? 'Стеклопакет / заполнение' : 'Pachet sticlă / umplere'} value={item.glassSpec} onChange={(glassSpec) => onChange({ glassSpec })} />
          <Text label={ru ? 'Схема открывания' : 'Schema deschiderii'} value={item.openingSpec} onChange={(openingSpec) => onChange({ openingSpec })} />
          <Text label={ru ? 'Фурнитура' : 'Feronerie'} value={item.hardwareBrand} onChange={(hardwareBrand) => onChange({ hardwareBrand })} />
          <Text label={ru ? 'Цвет внутри' : 'Culoare interior'} value={item.colorInterior} onChange={(colorInterior) => onChange({ colorInterior })} />
          <Text label={ru ? 'Цвет снаружи' : 'Culoare exterior'} value={item.colorExterior} onChange={(colorExterior) => onChange({ colorExterior })} />
          <Num label="Uw, W/(m²·K)" value={item.uwWm2k} onChange={(uwWm2k) => onChange({ uwWm2k })} />
          <Num label="Ug, W/(m²·K)" value={item.ugWm2k} onChange={(ugWm2k) => onChange({ ugWm2k })} />
          <Num label="g / solar factor" value={item.solarFactor} onChange={(solarFactor) => onChange({ solarFactor })} />
          <Num label="Rw, dB" value={item.acousticRwDb} onChange={(acousticRwDb) => onChange({ acousticRwDb })} />
          <Text label={ru ? 'Воздухопроницаемость' : 'Permeabilitate la aer'} value={item.airPermeabilityClass} onChange={(airPermeabilityClass) => onChange({ airPermeabilityClass })} />
          <Text label={ru ? 'Водонепроницаемость' : 'Etanșeitate la apă'} value={item.watertightnessClass} onChange={(watertightnessClass) => onChange({ watertightnessClass })} />
          <Text label={ru ? 'Сопротивление ветру' : 'Rezistență la vânt'} value={item.windResistanceClass} onChange={(windResistanceClass) => onChange({ windResistanceClass })} />
          <Text label={ru ? 'Порог' : 'Prag'} value={item.thresholdSpec} onChange={(thresholdSpec) => onChange({ thresholdSpec })} />
          <Text label={ru ? 'Замок' : 'Broască'} value={item.lockSpec} onChange={(lockSpec) => onChange({ lockSpec })} />
        </div>
        <ToolkitExtrasBlock title={ru ? 'Опции изделия' : 'Opțiuni produs'}>
          <ToolkitCheckOption checked={item.safetyGlass} onChange={() => onChange({ safetyGlass: !item.safetyGlass })} label={ru ? 'Безопасное стекло' : 'Sticlă de siguranță'} />
          <ToolkitCheckOption checked={item.childSafetyIncluded} onChange={() => onChange({ childSafetyIncluded: !item.childSafetyIncluded })} label={ru ? 'Детская безопасность' : 'Siguranță copii'} />
          <ToolkitCheckOption checked={item.microVentilationIncluded} onChange={() => onChange({ microVentilationIncluded: !item.microVentilationIncluded })} label={ru ? 'Микропроветривание' : 'Microventilare'} />
          <ToolkitCheckOption checked={item.documentsConfirmed} onChange={() => onChange({ documentsConfirmed: !item.documentsConfirmed })} label={ru ? 'Документы изделия подтверждены' : 'Documentele produsului confirmate'} />
        </ToolkitExtrasBlock>
        <div className="facade-fields">
          <Choice label={ru ? 'Источник цены' : 'Sursa prețului'} value={item.priceSource} options={[['unknown', ru ? 'Не указан' : 'Neindicat'], ['supplier_offer', ru ? 'Предложение поставщика' : 'Ofertă furnizor'], ['catalog', ru ? 'Каталог' : 'Catalog'], ['contract', ru ? 'Договор' : 'Contract'], ['estimator', ru ? 'Сметчик' : 'Devizier']]} onChange={(priceSource) => onChange({ priceSource: priceSource as JoineryProduct['priceSource'] })} />
          <Text label={ru ? 'Поставщик' : 'Furnizor'} value={item.supplier} onChange={(supplier) => onChange({ supplier })} />
          <Text label={ru ? 'Дата предложения' : 'Data ofertei'} value={item.quoteDate} onChange={(quoteDate) => onChange({ quoteDate })} />
          <Choice label={ru ? 'Валюта источника' : 'Valuta sursei'} value={item.sourceCurrency} options={['MDL', 'EUR', 'USD', 'RON'].map((value) => [value, value])} onChange={(sourceCurrency) => onChange({ sourceCurrency: sourceCurrency as JoineryProduct['sourceCurrency'] })} />
          <Num label={ru ? 'Цена в валюте источника' : 'Preț în valuta sursei'} value={item.sourceUnitPrice} onChange={(sourceUnitPrice) => onChange({ sourceUnitPrice })} />
          <Num label={ru ? 'Курс к MDL' : 'Curs spre MDL'} value={item.sourceExchangeRate} onChange={(sourceExchangeRate) => onChange({ sourceExchangeRate })} />
          <Text label={ru ? 'Критерий приёмки' : 'Criteriu de recepție'} value={item.acceptanceCriteria} onChange={(acceptanceCriteria) => onChange({ acceptanceCriteria })} />
          <Text label={ru ? 'Примечание' : 'Notă'} value={item.notes} onChange={(notes) => onChange({ notes })} />
        </div>
      </div>
    </article>
  );
}

function WorksStep({ project, locale, onChange }: { project: WindowsDoorsProject; locale: Locale; onChange: (patch: Partial<WindowsDoorsProject>) => void }) {
  const ru = locale === 'ru';
  const updateExtra = (id: string, next: Partial<JoineryExtraItem>) => onChange({ extras: project.extras.map((item) => item.id === id ? { ...item, ...next } : item) });
  return (
    <section>
      <div className="facade-fields">
        <Choice label={ru ? 'Обмер проёмов' : 'Releveu goluri'} value={project.measurementStatus} options={STATUSES.map(([value, ruLabel, roLabel]) => [value, ru ? ruLabel : roLabel])} onChange={(measurementStatus) => onChange({ measurementStatus: measurementStatus as DocumentStatus })} />
        <Choice label={ru ? 'Спецификация изделий' : 'Specificație tâmplărie'} value={project.joinerySpecificationStatus} options={STATUSES.map(([value, ruLabel, roLabel]) => [value, ru ? ruLabel : roLabel])} onChange={(joinerySpecificationStatus) => onChange({ joinerySpecificationStatus: joinerySpecificationStatus as DocumentStatus })} />
        <Choice label={ru ? 'Узел монтажа' : 'Detaliu de montaj'} value={project.installationMethodStatus} options={STATUSES.map(([value, ruLabel, roLabel]) => [value, ru ? ruLabel : roLabel])} onChange={(installationMethodStatus) => onChange({ installationMethodStatus: installationMethodStatus as DocumentStatus })} />
      </div>
      <ToolkitExtrasBlock title={ru ? 'Документы и сдача' : 'Documente și predare'}>
        <ToolkitCheckOption checked={project.materialCertificatesIncluded} onChange={() => onChange({ materialCertificatesIncluded: !project.materialCertificatesIncluded })} label={ru ? 'Сертификаты материалов включены' : 'Certificatele materialelor sunt incluse'} />
        <ToolkitCheckOption checked={project.hiddenWorksRecordsIncluded} onChange={() => onChange({ hiddenWorksRecordsIncluded: !project.hiddenWorksRecordsIncluded })} label={ru ? 'Акты скрытых работ включены' : 'Procesele lucrărilor ascunse sunt incluse'} />
        <ToolkitCheckOption checked={project.photoRecordsIncluded} onChange={() => onChange({ photoRecordsIncluded: !project.photoRecordsIncluded })} label={ru ? 'Фотофиксация включена' : 'Fotofixarea este inclusă'} />
        <ToolkitCheckOption checked={project.handoverIncluded} onChange={() => onChange({ handoverIncluded: !project.handoverIncluded })} label={ru ? 'Сдача и регулировка включены' : 'Predarea și reglajul sunt incluse'} />
      </ToolkitExtrasBlock>
      <div className="electrical-section-title">
        <div><h3>{ru ? 'Сопутствующие работы' : 'Lucrări conexe'}</h3></div>
      </div>
      <div className="plumbing-add-zone joinery-extra-add">
        {(['measurement', 'protection', 'logistics', 'access', 'quality_handover', 'other'] as JoineryExtraPhase[]).map((phase) => (
          <button type="button" key={phase} onClick={() => onChange({ extras: [...project.extras, createJoineryExtra(phase, locale)] })}><Plus size={14} />{extraLabel(phase, ru)}</button>
        ))}
      </div>
      <div className="electrical-lines">
        {project.extras.map((item) => (
          <article className="electrical-line plumbing-route" key={item.id}>
            <header>
              <input aria-label={ru ? 'Название работы' : 'Denumire lucrare'} value={item.name} maxLength={240} onChange={(event) => updateExtra(item.id, { name: event.target.value })} />
              <button type="button" aria-label={ru ? 'Дублировать' : 'Duplică'} onClick={() => onChange({ extras: [...project.extras, { ...item, id: joineryId('joinery-extra'), name: `${item.name} — ${ru ? 'копия' : 'copie'}` }] })}><Copy size={14} /></button>
              <button type="button" aria-label={ru ? 'Удалить' : 'Șterge'} onClick={() => onChange({ extras: project.extras.filter((candidate) => candidate.id !== item.id) })}><Trash2 size={14} /></button>
            </header>
            <div className="facade-fields">
              <Choice label={ru ? 'Раздел' : 'Categorie'} value={item.phase} options={EXTRA_PHASES.map(([value, ruLabel, roLabel]) => [value, ru ? ruLabel : roLabel])} onChange={(phase) => updateExtra(item.id, { phase: phase as JoineryExtraPhase })} />
              <Choice label={ru ? 'Ресурс' : 'Resursă'} value={item.resourceType} options={[['labor', ru ? 'Работа' : 'Manoperă'], ['material', ru ? 'Материал' : 'Material'], ['equipment', ru ? 'Техника' : 'Utilaj'], ['subcontract', ru ? 'Подрядчик' : 'Subcontract']]} onChange={(resourceType) => updateExtra(item.id, { resourceType: resourceType as JoineryExtraItem['resourceType'] })} />
              <Choice label={ru ? 'Единица' : 'Unitate'} value={item.unit} options={EXTRA_UNITS} onChange={(unit) => updateExtra(item.id, { unit: unit as JoineryExtraItem['unit'] })} />
              <Num label={ru ? 'Количество' : 'Cantitate'} value={item.quantity} onChange={(quantity) => updateExtra(item.id, { quantity })} />
              <Text label={ru ? 'Критерий приёмки' : 'Criteriu de recepție'} value={item.acceptanceCriteria} onChange={(acceptanceCriteria) => updateExtra(item.id, { acceptanceCriteria })} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function JoineryReview({ locale, project, result, onJump }: { locale: Locale; project: WindowsDoorsProject; result?: EstimateResult | null; onJump: (section: CompositionSection) => void }) {
  const ru = locale === 'ru';
  const issues = mergeReviewIssues(collectWindowsDoorsIssues(project, ru), result);
  const scenario = ru
    ? ({ new: 'Новые изделия', replacement: 'Замена', repair: 'Ремонт' } as const)[project.workType]
    : ({ new: 'Produse noi', replacement: 'Înlocuire', repair: 'Reparație' } as const)[project.workType];
  return (
    <ToolkitReviewShell>
      <ToolkitReviewSection title={ru ? 'Обзор' : 'Rezumat'}>
        <div className="facade-metrics">
          <span><b>{scenario}</b><small>{project.location || project.title || (ru ? 'Объект' : 'Obiect')}</small></span>
          <span><b>{project.products.length}</b><small>{ru ? 'изделий' : 'produse'}</small></span>
          <span><b>{fmt(windowsDoorsAreaM2(project))}</b><small>m²</small></span>
          <span><b>{project.extras.length}</b><small>{ru ? 'работ' : 'lucrări'}</small></span>
          <span><b>{fmt(windowsDoorsProjectTotal(project))}</b><small>MDL</small></span>
        </div>
        {result && <ToolkitReviewResultMoney locale={locale} result={result} />}
      </ToolkitReviewSection>
      {result && <ToolkitReviewCalculationStages locale={locale} result={result} />}
      <ToolkitReviewSection title={ru ? 'Изделия' : 'Produse'}>
        <div className="facade-table">
          {project.products.map((item) => (
            <div key={item.id} className="facade-line">
              <div className="facade-line-title">
                <strong>{item.name || kindLabel(item.kind, ru)}</strong>
                <small>{kindLabel(item.kind, ru)} · {item.quantity} {ru ? 'шт.' : 'buc.'}{item.kind === 'service' ? '' : ` · ${fmt(joineryArea(item))} m²`}</small>
              </div>
              <span className="facade-line-source">{fmt(joineryTotal(item))} MDL</span>
            </div>
          ))}
          {project.extras.map((item) => (
            <div key={item.id} className="facade-line">
              <div className="facade-line-title"><strong>{item.name}</strong><small>{extraLabel(item.phase, ru)} · {item.quantity}</small></div>
              <span className="facade-line-source">{fmt(joineryExtraTotal(item))} MDL</span>
            </div>
          ))}
          {!project.products.length && !project.extras.length && <p className="plumbing-inline-empty">{ru ? 'Изделий нет.' : 'Nu sunt produse.'}</p>}
        </div>
      </ToolkitReviewSection>
      <ToolkitReviewIssues locale={locale} issues={issues} onJump={onJump} />
    </ToolkitReviewShell>
  );
}

export function WindowsDoorsPricingEditor({ locale, diagnostic, onApplyDiagnostic }: Props) {
  const ru = locale === 'ru';
  const project = getWindowsDoorsProject(diagnostic.windowsDoorsProject, locale);
  const commit = (next: WindowsDoorsProject) => onApplyDiagnostic({ ...diagnostic, windowsDoorsProject: next, enabledWorkModules: [] });
  const entries: EstimatorPriceEntry[] = [];
  const values: Record<string, number> = {};
  const add = (key: string, description: string, unit: string, kind: 'labor' | 'material', value: number) => { entries.push({ key, description, unit, kind }); if (value > 0) values[key] = value; };
  project.products.forEach((item) => {
    const label = item.name || kindLabel(item.kind, ru);
    if (item.supplyIncluded && item.quantity > 0) add(`product:${item.id}:supply`, `${label} — ${ru ? 'изделие' : 'produs'}`, 'buc', 'material', item.productUnitPriceMdl);
    if (item.installationIncluded && item.quantity > 0) add(`product:${item.id}:install`, `${label} — ${ru ? 'монтаж' : 'montaj'}`, 'buc', 'labor', item.installationUnitPriceMdl);
    if (item.installationIncluded && item.installationType !== 'service') {
      if (joinerySealingLength(item) > 0) add(`product:${item.id}:sealing`, `${label} — ${ru ? 'герметизация' : 'etanșare'}`, 'm', 'labor', item.sealingPriceMdlPerM);
      if (item.foamTubes > 0) add(`product:${item.id}:foam`, `${label} — ${ru ? 'монтажная пена' : 'spumă de montaj'}`, 'buc', 'material', item.foamUnitPriceMdl);
      if (item.fixingCount > 0) add(`product:${item.id}:fixing`, `${label} — ${ru ? 'крепёж' : 'fixare'}`, 'buc', 'material', item.fixingUnitPriceMdl);
    }
    if (item.dismantleExisting && item.quantity > 0) add(`product:${item.id}:dismantling`, `${label} — ${ru ? 'демонтаж' : 'demontare'}`, 'buc', 'labor', item.dismantlingUnitPriceMdl);
    if (item.disposalIncluded && item.quantity > 0) add(`product:${item.id}:disposal`, `${label} — ${ru ? 'вывоз' : 'evacuare'}`, 'buc', 'labor', item.disposalUnitPriceMdl);
    if (item.installationIncluded && item.installationType === 'warm' && joineryPerimeter(item) > 0) {
      add(`product:${item.id}:innerTape`, `${label} — ${ru ? 'внутренняя лента' : 'bandă interioară'}`, 'm', 'material', item.warmInnerTapePriceMdlPerM);
      add(`product:${item.id}:outerTape`, `${label} — ${ru ? 'наружная лента' : 'bandă exterioară'}`, 'm', 'material', item.warmOuterTapePriceMdlPerM);
    }
    if (item.interiorSill && joinerySillLength(item) > 0) add(`product:${item.id}:sill`, `${label} — ${ru ? 'подоконник' : 'glaf interior'}`, 'm', 'material', item.interiorSillPriceMdlPerM);
    if (item.exteriorDrip && joineryDripLength(item) > 0) add(`product:${item.id}:drip`, `${label} — ${ru ? 'отлив' : 'glaf exterior'}`, 'm', 'material', item.exteriorDripPriceMdlPerM);
    if (item.slopesIncluded && joinerySlopeArea(item) > 0) add(`product:${item.id}:slopes`, `${label} — ${ru ? 'откосы' : 'pante'}`, 'm2', 'labor', item.slopePriceMdlPerM2);
    if (item.mosquitoNet && (item.mosquitoNetQuantity > 0 || item.quantity > 0)) add(`product:${item.id}:mosquito`, `${label} — ${ru ? 'москитная сетка' : 'plasă contra insectelor'}`, 'buc', 'material', item.mosquitoNetUnitPriceMdl);
  });
  project.extras.filter((item) => item.quantity > 0).forEach((item) => add(`extra:${item.id}`, item.name || '—', joineryPriceUnit(item.unit), item.resourceType === 'material' || item.resourceType === 'equipment' ? 'material' : 'labor', item.unitPriceMdl));
  const apply = (next: Record<string, number>) => commit({
    ...project,
    products: project.products.map((item) => ({
      ...item,
      productUnitPriceMdl: next[`product:${item.id}:supply`] ?? 0,
      installationUnitPriceMdl: next[`product:${item.id}:install`] ?? 0,
      sealingPriceMdlPerM: next[`product:${item.id}:sealing`] ?? 0,
      foamUnitPriceMdl: next[`product:${item.id}:foam`] ?? 0,
      fixingUnitPriceMdl: next[`product:${item.id}:fixing`] ?? 0,
      dismantlingUnitPriceMdl: next[`product:${item.id}:dismantling`] ?? 0,
      disposalUnitPriceMdl: next[`product:${item.id}:disposal`] ?? 0,
      warmInnerTapePriceMdlPerM: next[`product:${item.id}:innerTape`] ?? 0,
      warmOuterTapePriceMdlPerM: next[`product:${item.id}:outerTape`] ?? 0,
      interiorSillPriceMdlPerM: next[`product:${item.id}:sill`] ?? 0,
      exteriorDripPriceMdlPerM: next[`product:${item.id}:drip`] ?? 0,
      slopePriceMdlPerM2: next[`product:${item.id}:slopes`] ?? 0,
      mosquitoNetUnitPriceMdl: next[`product:${item.id}:mosquito`] ?? 0,
    })),
    extras: project.extras.map((item) => ({ ...item, unitPriceMdl: next[`extra:${item.id}`] ?? 0 })),
  });
  return <EstimatorPriceList categorySlug="okna-dveri" locale={locale} entries={entries} values={values} onChange={apply} />;
}

function Choice({ label, value, options, onChange }: { label: string; value: string; options: ReadonlyArray<readonly string[]>; onChange: (value: string) => void }) {
  return <SelectField className="plumbing-toolkit-select" label={label} value={value} options={options.map(([optionValue, optionLabel]) => ({ value: optionValue ?? '', label: optionLabel ?? '' }))} onChange={onChange} />;
}
function Text({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label><span>{label}</span><input value={value} maxLength={240} onChange={(event) => onChange(event.target.value)} /></label>;
}
function Num({ label, value, integer, onChange }: { label: string; value: number; integer?: boolean; onChange: (value: number) => void }) {
  return <label><span>{label}</span><input type="number" min="0" max="100000000" step={integer ? 1 : 0.01} value={value || ''} placeholder="0" onChange={(event) => onChange(integer ? Math.round(parseNumber(event.target.value)) : parseNumber(event.target.value))} /></label>;
}
function parseNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.round(Math.max(0, Math.min(100_000_000, parsed)) * 10000) / 10000 : 0;
}
function fmt(value: number) {
  return new Intl.NumberFormat('ro-MD', { maximumFractionDigits: 2 }).format(value);
}
function kindLabel(kind: JoineryKind, ru: boolean) {
  const row = KINDS.find(([value]) => value === kind);
  return row ? (ru ? row[1] : row[2]) : '—';
}
function extraLabel(phase: JoineryExtraPhase, ru: boolean) {
  const labels: Record<JoineryExtraPhase, [string, string]> = {
    measurement: ['Замер', 'Măsurare'],
    protection: ['Защита помещения', 'Protecție'],
    logistics: ['Доставка', 'Livrare'],
    access: ['Подъём / доступ', 'Ridicare / acces'],
    quality_handover: ['Контроль и сдача', 'Control și predare'],
    other: ['Другое', 'Altele'],
  };
  return labels[phase][ru ? 0 : 1];
}
function joineryPriceUnit(unit: JoineryExtraItem['unit']) {
  return ({ pcs: 'buc', m: 'm', m2: 'm2', hours: 'ore', days: 'zi', trip: 'cursa', set: 'set', lump: 'lot' } as const)[unit];
}
function move<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  if (item === undefined) return items;
  next.splice(to, 0, item);
  return next;
}
