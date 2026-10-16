import type { Locale } from './types';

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
export function createItService(type: ItServiceType): ItServiceLine { return { id: itId('service'), type, description: '', unit: type === 'onsite' ? 'ore' : 'buc', quantity: 1, unitPriceMdl: 0 }; }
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

export function itServiceLines(project: ItProject): ItServiceLine[] {
  return [...project.devices.flatMap((device) => device.services), ...project.generalServices];
}

export function itHasBillableWork(project: ItProject): boolean {
  const sold = project.devices.some((device) => device.equipment.some((item) => item.source === 'provider' && item.quantity > 0));
  const labor = itServiceLines(project).some((item) => item.quantity > 0);
  return sold || labor;
}

export type ItIssue = { level: 'critical' | 'warning'; step: 1 | 2 | 3 | 4 | 5; text: string };

export function collectItIssues(project: ItProject, ru: boolean): ItIssue[] {
  const issues: ItIssue[] = [];
  if (!project.devices.length && !project.generalServices.length) {
    issues.push({ level: 'critical', step: 2, text: ru ? 'Добавьте устройство или общую услугу.' : 'Adăugați un echipament sau un serviciu general.' });
  }
  if ((project.devices.length > 0 || project.generalServices.length > 0) && !itHasBillableWork(project)) {
    issues.push({ level: 'warning', step: 4, text: ru ? 'Укажите поставку исполнителя или услугу с количеством больше нуля.' : 'Indicați o livrare a prestatorului sau un serviciu cu cantitate mai mare decât zero.' });
  }
  return issues;
}

export function itSectionAdvanceBlock(project: ItProject, section: 1 | 2 | 3 | 4 | 5, ru: boolean): string | undefined {
  if (section === 4 && !itHasBillableWork(project)) return ru ? 'Добавьте поставку или услугу.' : 'Adăugați livrarea sau serviciul.';
  return undefined;
}
