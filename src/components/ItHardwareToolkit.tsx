import { Building2, Copy, FileOutput, Laptop, Package, Plus, Trash2, Wrench } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { sectionReachBlock, type CompositionSection } from '../composition';
import type { EstimateResult, Locale } from '../types';
import {
  appendItDesktopBuildTemplate, appendItLaptopServiceTemplate, appendItNetworkSiteTemplate,
  collectItIssues, createItDevice, createItEquipment, createItServiceWithGuide, equipmentSaleUnit, hasLegacyItHardwareDiagnostic, IT_LABELS,
  IT_SERVICE_GUIDE_MDL, itBarTotals, itCompositionEstimateMismatch, itHasBillableWork, itId, itSectionAdvanceBlock, itServiceLines,
  patchItDeviceIdentity, resolveItProject, stripItHardwareLegacyDiagnostic, itTotals,
  type ItDevice, type ItDeviceType, type ItEquipmentLine, type ItEquipmentType, type ItProject, type ItServiceLine, type ItServiceType,
} from '../it-hardware';
import { SelectField } from './SelectField';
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

const NETWORK_TYPES = new Set<ItEquipmentType>(['router', 'firewall', 'switch', 'access_point', 'controller', 'rack', 'patch_panel', 'network_cable', 'fiber_cable', 'data_outlet', 'patch_cord', 'sfp']);
const GENERAL = 'general';
const ONBOARDING_KEY = 'forma-it-hardware-onboarding-v1';

const STEP_COPY: Array<{ id: CompositionSection; icon: typeof Building2; ru: string; ro: string }> = [
  { id: 1, icon: Building2, ru: 'Объект', ro: 'Obiect' },
  { id: 2, icon: Laptop, ru: 'Устройства', ro: 'Echipamente' },
  { id: 3, icon: Package, ru: 'Комплектация', ro: 'Componente' },
  { id: 4, icon: Wrench, ru: 'Работы', ro: 'Servicii' },
  { id: 5, icon: FileOutput, ru: 'Проверка', ro: 'Verificare' },
];

