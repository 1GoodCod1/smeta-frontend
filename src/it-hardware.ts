import type { EstimateResult, Locale } from './types';

export type ItDeviceType = 'desktop' | 'laptop' | 'workstation' | 'server' | 'nas' | 'network' | 'monitor' | 'printer' | 'mobile' | 'other';
export type ItEquipmentType = 'whole_device' | 'cpu' | 'motherboard' | 'ram' | 'gpu' | 'nvme' | 'sata_ssd' | 'hdd' | 'psu' | 'case' | 'cooling' | 'monitor' | 'peripheral' | 'printer' | 'ups' | 'router' | 'firewall' | 'switch' | 'access_point' | 'controller' | 'rack' | 'patch_panel' | 'network_cable' | 'fiber_cable' | 'data_outlet' | 'patch_cord' | 'sfp' | 'license' | 'other';
export type ItServiceType = 'diagnostic' | 'assembly' | 'component_installation' | 'configuration' | 'bios' | 'testing' | 'os_install' | 'drivers' | 'data_migration' | 'backup' | 'repair' | 'maintenance' | 'data_recovery' | 'network' | 'onsite' | 'delivery' | 'data_wipe' | 'recycling' | 'other';
export type ItCurrency = 'MDL' | 'EUR' | 'USD' | 'RON';
export type ItEquipmentLine = { id: string; type: ItEquipmentType; name: string; brand: string; model: string; sku: string; serial: string; source: 'provider' | 'client'; condition: 'new' | 'refurbished' | 'used' | 'client_owned'; unit: 'buc' | 'm'; quantity: number; supplier: string; purchaseCurrency: ItCurrency; purchaseUnitPrice: number; exchangeRate: number; pricingMode: 'markup' | 'fixed'; markupPct: number; saleUnitPriceMdl: number; warrantyMonths: number };
export type ItServiceLine = { id: string; type: ItServiceType; description: string; unit: 'buc' | 'ore' | 'MDL'; quantity: number; unitPriceMdl: number };
export type ItDevice = { id: string; name: string; type: ItDeviceType; owner: 'provider' | 'client'; brand: string; model: string; serial: string; notes: string; licenseStatus: 'not_applicable' | 'included' | 'client_license' | 'subscription' | 'not_included'; compatibilityConfirmed: boolean; powerSizingConfirmed: boolean; networkTestingConfirmed: boolean; repairApproved: boolean; equipment: ItEquipmentLine[]; services: ItServiceLine[] };
export type ItProject = { version: 1; customerType: 'private' | 'business'; serviceLocation: 'workshop' | 'on_site' | 'remote'; locality: string; quoteValidDays: number; defaultCurrency: ItCurrency; defaultExchangeRate: number; dataAccessAuthorized: boolean; backupStatus: 'confirmed' | 'not_required' | 'customer_responsibility' | 'not_confirmed'; dataRetentionDays: number; deleteTemporaryData: boolean; credentialsTransferredSeparately: boolean; serialsRecorded: boolean; functionalTestCompleted: boolean; licensesDelivered: boolean; warrantyDocumentsDelivered: boolean; acceptanceConfirmed: boolean; devices: ItDevice[]; generalServices: ItServiceLine[] };

