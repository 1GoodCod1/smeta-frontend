import type { Locale } from './types';
import type { EstimatorPriceEntry } from './components/EstimatorPrices';
import type { SolarProject, SolarWorkItem } from './solar-project';

function solarLineName(manufacturer: string, model: string, fallback: string) {
  return [manufacturer, model].filter(Boolean).join(' ') || fallback;
}

export function solarPriceUnit(unit: SolarWorkItem['unit']) {
  return ({ pcs: 'buc', m: 'm', m2: 'm2', kg: 'kg', hours: 'ore', days: 'zi', trip: 'cursa', set: 'set', lump: 'lot' } as const)[unit];
}

export function buildSolarEstimatorEntries(project: SolarProject, locale: Locale) {
  const ru = locale === 'ru';
  const entries: EstimatorPriceEntry[] = [];
  const values: Record<string, number> = {};
  const add = (key: string, description: string, unit: string, kind: 'labor' | 'material', value: number, storageKey?: string) => {
    entries.push({ key, storageKey, description, unit, kind });
    if (value > 0) values[key] = value;
  };

  project.panels.filter((item) => item.count > 0).forEach((item) => {
    const label = solarLineName(item.manufacturer, item.model, ru ? 'Фотомодуль' : 'Panou fotovoltaic');
    const base = `panel:${item.id}`;
    add(`${base}:supply`, `${label} — ${ru ? 'поставка' : 'furnizare'}`, 'buc', 'material', item.supplyUnitPriceMdl, `${base}:supply`);
    add(`${base}:install`, `${label} — ${ru ? 'монтаж' : 'montaj'}`, 'buc', 'labor', item.installationUnitPriceMdl, `${base}:install`);
  });

  project.inverters.filter((item) => item.count > 0).forEach((item) => {
    const label = solarLineName(item.manufacturer, item.model, ru ? 'Инвертор' : 'Invertor');
    const base = `inverter:${item.id}`;
    add(`${base}:supply`, `${label} — ${ru ? 'поставка' : 'furnizare'}`, 'buc', 'material', item.supplyUnitPriceMdl, `${base}:supply`);
    add(`${base}:install`, `${label} — ${ru ? 'монтаж' : 'montaj'}`, 'buc', 'labor', item.installationUnitPriceMdl, `${base}:install`);
  });

  project.batteries.filter((item) => item.count > 0).forEach((item) => {
    const label = solarLineName(item.manufacturer, item.model, ru ? 'Аккумулятор' : 'Acumulator');
    const base = `battery:${item.id}`;
    add(`${base}:supply`, `${label} — ${ru ? 'поставка' : 'furnizare'}`, 'buc', 'material', item.supplyUnitPriceMdl, `${base}:supply`);
    add(`${base}:install`, `${label} — ${ru ? 'монтаж' : 'montaj'}`, 'buc', 'labor', item.installationUnitPriceMdl, `${base}:install`);
  });

  project.optimizers.filter((item) => item.count > 0).forEach((item) => {
    const label = solarLineName(item.manufacturer, item.model, ru ? 'Optimizator' : 'Optimizator');
    const base = `optimizer:${item.id}`;
    add(`${base}:supply`, `${label} — ${ru ? 'поставка' : 'furnizare'}`, 'buc', 'material', item.supplyUnitPriceMdl, `${base}:supply`);
    add(`${base}:install`, `${label} — ${ru ? 'монтаж' : 'montaj'}`, 'buc', 'labor', item.installationUnitPriceMdl, `${base}:install`);
  });

  project.routes.filter((item) => item.lengthM > 0).forEach((item) => {
    const label = item.name || (ru ? 'Кабельная трасса' : 'Traseu de cablu');
    const base = `route:${item.id}`;
    add(`${base}:material`, `${label} — ${ru ? 'материал' : 'material'}`, 'm', 'material', item.materialUnitPriceMdl, `${base}:material`);
    add(`${base}:labor`, `${label} — ${ru ? 'прокладка' : 'pozare'}`, 'm', 'labor', item.laborUnitPriceMdl, `${base}:labor`);
  });

  project.protections.filter((item) => item.count > 0).forEach((item) => {
    const label = item.name || (ru ? 'Защита' : 'Protecție');
    const base = `protection:${item.id}`;
    add(`${base}:material`, `${label} — ${ru ? 'материал' : 'material'}`, 'buc', 'material', item.materialUnitPriceMdl, `${base}:material`);
    add(`${base}:install`, `${label} — ${ru ? 'монтаж' : 'montaj'}`, 'buc', 'labor', item.installationUnitPriceMdl, `${base}:install`);
  });

  project.workItems.filter((item) => item.quantity > 0).forEach((item) => {
    add(`work:${item.id}`, item.name || '—', solarPriceUnit(item.unit), item.resourceType === 'material' || item.resourceType === 'equipment' ? 'material' : 'labor', item.unitPriceMdl, `work:${item.id}:${item.phase}`);
  });

  project.zones.forEach((zone) => {
    const label = zone.name || (ru ? 'Zonă' : 'Zonă');
    const base = `zone:${zone.id}`;
    if (zone.railLengthM > 0) {
      add(`${base}:rail:material`, `${label} — ${ru ? 'направляющая материал' : 'șină material'}`, 'm', 'material', zone.railMaterialUnitPriceMdl, `${base}:rail:material`);
      add(`${base}:rail:labor`, `${label} — ${ru ? 'направляющая монтаж' : 'șină montaj'}`, 'm', 'labor', zone.railLaborUnitPriceMdl, `${base}:rail:labor`);
    }
    if (zone.anchorCount > 0) {
      add(`${base}:anchor:material`, `${label} — ${ru ? 'анкер материал' : 'ancoră material'}`, 'buc', 'material', zone.anchorMaterialUnitPriceMdl, `${base}:anchor:material`);
      add(`${base}:anchor:labor`, `${label} — ${ru ? 'анкер монтаж' : 'ancoră montaj'}`, 'buc', 'labor', zone.anchorLaborUnitPriceMdl, `${base}:anchor:labor`);
    }
    if (zone.ballastKg > 0) {
      add(`${base}:ballast:material`, `${label} — ${ru ? 'балласт' : 'balast'}`, 'kg', 'material', zone.ballastMaterialUnitPriceMdl, `${base}:ballast:material`);
    }
  });

  return { entries, values };
}