export function ItHardwareToolkit({ locale, diagnostic, onApplyDiagnostic, section = 1, onSectionChange, result }: Props) {
  const ru = locale === 'ru';
  const labels = IT_LABELS[locale];
  const project = useMemo(() => resolveItProject(diagnostic, locale), [diagnostic, locale]);
  const [selectedId, setSelectedId] = useState('');
  const [serviceTarget, setServiceTarget] = useState(GENERAL);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [sectionBlockMessage, setSectionBlockMessage] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(() => {
    try { return localStorage.getItem(ONBOARDING_KEY) !== '1'; } catch { return true; }
  });
  const legacyMigrated = useMemo(() => hasLegacyItHardwareDiagnostic(diagnostic), [diagnostic]);
  const step = section;
  const selected = project.devices.find((device) => device.id === selectedId) ?? project.devices[0];
  const issues = collectItIssues(project, ru);
  const barTotals = itBarTotals(project, result);
  const totalsMismatch = itCompositionEstimateMismatch(project, result);

  useEffect(() => {
    const needsProject = !diagnostic.itProject || legacyMigrated;
    if (needsProject) {
      onApplyDiagnostic(stripItHardwareLegacyDiagnostic({ ...diagnostic, itProject: project, enabledWorkModules: [] }));
    }
  }, [diagnostic, legacyMigrated, onApplyDiagnostic, project]);
  useEffect(() => {
    if (project.devices.length && !project.devices.some((device) => device.id === selectedId)) setSelectedId(project.devices[0]?.id ?? '');
  }, [project.devices, selectedId]);

  const commit = (next: ItProject) => onApplyDiagnostic(stripItHardwareLegacyDiagnostic({ ...diagnostic, itProject: next, enabledWorkModules: [] }));
  const dismissOnboarding = () => {
    try { localStorage.setItem(ONBOARDING_KEY, '1'); } catch { /* ignore */ }
    setShowOnboarding(false);
  };
  const patch = (value: Partial<ItProject>) => commit({ ...project, ...value });
  const updateDevice = (id: string, next: ItDevice) => patch({ devices: project.devices.map((device) => device.id === id ? next : device) });

  const goToSection = (target: CompositionSection) => {
    if (target === step) return;
    const block = sectionReachBlock(step, target, (current) => itSectionAdvanceBlock(project, current, ru));
    if (block) {
      setSectionBlockMessage(block);
      return;
    }
    setSectionBlockMessage(null);
    onSectionChange?.(target);
  };

  const addDevice = (type: ItDeviceType) => {
    const device = createItDevice(type, locale);
    patch({ devices: [...project.devices, device] });
    setSelectedId(device.id);
  };
  const duplicateDevice = (device: ItDevice) => {
    const copy: ItDevice = {
      ...device,
      id: itId('device'),
      name: `${device.name} · ${ru ? 'копия' : 'copie'}`,
      equipment: device.equipment.map((item) => ({ ...item, id: itId('item') })),
      services: device.services.map((item) => ({ ...item, id: itId('service') })),
    };
    patch({ devices: [...project.devices, copy] });
    setSelectedId(copy.id);
  };

  return (
    <ToolkitSheet className="hardware-sheet">
      <ToolkitTabs
        locale={locale}
        tabs={STEP_COPY}
        step={step}
        issues={issues}
        blockMessage={sectionBlockMessage}
        reachBlock={(target) => sectionReachBlock(step, target, (current) => itSectionAdvanceBlock(project, current, ru))}
        onSelect={goToSection}
        onBlocked={setSectionBlockMessage}
      />
      {step >= 2 && step <= 4 && (
        <>
          <ToolkitTotalsBar>
            <ToolkitTotal value={project.devices.length} label={ru ? 'устройств' : 'echipamente'} />
            <ToolkitTotal value={project.devices.reduce((sum, device) => sum + device.equipment.length, 0)} label={ru ? 'позиций' : 'poziții'} />
            <ToolkitTotal value={itServiceLines(project).length} label={ru ? 'услуг' : 'servicii'} />
            <ToolkitTotal
              value={money(barTotals.source === 'estimate' && barTotals.withVat != null ? barTotals.withVat : barTotals.total)}
              label={barTotals.source === 'estimate' ? (ru ? 'MDL · с НДС' : 'MDL · cu TVA') : 'MDL'}
              accent
            />
          </ToolkitTotalsBar>
          {totalsMismatch != null && (
            <p className="construction-toolkit-note" role="status">
              {ru
                ? `Сумма позиций (${money(barTotals.compositionTotal)} MDL) и расчёт (${money(barTotals.total)} MDL без доп. позиций) расходятся на ${money(Math.abs(totalsMismatch))} MDL. Проверьте цены, доп. строки и резерв на шаге «Условия».`
                : `Suma pozițiilor (${money(barTotals.compositionTotal)} MDL) și calculul (${money(barTotals.total)} MDL) diferă cu ${money(Math.abs(totalsMismatch))} MDL. Verificați prețurile, liniile suplimentare și rezerva la „Condiții”.`}
            </p>
          )}
        </>
      )}
      <article className="facade-card">
        {step === 1 && showOnboarding && (
          <div className="facade-onboarding">
            <strong>{ru ? 'Как собрать IT-смету' : 'Cum compuneți devizul IT'}</strong>
            <ol>
              <li>{ru ? 'Объект: клиент, город, валюта закупки.' : 'Obiect: client, localitate, valuta achiziției.'}</li>
              <li>{ru ? 'Устройства → комплектация (цены поставки) → работы и приёмка.' : 'Echipamente → componente (preț livrare) → servicii și recepție.'}</li>
              <li>{ru ? 'Шаг «Цены» в мастере не нужен — всё указывается здесь. Дальше: условия и итог.' : 'Pasul „Prețuri” nu e necesar — totul se indică aici. Apoi: condiții și total.'}</li>
            </ol>
            <button type="button" onClick={dismissOnboarding}>{ru ? 'Понятно' : 'Am înțeles'}</button>
          </div>
        )}
        {legacyMigrated && step === 1 && (
          <p className="construction-toolkit-note" role="status">
            {ru ? 'Данные из старой формы перенесены в устройство «Позиции из старой формы». Проверьте модели и цены.' : 'Datele din formularul vechi au fost mutate în „Poziții din formularul vechi”. Verificați modelele și prețurile.'}
          </p>
        )}
        {step === 1 && <ObjectStep project={project} locale={locale} onChange={patch} />}
        {step === 2 && (
          <div className="facade-master">
            <div className="facade-template-actions">
              <button type="button" onClick={() => { const next = appendItDesktopBuildTemplate(project, locale); commit(next); setSelectedId(next.devices[next.devices.length - 1]?.id ?? ''); }}>
                <Plus size={14} />{ru ? 'Шаблон: сборка ПК' : 'Șablon: asamblare PC'}
              </button>
              <button type="button" onClick={() => { const next = appendItNetworkSiteTemplate(project, locale); commit(next); setSelectedId(next.devices[next.devices.length - 1]?.id ?? ''); }}>
                <Plus size={14} />{ru ? 'Шаблон: сеть / СКС' : 'Șablon: rețea / cablare'}
              </button>
              <button type="button" onClick={() => { const next = appendItLaptopServiceTemplate(project, locale); commit(next); setSelectedId(next.devices[next.devices.length - 1]?.id ?? ''); }}>
                <Plus size={14} />{ru ? 'Шаблон: сервис ноутбука' : 'Șablon: service laptop'}
              </button>
            </div>
            <aside className="facade-zone-list">
              {project.devices.map((device, index) => (
                <div key={device.id} className={`facade-zone-row ${device.id === selected?.id ? 'active' : ''}`}>
                  <button type="button" onClick={() => setSelectedId(device.id)}>
                    <b>{device.name || '—'}</b>
                    <small>{labels.devices[device.type]}</small>
                  </button>
                  <span>
                    <button type="button" disabled={index === 0} onClick={() => patch({ devices: move(project.devices, index, index - 1) })} aria-label={ru ? 'Выше' : 'Mai sus'}>↑</button>
                    <button type="button" disabled={index === project.devices.length - 1} onClick={() => patch({ devices: move(project.devices, index, index + 1) })} aria-label={ru ? 'Ниже' : 'Mai jos'}>↓</button>
                    <button type="button" onClick={() => duplicateDevice(device)} aria-label={ru ? 'Дублировать' : 'Duplică'}><Copy size={14} /></button>
                    <button type="button" onClick={() => setPendingDelete(device.id)} aria-label={ru ? 'Удалить' : 'Șterge'}><Trash2 size={14} /></button>
                  </span>
                </div>
              ))}
              <div className="plumbing-add-zone">
                {(Object.keys(labels.devices) as ItDeviceType[]).map((type) => (
                  <button type="button" key={type} onClick={() => addDevice(type)}><Plus size={14} />{labels.devices[type]}</button>
                ))}
              </div>
            </aside>
            <div className="facade-zone-editor">
              {selected ? (
                <DeviceEditor device={selected} locale={locale} onChange={(next) => updateDevice(selected.id, next)} />
              ) : (
                <div className="plumbing-empty"><Laptop size={30} /><strong>{ru ? 'Добавьте первое устройство' : 'Adăugați primul echipament'}</strong></div>
              )}
              {pendingDelete && (
                <div className="facade-confirm">
                  <strong>{ru ? `Удалить «${project.devices.find((device) => device.id === pendingDelete)?.name ?? ''}»?` : `Ștergeți „${project.devices.find((device) => device.id === pendingDelete)?.name ?? ''}”?`}</strong>
                  <span>
                    <button type="button" onClick={() => { patch({ devices: project.devices.filter((device) => device.id !== pendingDelete) }); setPendingDelete(null); }}>{ru ? 'Удалить' : 'Șterge'}</button>
                    <button type="button" onClick={() => setPendingDelete(null)}>{ru ? 'Отмена' : 'Anulează'}</button>
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
        {step === 3 && (
          <EquipmentStep project={project} locale={locale} selectedId={selected?.id ?? ''} onSelect={setSelectedId} onChange={updateDevice} />
        )}
        {step === 4 && (
          <WorksStep project={project} locale={locale} target={serviceTarget} onTarget={setServiceTarget} onChange={patch} onDevice={updateDevice} />
        )}
        {step === 5 && <HardwareReview project={project} locale={locale} result={result} ready={itHasBillableWork(project)} onJump={goToSection} />}
      </article>
    </ToolkitSheet>
  );
}

function ObjectStep({ project, locale, onChange }: { project: ItProject; locale: Locale; onChange: (patch: Partial<ItProject>) => void }) {
  const ru = locale === 'ru';
  return (
    <div className="facade-fields">
      <Choice label={ru ? 'Клиент' : 'Client'} value={project.customerType} options={ru ? [['private', 'Физическое лицо'], ['business', 'Компания']] : [['private', 'Persoană fizică'], ['business', 'Companie']]} onChange={(customerType) => onChange({ customerType: customerType as ItProject['customerType'] })} />
      <Choice label={ru ? 'Где выполняется работа' : 'Locul lucrării'} value={project.serviceLocation} options={ru ? [['workshop', 'В сервисе'], ['on_site', 'У клиента'], ['remote', 'Удалённо']] : [['workshop', 'În service'], ['on_site', 'La client'], ['remote', 'La distanță']]} onChange={(serviceLocation) => onChange({ serviceLocation: serviceLocation as ItProject['serviceLocation'] })} />
      <Text label={ru ? 'Населённый пункт' : 'Localitate'} value={project.locality} onChange={(locality) => onChange({ locality })} />
      <Num label={ru ? 'Предложение действительно, дней' : 'Oferta este valabilă, zile'} value={project.quoteValidDays} max={365} integer onChange={(quoteValidDays) => onChange({ quoteValidDays })} />
      <Choice label={ru ? 'Валюта закупки' : 'Valuta de achiziție'} value={project.defaultCurrency} options={['MDL', 'EUR', 'USD', 'RON'].map((value) => [value, value] as const)} onChange={(defaultCurrency) => onChange({ defaultCurrency: defaultCurrency as ItProject['defaultCurrency'], defaultExchangeRate: defaultCurrency === 'MDL' ? 1 : project.defaultExchangeRate })} />
      {project.defaultCurrency !== 'MDL' && <Num label={ru ? `Курс ${project.defaultCurrency} → MDL` : `Curs ${project.defaultCurrency} → MDL`} value={project.defaultExchangeRate} max={10000} step={0.0001} onChange={(defaultExchangeRate) => onChange({ defaultExchangeRate })} />}
    </div>
  );
}

function DeviceEditor({ device, locale, onChange }: { device: ItDevice; locale: Locale; onChange: (device: ItDevice) => void }) {
  const ru = locale === 'ru';
  const labels = IT_LABELS[locale];
  const hasAssembly = device.services.some((service) => ['assembly', 'component_installation'].includes(service.type) && service.quantity > 0);
  const hasRepair = device.services.some((service) => service.type === 'repair' && service.quantity > 0);
  const hasNetwork = device.type === 'network' || device.services.some((service) => service.type === 'network' && service.quantity > 0) || device.equipment.some((item) => NETWORK_TYPES.has(item.type));
  return (
    <>
      <div className="facade-fields">
        <Text label={ru ? 'Название' : 'Denumire'} value={device.name} onChange={(name) => onChange({ ...device, name })} />
        <Choice label={ru ? 'Тип' : 'Tip'} value={device.type} options={(Object.keys(labels.devices) as ItDeviceType[]).map((key) => [key, labels.devices[key]] as const)} onChange={(type) => onChange({ ...device, type: type as ItDeviceType })} />
        <Choice label={ru ? 'Владелец' : 'Proprietar'} value={device.owner} options={ru ? [['client', 'Клиент'], ['provider', 'Исполнитель']] : [['client', 'Client'], ['provider', 'Prestator']]} onChange={(owner) => onChange({ ...device, owner: owner as ItDevice['owner'] })} />
        <Text label={ru ? 'Производитель' : 'Producător'} value={device.brand} onChange={(brand) => onChange(patchItDeviceIdentity(device, { brand }))} />
        <Text label={ru ? 'Модель' : 'Model'} value={device.model} onChange={(model) => onChange(patchItDeviceIdentity(device, { model }))} />
        <Text label={ru ? 'Серийный номер' : 'Număr de serie'} value={device.serial} onChange={(serial) => onChange(patchItDeviceIdentity(device, { serial }))} />
        <Choice label={ru ? 'Лицензия ОС / ПО' : 'Licență OS / software'} value={device.licenseStatus} options={ru ? [['not_applicable', 'Не относится'], ['included', 'Включена'], ['client_license', 'Лицензия клиента'], ['subscription', 'Подписка'], ['not_included', 'Не включена']] : [['not_applicable', 'Nu se aplică'], ['included', 'Inclusă'], ['client_license', 'Licența clientului'], ['subscription', 'Abonament'], ['not_included', 'Nu este inclusă']]} onChange={(licenseStatus) => onChange({ ...device, licenseStatus: licenseStatus as ItDevice['licenseStatus'] })} />
        <label className="facade-span"><span>{ru ? 'Технические примечания' : 'Note tehnice'}</span><textarea value={device.notes} maxLength={500} onChange={(event) => onChange({ ...device, notes: event.target.value })} /></label>
      </div>
      {(hasAssembly || hasRepair || hasNetwork) && (
        <ToolkitExtrasBlock title={ru ? 'Проверки по устройству' : 'Verificări pentru echipament'}>
          {hasAssembly && <ToolkitCheckOption checked={device.compatibilityConfirmed} onChange={() => onChange({ ...device, compatibilityConfirmed: !device.compatibilityConfirmed })} label={ru ? 'Совместимость компонентов проверена' : 'Compatibilitatea componentelor este verificată'} />}
          {hasAssembly && <ToolkitCheckOption checked={device.powerSizingConfirmed} onChange={() => onChange({ ...device, powerSizingConfirmed: !device.powerSizingConfirmed })} label={ru ? 'Питание и охлаждение рассчитаны' : 'Alimentarea și răcirea sunt dimensionate'} />}
          {hasNetwork && <ToolkitCheckOption checked={device.networkTestingConfirmed} onChange={() => onChange({ ...device, networkTestingConfirmed: !device.networkTestingConfirmed })} label={ru ? 'Линии и сеть протестированы' : 'Liniile și rețeaua sunt testate'} />}
          {hasRepair && <ToolkitCheckOption checked={device.repairApproved} onChange={() => onChange({ ...device, repairApproved: !device.repairApproved })} label={ru ? 'Ремонт согласован после диагностики' : 'Reparația este aprobată după diagnosticare'} />}
        </ToolkitExtrasBlock>
      )}
    </>
  );
}

function EquipmentStep({ project, locale, selectedId, onSelect, onChange }: { project: ItProject; locale: Locale; selectedId: string; onSelect: (id: string) => void; onChange: (id: string, device: ItDevice) => void }) {
  const ru = locale === 'ru';
  const labels = IT_LABELS[locale];
  const device = project.devices.find((item) => item.id === selectedId) ?? project.devices[0];
  const add = () => {
    if (!device) return;
    const item = createItEquipment(device.equipment.length ? 'other' : 'whole_device', project);
    const first = device.equipment.length ? item : { ...item, brand: device.brand, model: device.model, serial: device.serial };
    onChange(device.id, { ...device, equipment: [...device.equipment, first] });
  };
  if (!device) return <div className="plumbing-empty"><Package size={30} /><strong>{ru ? 'Сначала добавьте устройство' : 'Adăugați mai întâi un echipament'}</strong></div>;
  return (
    <div className="facade-master">
      <aside className="facade-zone-list">
        {project.devices.map((item) => (
          <div key={item.id} className={`facade-zone-row ${item.id === device.id ? 'active' : ''}`}>
            <button type="button" onClick={() => onSelect(item.id)}>
              <b>{item.name || '—'}</b>
              <small>{item.equipment.length} {ru ? 'поз.' : 'poz.'}</small>
            </button>
          </div>
        ))}
      </aside>
      <div className="facade-zone-editor">
        <div className="electrical-section-title"><h3>{ru ? 'Поставка и компоненты' : 'Livrare și componente'}</h3><button type="button" onClick={add}><Plus size={14} />{ru ? 'Добавить позицию' : 'Adaugă poziție'}</button></div>
        <div className="electrical-lines">
          {device.equipment.map((item) => (
            <EquipmentCard key={item.id} item={item} locale={locale} onChange={(next) => onChange(device.id, { ...device, equipment: device.equipment.map((row) => row.id === item.id ? { ...row, ...next } : row) })} onDelete={() => onChange(device.id, { ...device, equipment: device.equipment.filter((row) => row.id !== item.id) })} />
          ))}
        </div>
        {!device.equipment.length && <p className="plumbing-inline-empty">{ru ? 'Нет поставляемого или клиентского оборудования.' : 'Nu există echipamente furnizate sau ale clientului.'} {labels.devices[device.type]}</p>}
      </div>
    </div>
  );
}

function EquipmentCard({ item, locale, onChange, onDelete }: { item: ItEquipmentLine; locale: Locale; onChange: (patch: Partial<ItEquipmentLine>) => void; onDelete: () => void }) {
  const ru = locale === 'ru';
  const labels = IT_LABELS[locale];
  const sale = equipmentSaleUnit(item);
  const purchaseMdl = item.purchaseUnitPrice * (item.purchaseCurrency === 'MDL' ? 1 : item.exchangeRate);
  return (
    <article className="electrical-line plumbing-route">
      <header>
        <strong>{labels.equipment[item.type]}</strong>
        <button type="button" aria-label={ru ? 'Удалить' : 'Șterge'} onClick={onDelete}><Trash2 size={14} /></button>
      </header>
      <div className="facade-fields">
        <Choice label={ru ? 'Позиция' : 'Poziție'} value={item.type} options={(Object.keys(labels.equipment) as ItEquipmentType[]).map((key) => [key, labels.equipment[key]] as const)} onChange={(type) => onChange({ type: type as ItEquipmentType, unit: type === 'network_cable' || type === 'fiber_cable' ? 'm' : item.unit })} />
        <Text label={ru ? 'Название' : 'Denumire'} value={item.name} onChange={(name) => onChange({ name })} />
        <Text label={ru ? 'Марка' : 'Marcă'} value={item.brand} onChange={(brand) => onChange({ brand })} />
        <Text label={ru ? 'Модель' : 'Model'} value={item.model} onChange={(model) => onChange({ model })} />
        <Choice label={ru ? 'Единица' : 'Unitate'} value={item.unit} options={ru ? [['buc', 'шт.'], ['m', 'м']] : [['buc', 'buc.'], ['m', 'm']]} onChange={(unit) => onChange({ unit: unit as ItEquipmentLine['unit'] })} />
        <Num label={ru ? 'Количество' : 'Cantitate'} value={item.quantity} max={10000} step={0.01} onChange={(quantity) => onChange({ quantity })} />
        <Choice label={ru ? 'Источник' : 'Sursă'} value={item.source} options={ru ? [['provider', 'Поставляет исполнитель'], ['client', 'Предоставляет клиент']] : [['provider', 'Furnizat de prestator'], ['client', 'Furnizat de client']]} onChange={(source) => onChange({ source: source as ItEquipmentLine['source'], condition: source === 'client' ? 'client_owned' : item.condition })} />
        <Choice label={ru ? 'Состояние' : 'Stare'} value={item.condition} options={ru ? [['new', 'Новое'], ['refurbished', 'Восстановленное'], ['used', 'Б/у'], ['client_owned', 'Клиентское']] : [['new', 'Nou'], ['refurbished', 'Recondiționat'], ['used', 'Utilizat'], ['client_owned', 'Al clientului']]} onChange={(condition) => onChange({ condition: condition as ItEquipmentLine['condition'] })} />
        <Text label="SKU" value={item.sku} onChange={(sku) => onChange({ sku })} />
        <Text label={ru ? 'Серийный номер' : 'Număr de serie'} value={item.serial} onChange={(serial) => onChange({ serial })} />
        {item.source === 'provider' && (
          <>
            <Text label={ru ? 'Поставщик' : 'Furnizor'} value={item.supplier} onChange={(supplier) => onChange({ supplier })} />
            <Choice label={ru ? 'Валюта закупки' : 'Valuta achiziției'} value={item.purchaseCurrency} options={['MDL', 'EUR', 'USD', 'RON'].map((value) => [value, value] as const)} onChange={(purchaseCurrency) => onChange({ purchaseCurrency: purchaseCurrency as ItEquipmentLine['purchaseCurrency'], exchangeRate: purchaseCurrency === 'MDL' ? 1 : item.exchangeRate })} />
            <Num label={ru ? 'Закупка за ед.' : 'Achiziție / unitate'} value={item.purchaseUnitPrice} max={100000000} step={0.01} onChange={(purchaseUnitPrice) => onChange({ purchaseUnitPrice })} />
            {item.purchaseCurrency !== 'MDL' && <Num label={ru ? 'Курс в MDL' : 'Curs în MDL'} value={item.exchangeRate} max={10000} step={0.0001} onChange={(exchangeRate) => onChange({ exchangeRate })} />}
            <Choice label={ru ? 'Цена клиенту' : 'Preț client'} value={item.pricingMode} options={ru ? [['markup', 'Закупка + наценка'], ['fixed', 'Фиксированная цена']] : [['markup', 'Achiziție + adaos'], ['fixed', 'Preț fix']]} onChange={(pricingMode) => onChange({ pricingMode: pricingMode as ItEquipmentLine['pricingMode'] })} />
            {item.pricingMode === 'markup'
              ? <Num label={ru ? 'Наценка, %' : 'Adaos, %'} value={item.markupPct} max={500} step={0.1} onChange={(markupPct) => onChange({ markupPct })} />
              : <Num label={ru ? 'Продажа за ед., MDL' : 'Vânzare / unitate, MDL'} value={item.saleUnitPriceMdl} max={100000000} step={0.01} onChange={(saleUnitPriceMdl) => onChange({ saleUnitPriceMdl })} />}
            <Num label={ru ? 'Гарантия, месяцев' : 'Garanție, luni'} value={item.warrantyMonths} max={240} integer onChange={(warrantyMonths) => onChange({ warrantyMonths })} />
          </>
        )}
      </div>
      {item.source === 'provider' && <p className="hardware-sale">{ru ? 'Клиенту' : 'Client'}: {money(sale)} MDL · {ru ? 'Прибыль' : 'Profit'}: {money(sale - purchaseMdl)} MDL</p>}
    </article>
  );
}

function WorksStep({ project, locale, target, onTarget, onChange, onDevice }: { project: ItProject; locale: Locale; target: string; onTarget: (id: string) => void; onChange: (patch: Partial<ItProject>) => void; onDevice: (id: string, device: ItDevice) => void }) {
  const ru = locale === 'ru';
  const active = target === GENERAL ? GENERAL : (project.devices.some((device) => device.id === target) ? target : (project.devices[0]?.id ?? GENERAL));
  const device = project.devices.find((item) => item.id === active);
  const services = device ? device.services : project.generalServices;
  const replace = (next: ItServiceLine[]) => {
    if (device) onDevice(device.id, { ...device, services: next });
    else onChange({ generalServices: next });
  };
  return (
    <>
      <div className="facade-master">
        <aside className="facade-zone-list">
          <div className={`facade-zone-row ${active === GENERAL ? 'active' : ''}`}>
            <button type="button" onClick={() => onTarget(GENERAL)}>
              <b>{ru ? 'Общие услуги' : 'Servicii generale'}</b>
              <small>{project.generalServices.length} {ru ? 'поз.' : 'poz.'}</small>
            </button>
          </div>
          {project.devices.map((item) => (
            <div key={item.id} className={`facade-zone-row ${item.id === active ? 'active' : ''}`}>
              <button type="button" onClick={() => onTarget(item.id)}>
                <b>{item.name || '—'}</b>
                <small>{item.services.length} {ru ? 'услуг' : 'servicii'}</small>
              </button>
            </div>
          ))}
        </aside>
        <div className="facade-zone-editor">
          <div className="electrical-section-title">
            <h3>{device ? (ru ? 'Работы по устройству' : 'Servicii pentru echipament') : (ru ? 'Общие услуги и логистика' : 'Servicii generale și logistică')}</h3>
            <button type="button" onClick={() => replace([...services, createItServiceWithGuide('diagnostic', project.serviceLocation)])}><Plus size={14} />{ru ? 'Добавить услугу' : 'Adaugă serviciu'}</button>
          </div>
          <p className="plumbing-inline-empty">{ru ? 'Ориентиры цен — типичный рынок MD; измените под ваш сервис.' : 'Orientările de preț reflectă piața din MD; ajustați-le pentru serviciul dvs.'}</p>
          <div className="facade-template-actions">
            {(device
              ? ([['diagnostic', ru ? 'Диагностика' : 'Diagnostic'], ['assembly', ru ? 'Сборка' : 'Asamblare'], ['os_install', ru ? 'Установка ОС' : 'Instalare OS'], ['data_migration', ru ? 'Перенос данных' : 'Migrare date'], ['network', ru ? 'Настройка сети' : 'Configurare rețea'], ['repair', ru ? 'Ремонт' : 'Reparație']] as const)
              : ([['onsite', ru ? 'Выезд' : 'Deplasare'], ['delivery', ru ? 'Доставка' : 'Livrare'], ['diagnostic', ru ? 'Диагностика' : 'Diagnostic']] as const)
            ).map(([type, label]) => (
              <button type="button" key={type} onClick={() => replace([...services, createItServiceWithGuide(type as ItServiceType, project.serviceLocation)])}>{label}</button>
            ))}
          </div>
          <div className="electrical-lines">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} locale={locale} onChange={(next) => replace(services.map((row) => row.id === service.id ? { ...row, ...next } : row))} onDelete={() => replace(services.filter((row) => row.id !== service.id))} />
            ))}
          </div>
          {!services.length && <p className="plumbing-inline-empty">{ru ? 'Услуги ещё не добавлены.' : 'Nu au fost adăugate servicii.'}</p>}
        </div>
      </div>
      <div className="facade-fields hardware-handover">
        <Choice label={ru ? 'Резервная копия' : 'Copie de rezervă'} value={project.backupStatus} options={ru ? [['not_confirmed', 'Не подтверждено'], ['confirmed', 'Подтверждена'], ['customer_responsibility', 'Ответственность клиента'], ['not_required', 'Не требуется']] : [['not_confirmed', 'Neconfirmată'], ['confirmed', 'Confirmată'], ['customer_responsibility', 'Responsabilitatea clientului'], ['not_required', 'Nu este necesară']]} onChange={(backupStatus) => onChange({ backupStatus: backupStatus as ItProject['backupStatus'] })} />
        <Num label={ru ? 'Хранить временную копию, дней' : 'Păstrarea copiei temporare, zile'} value={project.dataRetentionDays} max={3650} integer onChange={(dataRetentionDays) => onChange({ dataRetentionDays })} />
      </div>
      <ToolkitExtrasBlock title={ru ? 'Данные и передача' : 'Date și predare'}>
        <ToolkitCheckOption checked={project.dataAccessAuthorized} onChange={() => onChange({ dataAccessAuthorized: !project.dataAccessAuthorized })} label={ru ? 'Клиент разрешил доступ к устройству и данным' : 'Clientul a autorizat accesul la echipament și date'} />
        <ToolkitCheckOption checked={project.deleteTemporaryData} onChange={() => onChange({ deleteTemporaryData: !project.deleteTemporaryData })} label={ru ? 'Удалить временные данные после завершения' : 'Șterge datele temporare după finalizare'} />
        <ToolkitCheckOption checked={project.serialsRecorded} onChange={() => onChange({ serialsRecorded: !project.serialsRecorded })} label={ru ? 'Серийные номера зафиксированы' : 'Numerele de serie sunt înregistrate'} />
        <ToolkitCheckOption checked={project.functionalTestCompleted} onChange={() => onChange({ functionalTestCompleted: !project.functionalTestCompleted })} label={ru ? 'Функциональный тест выполнен' : 'Testul funcțional este finalizat'} />
        <ToolkitCheckOption checked={project.licensesDelivered} onChange={() => onChange({ licensesDelivered: !project.licensesDelivered })} label={ru ? 'Лицензии переданы клиенту' : 'Licențele au fost predate clientului'} />
        <ToolkitCheckOption checked={project.warrantyDocumentsDelivered} onChange={() => onChange({ warrantyDocumentsDelivered: !project.warrantyDocumentsDelivered })} label={ru ? 'Гарантийные документы переданы' : 'Documentele de garanție au fost predate'} />
        <ToolkitCheckOption checked={project.credentialsTransferredSeparately} onChange={() => onChange({ credentialsTransferredSeparately: !project.credentialsTransferredSeparately })} label={ru ? 'Учётные данные переданы отдельно' : 'Datele de autentificare au fost predate separat'} />
        <ToolkitCheckOption checked={project.acceptanceConfirmed} onChange={() => onChange({ acceptanceConfirmed: !project.acceptanceConfirmed })} label={ru ? 'Клиент подтвердил приёмку' : 'Clientul a confirmat recepția'} />
      </ToolkitExtrasBlock>
    </>
  );
}