export const IT_LABELS = {
  ru: {
    devices: { desktop: 'Настольный ПК', laptop: 'Ноутбук', workstation: 'Рабочая станция', server: 'Сервер', nas: 'NAS / хранилище', network: 'Сетевое устройство', monitor: 'Монитор', printer: 'Принтер / МФУ', mobile: 'Телефон / планшет', other: 'Другое устройство' },
    equipment: { whole_device: 'Готовое устройство', cpu: 'Процессор', motherboard: 'Материнская плата', ram: 'Оперативная память', gpu: 'Видеокарта', nvme: 'SSD NVMe', sata_ssd: 'SSD SATA', hdd: 'Жёсткий диск', psu: 'Блок питания', case: 'Корпус', cooling: 'Охлаждение', monitor: 'Монитор', peripheral: 'Периферия', printer: 'Принтер / МФУ', ups: 'UPS', router: 'Роутер', firewall: 'Межсетевой экран', switch: 'Коммутатор', access_point: 'Точка доступа Wi-Fi', controller: 'Контроллер', rack: 'Шкаф / стойка', patch_panel: 'Патч-панель', network_cable: 'Сетевой кабель', fiber_cable: 'Оптический кабель', data_outlet: 'Информационная розетка', patch_cord: 'Патч-корд', sfp: 'SFP-модуль', license: 'Лицензия', other: 'Другая позиция' },
    services: { diagnostic: 'Диагностика', assembly: 'Сборка', component_installation: 'Установка компонента', configuration: 'Настройка', bios: 'BIOS / UEFI', testing: 'Тестирование', os_install: 'Установка ОС', drivers: 'Драйверы и обновления', data_migration: 'Перенос данных', backup: 'Настройка backup', repair: 'Ремонт', maintenance: 'Обслуживание', data_recovery: 'Восстановление данных', network: 'Настройка сети', onsite: 'Выезд', delivery: 'Доставка', data_wipe: 'Удаление данных', recycling: 'Передача на переработку', other: 'Другая услуга' },
  },
  ro: {
    devices: { desktop: 'PC desktop', laptop: 'Laptop', workstation: 'Stație de lucru', server: 'Server', nas: 'NAS / stocare', network: 'Echipament de rețea', monitor: 'Monitor', printer: 'Imprimantă / MFP', mobile: 'Telefon / tabletă', other: 'Alt echipament' },
    equipment: { whole_device: 'Echipament complet', cpu: 'Procesor', motherboard: 'Placă de bază', ram: 'Memorie RAM', gpu: 'Placă video', nvme: 'SSD NVMe', sata_ssd: 'SSD SATA', hdd: 'Hard disk', psu: 'Sursă de alimentare', case: 'Carcasă', cooling: 'Răcire', monitor: 'Monitor', peripheral: 'Periferic', printer: 'Imprimantă / MFP', ups: 'UPS', router: 'Router', firewall: 'Firewall', switch: 'Switch', access_point: 'Punct de acces Wi-Fi', controller: 'Controller', rack: 'Rack / dulap', patch_panel: 'Patch panel', network_cable: 'Cablu de rețea', fiber_cable: 'Cablu optic', data_outlet: 'Priză de date', patch_cord: 'Patch cord', sfp: 'Modul SFP', license: 'Licență', other: 'Altă poziție' },
    services: { diagnostic: 'Diagnosticare', assembly: 'Asamblare', component_installation: 'Montaj componentă', configuration: 'Configurare', bios: 'BIOS / UEFI', testing: 'Testare', os_install: 'Instalare OS', drivers: 'Drivere și actualizări', data_migration: 'Migrare date', backup: 'Configurare backup', repair: 'Reparație', maintenance: 'Mentenanță', data_recovery: 'Recuperare date', network: 'Configurare rețea', onsite: 'Deplasare', delivery: 'Livrare', data_wipe: 'Ștergere date', recycling: 'Predare la reciclare', other: 'Alt serviciu' },
  },
} as const;