export function applySolarEstimatorPrices(project: SolarProject, next: Record<string, number>): SolarProject {
  return {
    ...project,
    panels: project.panels.map((item) => ({
      ...item,
      supplyUnitPriceMdl: next[`panel:${item.id}:supply`] ?? 0,
      installationUnitPriceMdl: next[`panel:${item.id}:install`] ?? 0,
    })),
    inverters: project.inverters.map((item) => ({
      ...item,
      supplyUnitPriceMdl: next[`inverter:${item.id}:supply`] ?? 0,
      installationUnitPriceMdl: next[`inverter:${item.id}:install`] ?? 0,
    })),
    batteries: project.batteries.map((item) => ({
      ...item,
      supplyUnitPriceMdl: next[`battery:${item.id}:supply`] ?? 0,
      installationUnitPriceMdl: next[`battery:${item.id}:install`] ?? 0,
    })),
    optimizers: project.optimizers.map((item) => ({
      ...item,
      supplyUnitPriceMdl: next[`optimizer:${item.id}:supply`] ?? 0,
      installationUnitPriceMdl: next[`optimizer:${item.id}:install`] ?? 0,
    })),
    routes: project.routes.map((item) => ({
      ...item,
      materialUnitPriceMdl: next[`route:${item.id}:material`] ?? 0,
      laborUnitPriceMdl: next[`route:${item.id}:labor`] ?? 0,
    })),
    protections: project.protections.map((item) => ({
      ...item,
      materialUnitPriceMdl: next[`protection:${item.id}:material`] ?? 0,
      installationUnitPriceMdl: next[`protection:${item.id}:install`] ?? 0,
    })),
    workItems: project.workItems.map((item) => ({ ...item, unitPriceMdl: next[`work:${item.id}`] ?? 0 })),
    zones: project.zones.map((zone) => ({
      ...zone,
      railMaterialUnitPriceMdl: next[`zone:${zone.id}:rail:material`] ?? zone.railMaterialUnitPriceMdl,
      railLaborUnitPriceMdl: next[`zone:${zone.id}:rail:labor`] ?? zone.railLaborUnitPriceMdl,
      anchorMaterialUnitPriceMdl: next[`zone:${zone.id}:anchor:material`] ?? zone.anchorMaterialUnitPriceMdl,
      anchorLaborUnitPriceMdl: next[`zone:${zone.id}:anchor:labor`] ?? zone.anchorLaborUnitPriceMdl,
      ballastMaterialUnitPriceMdl: next[`zone:${zone.id}:ballast:material`] ?? zone.ballastMaterialUnitPriceMdl,
    })),
  };
}