function ServiceCard({ service, locale, onChange, onDelete }: { service: ItServiceLine; locale: Locale; onChange: (patch: Partial<ItServiceLine>) => void; onDelete: () => void }) {
  const ru = locale === 'ru';
  const labels = IT_LABELS[locale];
  return (
    <article className="electrical-line plumbing-route">
      <header>
        <strong>{service.description || labels.services[service.type]}</strong>
        <button type="button" aria-label={ru ? 'Удалить' : 'Șterge'} onClick={onDelete}><Trash2 size={14} /></button>
      </header>
      <div className="facade-fields">
        <Choice label={ru ? 'Услуга' : 'Serviciu'} value={service.type} options={(Object.keys(labels.services) as ItServiceType[]).map((key) => [key, labels.services[key]] as const)} onChange={(type) => {
          const nextType = type as ItServiceType;
          onChange({
            type: nextType,
            unit: nextType === 'onsite' ? 'ore' : (service.unit === 'ore' && nextType !== 'onsite' ? 'buc' : service.unit),
            unitPriceMdl: service.unitPriceMdl > 0 ? service.unitPriceMdl : IT_SERVICE_GUIDE_MDL[nextType],
          });
        }} />
        <Text label={ru ? 'Уточнение' : 'Detalii'} value={service.description} onChange={(description) => onChange({ description })} />
        <Choice label={ru ? 'Единица' : 'Unitate'} value={service.unit} options={ru ? [['buc', 'шт.'], ['ore', 'часы'], ['MDL', 'фиксированно']] : [['buc', 'buc.'], ['ore', 'ore'], ['MDL', 'sumă fixă']]} onChange={(unit) => onChange({ unit: unit as ItServiceLine['unit'], quantity: unit === 'MDL' ? 1 : service.quantity })} />
        <Num label={ru ? 'Количество' : 'Cantitate'} value={service.quantity} max={1000000} step={0.25} onChange={(quantity) => onChange({ quantity })} />
        <Num label={ru ? 'Цена за ед., MDL' : 'Preț unitar, MDL'} value={service.unitPriceMdl} max={100000000} step={0.01} onChange={(unitPriceMdl) => onChange({ unitPriceMdl })} />
      </div>
      <p className="hardware-sale">
        {ru ? 'Сумма' : 'Total'}: {money(service.quantity * service.unitPriceMdl)} MDL
        {IT_SERVICE_GUIDE_MDL[service.type] > 0 && (
          <small>{ru ? ` · ориентир ${money(IT_SERVICE_GUIDE_MDL[service.type])}` : ` · orientare ${money(IT_SERVICE_GUIDE_MDL[service.type])}`}</small>
        )}
      </p>
    </article>
  );
}