export function itId(prefix: string): string { if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `${prefix}-${crypto.randomUUID()}`; return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`; }
export function createItProject(): ItProject { return { version: 1, customerType: 'private', serviceLocation: 'workshop', locality: 'Chișinău', quoteValidDays: 7, defaultCurrency: 'MDL', defaultExchangeRate: 1, dataAccessAuthorized: false, backupStatus: 'not_confirmed', dataRetentionDays: 0, deleteTemporaryData: true, credentialsTransferredSeparately: false, serialsRecorded: false, functionalTestCompleted: false, licensesDelivered: false, warrantyDocumentsDelivered: false, acceptanceConfirmed: false, devices: [], generalServices: [] }; }
export function createItEquipment(type: ItEquipmentType, project: ItProject): ItEquipmentLine { return { id: itId('item'), type, name: '', brand: '', model: '', sku: '', serial: '', source: 'provider', condition: 'new', unit: type === 'network_cable' || type === 'fiber_cable' ? 'm' : 'buc', quantity: 1, supplier: '', purchaseCurrency: project.defaultCurrency, purchaseUnitPrice: 0, exchangeRate: project.defaultCurrency === 'MDL' ? 1 : project.defaultExchangeRate, pricingMode: 'markup', markupPct: 20, saleUnitPriceMdl: 0, warrantyMonths: 24 }; }
/** Orientative labor rates for Chișinău / Moldova (MDL), editable by the estimator. */
export const IT_SERVICE_GUIDE_MDL: Record<ItServiceType, number> = {
  diagnostic: 250,
  assembly: 650,
  component_installation: 180,
  configuration: 220,
  bios: 180,
  testing: 150,
  os_install: 280,
  drivers: 150,
  data_migration: 450,
  backup: 280,
  repair: 350,
  maintenance: 220,
  data_recovery: 900,
  network: 550,
  onsite: 280,
  delivery: 180,
  data_wipe: 250,
  recycling: 120,
  other: 0,
};

export function createItService(type: ItServiceType, unitPriceMdl?: number): ItServiceLine {
  const price = unitPriceMdl ?? IT_SERVICE_GUIDE_MDL[type];
  return { id: itId('service'), type, description: '', unit: type === 'onsite' ? 'ore' : 'buc', quantity: 1, unitPriceMdl: price };
}

export function createItServiceWithGuide(type: ItServiceType, location: ItProject['serviceLocation'] = 'workshop'): ItServiceLine {
  let price = IT_SERVICE_GUIDE_MDL[type];
  if (type === 'onsite' && location === 'on_site') price = 320;
  return createItService(type, price);
}
export function createItDevice(type: ItDeviceType, locale: Locale): ItDevice { return { id: itId('device'), name: IT_LABELS[locale].devices[type], type, owner: 'client', brand: '', model: '', serial: '', notes: '', licenseStatus: 'not_applicable', compatibilityConfirmed: false, powerSizingConfirmed: false, networkTestingConfirmed: false, repairApproved: false, equipment: [], services: [] }; }
export function equipmentSaleUnit(item: ItEquipmentLine): number { if (item.source === 'client') return 0; if (item.pricingMode === 'fixed') return item.saleUnitPriceMdl; const rate = item.purchaseCurrency === 'MDL' ? 1 : item.exchangeRate; return Math.round(item.purchaseUnitPrice * rate * (1 + item.markupPct / 100) * 100) / 100; }
export function getItProject(value: unknown, locale: Locale = 'ru'): ItProject {
  const fallback = createItProject();
  if (!value || typeof value !== 'object' || Array.isArray(value) || (value as { version?: number }).version !== 1) return fallback;
  const source = value as Partial<ItProject>;
  const shallow = { ...fallback, ...source, version: 1 as const, devices: [], generalServices: [] };
  const deviceTypes = new Set(Object.keys(IT_LABELS.ru.devices));
  const equipmentTypes = new Set(Object.keys(IT_LABELS.ru.equipment));
  const serviceTypes = new Set(Object.keys(IT_LABELS.ru.services));
  const devices = Array.isArray(source.devices) ? source.devices.flatMap((raw, index) => {
    if (!raw || typeof raw !== 'object') return [];
    const partial = raw as Partial<ItDevice>; const type = deviceTypes.has(String(partial.type)) ? partial.type as ItDeviceType : 'other';
    const base = createItDevice(type, locale);
    const equipment = Array.isArray(partial.equipment) ? partial.equipment.flatMap((rawItem) => {
      if (!rawItem || typeof rawItem !== 'object') return [];
      const item = rawItem as Partial<ItEquipmentLine>; const itemType = equipmentTypes.has(String(item.type)) ? item.type as ItEquipmentType : 'other';
      return [{ ...createItEquipment(itemType, shallow), ...item, id: typeof item.id === 'string' ? item.id : itId('item'), type: itemType }];
    }) : [];
    const services = Array.isArray(partial.services) ? partial.services.flatMap((rawService) => {
      if (!rawService || typeof rawService !== 'object') return [];
      const service = rawService as Partial<ItServiceLine>; const serviceType = serviceTypes.has(String(service.type)) ? service.type as ItServiceType : 'other';
      return [{ ...createItService(serviceType), ...service, id: typeof service.id === 'string' ? service.id : itId('service'), type: serviceType }];
    }) : [];
    return [{ ...base, ...partial, id: typeof partial.id === 'string' ? partial.id : itId('device'), name: partial.name || `${locale === 'ru' ? 'Устройство' : 'Echipament'} ${index + 1}`, type, equipment, services }];
  }) : [];
  const generalServices = Array.isArray(source.generalServices) ? source.generalServices.flatMap((rawService) => {
    if (!rawService || typeof rawService !== 'object') return [];
    const service = rawService as Partial<ItServiceLine>; const serviceType = serviceTypes.has(String(service.type)) ? service.type as ItServiceType : 'other';
    return [{ ...createItService(serviceType), ...service, id: typeof service.id === 'string' ? service.id : itId('service'), type: serviceType }];
  }) : [];
  return { ...shallow, devices, generalServices };
}
export function itModules(project: ItProject): string[] { const modules = new Set<string>(); if (project.devices.some((device) => device.equipment.some((item) => item.source === 'provider' && item.quantity > 0))) modules.add('equipment_catalog'); const map: Record<ItServiceType,string> = { diagnostic:'diagnostic_hw', assembly:'assembly', component_installation:'component_installation', configuration:'firmware_testing', bios:'firmware_testing', testing:'firmware_testing', os_install:'software', drivers:'software', data_migration:'software', backup:'software', repair:'repair', maintenance:'maintenance', data_recovery:'data_recovery', network:'network_equipment', onsite:'logistics', delivery:'logistics', data_wipe:'software', recycling:'logistics', other:'repair' }; for (const service of [...project.devices.flatMap((device) => device.services), ...project.generalServices]) if (service.quantity > 0) modules.add(map[service.type]); return [...modules]; }
export function itTotals(project: ItProject) { const equipment = project.devices.flatMap((device) => device.equipment).reduce((sum, item) => sum + item.quantity * equipmentSaleUnit(item), 0); const services = [...project.devices.flatMap((device) => device.services), ...project.generalServices].reduce((sum, item) => sum + item.quantity * item.unitPriceMdl, 0); return { equipment: Math.round(equipment * 100) / 100, services: Math.round(services * 100) / 100, total: Math.round((equipment + services) * 100) / 100 }; }

export function itTotalsFromResult(result?: EstimateResult | null) {
  if (!result?.totals) return null;
  const subtotal = Math.round((result.totals.materialTotal + result.totals.laborTotal) * 100) / 100;
  if (subtotal <= 0 && result.totals.grandTotal <= 0) return null;
  return {
    equipment: result.totals.materialTotal,
    services: result.totals.laborTotal,
    total: subtotal,
    withVat: result.totals.grandTotalWithVat,
  };
}

/** Totals strip: composition preview vs last API calculation. */
export function itBarTotals(project: ItProject, result?: EstimateResult | null) {
  const local = itTotals(project);
  const fromResult = itTotalsFromResult(result);
  if (fromResult) {
    const hasEstimateMoney = fromResult.total > 0 || fromResult.equipment > 0 || fromResult.services > 0;
    if (hasEstimateMoney) {
      return { ...local, ...fromResult, compositionTotal: local.total, source: 'estimate' as const };
    }
  }
  return { ...local, compositionTotal: local.total, source: 'composition' as const };
}

/** Non-null when local line sum and API subtotal diverge (custom lines, reserve, incomplete prices). */
export function itCompositionEstimateMismatch(project: ItProject, result?: EstimateResult | null): number | null {
  const local = itTotals(project).total;
  const fromResult = itTotalsFromResult(result);
  if (!fromResult || local <= 0 || fromResult.total <= 0) return null;
  const delta = Math.round((local - fromResult.total) * 100) / 100;
  return Math.abs(delta) > 0.5 ? delta : null;
}

export function patchItDeviceIdentity(device: ItDevice, patch: Partial<Pick<ItDevice, 'brand' | 'model' | 'serial'>>): ItDevice {
  const next = { ...device, ...patch };
  const target = next.equipment.find((item) => item.type === 'whole_device') ?? next.equipment[0];
  if (!target) return next;
  return {
    ...next,
    equipment: next.equipment.map((item) => (item.id === target.id
      ? {
          ...item,
          brand: patch.brand !== undefined ? patch.brand : item.brand,
          model: patch.model !== undefined ? patch.model : item.model,
          serial: patch.serial !== undefined ? patch.serial : item.serial,
        }
      : item)),
  };
}

export function itServiceLines(project: ItProject): ItServiceLine[] {
  return [...project.devices.flatMap((device) => device.services), ...project.generalServices];
}

export function itHasBillableWork(project: ItProject): boolean {
  const sold = project.devices.some((device) => device.equipment.some((item) => item.source === 'provider' && item.quantity > 0));
  const labor = itServiceLines(project).some((item) => item.quantity > 0);
  return sold || labor;
}

export type ItIssue = { level: 'critical' | 'warning'; step: 1 | 2 | 3 | 4 | 5; text: string };

const NETWORK_EQUIPMENT_TYPES = new Set<ItEquipmentType>(['router', 'firewall', 'switch', 'access_point', 'controller', 'rack', 'patch_panel', 'network_cable', 'fiber_cable', 'data_outlet', 'patch_cord', 'sfp']);

export const IT_HARDWARE_LEGACY_DIAGNOSTIC_KEYS = [
  'desktopDiagnosticCount', 'laptopDiagnosticCount', 'serverDiagnosticCount', 'peripheralDiagnosticCount',
  'cpuCount', 'motherboardCount', 'ramModuleCount', 'gpuCount', 'nvmeSsdCount', 'sataSsdCount', 'hddCount', 'externalDriveCount',
  'psuCount', 'caseCount', 'cpuCoolerCount', 'caseFanCount', 'thermalPasteCount',
  'monitorCount', 'keyboardMouseSetCount', 'printerCount', 'upsCount', 'routerCount', 'switchCount', 'accessPointCount', 'networkAdapterCount',
  'desktopAssemblyCount', 'workstationAssemblyCount', 'cpuInstallCount', 'motherboardInstallCount', 'ramInstallCount', 'gpuInstallCount', 'storageInstallCount', 'psuInstallCount', 'coolingInstallCount',
  'simpleRepairCount', 'boardRepairCount', 'complexRepairCount', 'desktopCleaningCount', 'laptopCleaningCount', 'serverCleaningCount',
  'biosUpdateCount', 'stressTestCount', 'osInstallCount', 'driverSetupCount', 'dataMigrationCount', 'backupSetupCount',
  'logicRecoveryCount', 'damagedDriveRecoveryCount', 'labRecoveryCount',
  'replacementPartsCost', 'softwareLicensesCost', 'itEquipmentLogisticsCost',
] as const;

function legacyDiagnosticNumber(diagnostic: Record<string, unknown>, key: string): number {
  const value = diagnostic[key];
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
}

export function itProjectIsEmpty(project: ItProject): boolean {
  return project.devices.length === 0 && project.generalServices.length === 0;
}

export function hasLegacyItHardwareDiagnostic(diagnostic: Record<string, unknown>): boolean {
  if (IT_HARDWARE_LEGACY_DIAGNOSTIC_KEYS.some((key) => legacyDiagnosticNumber(diagnostic, key) > 0)) return true;
  const enabled = diagnostic.enabledWorkModules;
  return Array.isArray(enabled) && enabled.some((item) => typeof item === 'string' && item.length > 0);
}

export function stripItHardwareLegacyDiagnostic(diagnostic: Record<string, unknown>): Record<string, unknown> {
  const next = { ...diagnostic };
  for (const key of IT_HARDWARE_LEGACY_DIAGNOSTIC_KEYS) delete next[key];
  next.enabledWorkModules = [];
  return next;
}

const LEGACY_EQUIPMENT_COUNTS: Array<[string, ItEquipmentType]> = [
  ['cpuCount', 'cpu'], ['motherboardCount', 'motherboard'], ['ramModuleCount', 'ram'], ['gpuCount', 'gpu'],
  ['nvmeSsdCount', 'nvme'], ['sataSsdCount', 'sata_ssd'], ['hddCount', 'hdd'], ['externalDriveCount', 'other'],
  ['psuCount', 'psu'], ['caseCount', 'case'], ['cpuCoolerCount', 'cooling'], ['caseFanCount', 'cooling'], ['thermalPasteCount', 'other'],
  ['monitorCount', 'monitor'], ['keyboardMouseSetCount', 'peripheral'], ['printerCount', 'printer'], ['upsCount', 'ups'],
  ['routerCount', 'router'], ['switchCount', 'switch'], ['accessPointCount', 'access_point'], ['networkAdapterCount', 'peripheral'],
];

const LEGACY_SERVICE_COUNTS: Array<[string, ItServiceType]> = [
  ['desktopDiagnosticCount', 'diagnostic'], ['laptopDiagnosticCount', 'diagnostic'], ['serverDiagnosticCount', 'diagnostic'], ['peripheralDiagnosticCount', 'diagnostic'],
  ['desktopAssemblyCount', 'assembly'], ['workstationAssemblyCount', 'assembly'],
  ['cpuInstallCount', 'component_installation'], ['motherboardInstallCount', 'component_installation'], ['ramInstallCount', 'component_installation'],
  ['gpuInstallCount', 'component_installation'], ['storageInstallCount', 'component_installation'], ['psuInstallCount', 'component_installation'], ['coolingInstallCount', 'component_installation'],
  ['simpleRepairCount', 'repair'], ['boardRepairCount', 'repair'], ['complexRepairCount', 'repair'],
  ['desktopCleaningCount', 'maintenance'], ['laptopCleaningCount', 'maintenance'], ['serverCleaningCount', 'maintenance'],
  ['biosUpdateCount', 'bios'], ['stressTestCount', 'testing'],
  ['osInstallCount', 'os_install'], ['driverSetupCount', 'drivers'], ['dataMigrationCount', 'data_migration'], ['backupSetupCount', 'backup'],
  ['logicRecoveryCount', 'data_recovery'], ['damagedDriveRecoveryCount', 'data_recovery'], ['labRecoveryCount', 'data_recovery'],
];

export function migrateLegacyItHardwareProject(diagnostic: Record<string, unknown>, locale: Locale): ItProject {
  const project = createItProject();
  const device = createItDevice('desktop', locale);
  device.name = locale === 'ru' ? 'Позиции из старой формы' : 'Poziții din formularul vechi';
  for (const [key, type] of LEGACY_EQUIPMENT_COUNTS) {
    const quantity = legacyDiagnosticNumber(diagnostic, key);
    if (quantity <= 0) continue;
    const item = createItEquipment(type, project);
    item.quantity = quantity;
    device.equipment.push(item);
  }
  for (const [key, type] of LEGACY_SERVICE_COUNTS) {
    const quantity = legacyDiagnosticNumber(diagnostic, key);
    if (quantity <= 0) continue;
    const service = createItService(type);
    service.quantity = quantity;
    device.services.push(service);
  }
  const replacementPartsCost = legacyDiagnosticNumber(diagnostic, 'replacementPartsCost');
  if (replacementPartsCost > 0) {
    const item = createItEquipment('other', project);
    item.name = locale === 'ru' ? 'Запчасти (миграция)' : 'Piese (migrare)';
    item.pricingMode = 'fixed';
    item.saleUnitPriceMdl = replacementPartsCost;
    device.equipment.push(item);
  }
  const softwareLicensesCost = legacyDiagnosticNumber(diagnostic, 'softwareLicensesCost');
  if (softwareLicensesCost > 0) {
    const item = createItEquipment('license', project);
    item.pricingMode = 'fixed';
    item.saleUnitPriceMdl = softwareLicensesCost;
    device.equipment.push(item);
  }
  const logisticsCost = legacyDiagnosticNumber(diagnostic, 'itEquipmentLogisticsCost');
  if (logisticsCost > 0) {
    const service = createItService('delivery');
    service.unit = 'MDL';
    service.quantity = 1;
    service.unitPriceMdl = logisticsCost;
    project.generalServices.push(service);
  }
  if (device.equipment.length || device.services.length) project.devices.push(device);
  return project;
}

export function resolveItProject(diagnostic: Record<string, unknown>, locale: Locale): ItProject {
  if (diagnostic.itProject) {
    const project = getItProject(diagnostic.itProject, locale);
    if (!itProjectIsEmpty(project)) return project;
    if (hasLegacyItHardwareDiagnostic(diagnostic)) return migrateLegacyItHardwareProject(diagnostic, locale);
    return project;
  }
  if (hasLegacyItHardwareDiagnostic(diagnostic)) return migrateLegacyItHardwareProject(diagnostic, locale);
  return createItProject();
}

export function collectItIssues(project: ItProject, ru: boolean): ItIssue[] {
  const issues: ItIssue[] = [];
  if (!project.devices.length && !project.generalServices.length) {
    issues.push({ level: 'critical', step: 2, text: ru ? 'Добавьте устройство или общую услугу.' : 'Adăugați un echipament sau un serviciu general.' });
  }
  const emptyDevices = project.devices.filter((device) => device.equipment.length === 0 && device.services.length === 0);
  if (emptyDevices.length) {
    issues.push({ level: 'warning', step: 2, text: ru ? `Устройства без позиций: ${emptyDevices.map((device) => device.name).join(', ')}.` : `Echipamente fără poziții: ${emptyDevices.map((device) => device.name).join(', ')}.` });
  }
  if ((project.devices.length > 0 || project.generalServices.length > 0) && !itHasBillableWork(project)) {
    issues.push({ level: 'warning', step: 4, text: ru ? 'Укажите поставку исполнителя или услугу с количеством больше нуля.' : 'Indicați o livrare a prestatorului sau un serviciu cu cantitate mai mare decât zero.' });
  }
  const unnamedProviderItems = project.devices.flatMap((device) => device.equipment).filter((item) => item.source === 'provider' && item.quantity > 0 && !item.model && !item.name);
  if (unnamedProviderItems.length) {
    issues.push({ level: 'warning', step: 3, text: ru ? `Поставка без модели или названия: ${unnamedProviderItems.length} поз.` : `Livrări fără model sau denumire: ${unnamedProviderItems.length} poz.` });
  }
  const missingPrices = project.devices.flatMap((device) => device.equipment).filter((item) => item.source === 'provider' && item.quantity > 0 && equipmentSaleUnit(item) <= 0);
  if (missingPrices.length) {
    issues.push({ level: 'warning', step: 3, text: ru ? `Нет цены продажи: ${missingPrices.length} поз.` : `Lipsește prețul de vânzare: ${missingPrices.length} poz.` });
  }
  const missingFx = project.devices.flatMap((device) => device.equipment).filter((item) => item.source === 'provider' && item.purchaseCurrency !== 'MDL' && item.purchaseUnitPrice > 0 && item.exchangeRate <= 0);
  if (missingFx.length) {
    issues.push({ level: 'warning', step: 3, text: ru ? `Нет курса валюты: ${missingFx.length} поз.` : `Lipsește cursul valutar: ${missingFx.length} poz.` });
  }
  for (const device of project.devices) {
    if (device.services.some((service) => service.type === 'assembly' && service.quantity > 0)) {
      const types = new Set(device.equipment.map((item) => item.type));
      const coreComplete = types.has('cpu') && types.has('motherboard') && types.has('ram') && types.has('psu') && types.has('case');
      const hasStorage = types.has('nvme') || types.has('sata_ssd') || types.has('hdd') || types.has('whole_device');
      if (!coreComplete || !hasStorage) {
        issues.push({ level: 'warning', step: 3, text: ru ? `«${device.name}»: для сборки не хватает базовых компонентов.` : `„${device.name}”: lipsesc componentele de bază pentru asamblare.` });
      }
      if (!device.compatibilityConfirmed) {
        issues.push({ level: 'warning', step: 2, text: ru ? `«${device.name}»: подтвердите совместимость компонентов.` : `„${device.name}”: confirmați compatibilitatea componentelor.` });
      }
    }
    if ((device.type === 'network' || device.services.some((service) => service.type === 'network' && service.quantity > 0) || device.equipment.some((item) => NETWORK_EQUIPMENT_TYPES.has(item.type))) && !device.networkTestingConfirmed) {
      issues.push({ level: 'warning', step: 4, text: ru ? `«${device.name}»: подтвердите тест сети.` : `„${device.name}”: confirmați testarea rețelei.` });
    }
    if (device.services.some((service) => service.type === 'repair' && service.quantity > 0) && !device.repairApproved) {
      issues.push({ level: 'warning', step: 4, text: ru ? `«${device.name}»: согласуйте ремонт после диагностики.` : `„${device.name}”: aprobați reparația după diagnosticare.` });
    }
    if (device.services.some((service) => service.type === 'os_install' && service.quantity > 0) && device.licenseStatus === 'not_applicable') {
      issues.push({ level: 'warning', step: 2, text: ru ? `«${device.name}»: укажите статус лицензии ОС.` : `„${device.name}”: indicați statutul licenței OS.` });
    }
  }
  const touchesData = itServiceLines(project).some((service) => ['data_migration', 'backup', 'data_recovery', 'data_wipe'].includes(service.type) && service.quantity > 0);
  if (touchesData && !project.dataAccessAuthorized) {
    issues.push({ level: 'warning', step: 4, text: ru ? 'Нужно разрешение клиента на доступ к данным.' : 'Este necesară autorizarea clientului pentru acces la date.' });
  }
  if (itServiceLines(project).some((service) => ['data_migration', 'data_recovery', 'repair'].includes(service.type) && service.quantity > 0) && project.backupStatus === 'not_confirmed') {
    issues.push({ level: 'warning', step: 4, text: ru ? 'Подтвердите резервную копию перед работой с данными.' : 'Confirmați copia de rezervă înainte de lucrul cu datele.' });
  }
  return issues;
}

export function itSectionAdvanceBlock(project: ItProject, section: 1 | 2 | 3 | 4 | 5, ru: boolean): string | undefined {
  if (section === 4 && !itHasBillableWork(project)) return ru ? 'Добавьте поставку или услугу.' : 'Adăugați livrarea sau serviciul.';
  return undefined;
}

export function appendItDesktopBuildTemplate(project: ItProject, locale: Locale): ItProject {
  const device = createItDevice('desktop', locale);
  device.name = locale === 'ru' ? 'Сборка ПК' : 'Asamblare PC';
  device.equipment = (['cpu', 'motherboard', 'ram', 'nvme', 'psu', 'case'] as const).map((type) => createItEquipment(type, project));
  device.services = [
    createItServiceWithGuide('assembly', project.serviceLocation),
    createItServiceWithGuide('testing', project.serviceLocation),
    createItServiceWithGuide('os_install', project.serviceLocation),
  ];
  return { ...project, devices: [...project.devices, device] };
}

export function appendItNetworkSiteTemplate(project: ItProject, locale: Locale): ItProject {
  const device = createItDevice('network', locale);
  device.name = locale === 'ru' ? 'Сеть / СКС' : 'Rețea / cablare';
  device.equipment = (['router', 'switch', 'network_cable', 'patch_panel', 'patch_cord'] as const).map((type) => {
    const item = createItEquipment(type, project);
    if (type === 'network_cable') item.quantity = 0;
    return item;
  });
  device.services = [
    createItServiceWithGuide('network', project.serviceLocation),
    createItServiceWithGuide('testing', project.serviceLocation),
  ];
  return { ...project, devices: [...project.devices, device] };
}

export function appendItLaptopServiceTemplate(project: ItProject, locale: Locale): ItProject {
  const device = createItDevice('laptop', locale);
  device.name = locale === 'ru' ? 'Ноутбук клиента' : 'Laptop client';
  device.services = [
    createItServiceWithGuide('diagnostic', project.serviceLocation),
    createItServiceWithGuide('maintenance', project.serviceLocation),
  ];
  return { ...project, devices: [...project.devices, device] };
}