function HardwareReview({ project, locale, result, ready, onJump }: { project: ItProject; locale: Locale; result?: EstimateResult | null; ready: boolean; onJump: (section: CompositionSection) => void }) {
  const ru = locale === 'ru';
  const labels = IT_LABELS[locale];
  const issues = mergeReviewIssues(collectItIssues(project, ru), result);
  const totals = itTotals(project);
  const mismatch = itCompositionEstimateMismatch(project, result);
  const place = ru
    ? ({ workshop: 'В сервисе', on_site: 'У клиента', remote: 'Удалённо' } as const)[project.serviceLocation]
    : ({ workshop: 'În service', on_site: 'La client', remote: 'La distanță' } as const)[project.serviceLocation];
  return (
    <ToolkitReviewShell>
      <ToolkitReviewSection title={ru ? 'Обзор' : 'Rezumat'}>
        <div className="facade-metrics">
          <span><b>{place}</b><small>{project.locality || (ru ? 'Объект' : 'Obiect')}</small></span>
          <span><b>{project.devices.length}</b><small>{ru ? 'устройств' : 'echipamente'}</small></span>
          <span><b>{project.devices.reduce((sum, device) => sum + device.equipment.length, 0)}</b><small>{ru ? 'позиций' : 'poziții'}</small></span>
          <span><b>{itServiceLines(project).length}</b><small>{ru ? 'услуг' : 'servicii'}</small></span>
          <span><b>{money(totals.total)}</b><small>MDL</small></span>
        </div>
        {result && ready && <ToolkitReviewResultMoney locale={locale} result={result} />}
        {project.customerType === 'business' && (
          <p className="plumbing-inline-empty">
            {ru ? 'Для компании на шаге «Условия» обычно указывают НДС 20% — итог с НДС показан в блоке расчёта.' : 'Pentru companie, la „Condiții” se indică de obicei TVA 20% — totalul cu TVA apare în blocul de calcul.'}
          </p>
        )}
        {mismatch != null && (
          <p className="construction-toolkit-note" role="status">
            {ru
              ? `Расхождение состав/API: ${money(Math.abs(mismatch))} MDL. Проверьте доп. позиции, резерв и незаполненные цены.`
              : `Diferență compoziție/API: ${money(Math.abs(mismatch))} MDL. Verificați pozițiile suplimentare, rezerva și prețurile goale.`}
          </p>
        )}
      </ToolkitReviewSection>
      {result && ready && <ToolkitReviewCalculationStages locale={locale} result={result} />}
      <ToolkitReviewSection title={ru ? 'Состав' : 'Componență'}>
        <div className="facade-table">
          {project.devices.map((device) => (
            <div key={device.id} className="facade-line">
              <div className="facade-line-title">
                <strong>{device.name || labels.devices[device.type]}</strong>
                <small>{labels.devices[device.type]} · {device.equipment.length} {ru ? 'поз.' : 'poz.'} · {device.services.length} {ru ? 'услуг' : 'servicii'}</small>
              </div>
              <span className="facade-line-source">{money(itTotals({ ...project, devices: [device], generalServices: [] }).total)} MDL</span>
            </div>
          ))}
          {project.generalServices.map((service) => (
            <div key={service.id} className="facade-line">
              <div className="facade-line-title"><strong>{service.description || labels.services[service.type]}</strong><small>{labels.services[service.type]}</small></div>
              <span className="facade-line-source">{money(service.quantity * service.unitPriceMdl)} MDL</span>
            </div>
          ))}
          {!project.devices.length && !project.generalServices.length && <p className="plumbing-inline-empty">{ru ? 'Позиций нет.' : 'Nu sunt poziții.'}</p>}
        </div>
      </ToolkitReviewSection>
      <ToolkitReviewIssues locale={locale} issues={issues} onJump={onJump} />
    </ToolkitReviewShell>
  );
}

function Choice({ label, value, options, onChange }: { label: string; value: string; options: ReadonlyArray<readonly [string, string]>; onChange: (value: string) => void }) {
  return <SelectField className="plumbing-toolkit-select" label={label} value={value} options={options.map(([optionValue, optionLabel]) => ({ value: optionValue, label: optionLabel }))} onChange={onChange} />;
}
function Text({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label><span>{label}</span><input value={value} maxLength={160} onChange={(event) => onChange(event.target.value)} /></label>;
}
function Num({ label, value, max, step = 1, integer, onChange }: { label: string; value: number; max: number; step?: number; integer?: boolean; onChange: (value: number) => void }) {
  return <label><span>{label}</span><input type="number" min="0" max={max} step={integer ? 1 : step} value={value || ''} placeholder="0" onChange={(event) => { const next = bound(event.target.value, max); onChange(integer ? Math.round(next) : next); }} /></label>;
}
function bound(raw: string, max: number): number {
  const value = Number(raw);
  return Number.isFinite(value) ? Math.round(Math.max(0, Math.min(max, value)) * 10000) / 10000 : 0;
}
function money(value: number): string {
  return new Intl.NumberFormat('ro-MD', { maximumFractionDigits: 2 }).format(value);
}
function move<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  if (item === undefined) return items;
  next.splice(to, 0, item);
  return next;
}
