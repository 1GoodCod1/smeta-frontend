import type { Locale } from './types';

export type FinishingRoomType = 'living' | 'bedroom' | 'kitchen' | 'bathroom' | 'hallway' | 'office' | 'technical' | 'other';
export type FinishingSurface = 'walls' | 'floor' | 'ceiling' | 'linear' | 'other';
export type FinishingWorkType = 'demolition' | 'preparation' | 'plaster' | 'partition' | 'putty' | 'paint' | 'decorative_plaster' | 'wallpaper' | 'ceiling_finish' | 'drywall' | 'stretch_ceiling' | 'waterproofing' | 'tile' | 'screed' | 'flooring' | 'parquet' | 'baseboards' | 'slopes' | 'cleaning';
export type FinishingWork = { id: string; type: FinishingWorkType; surface: FinishingSurface; quantity: number; note: string };
export type FinishingRoom = { id: string; name: string; type: FinishingRoomType; lengthM: number; widthM: number; heightM: number; openingsAreaM2: number; wallAreaM2: number; floorAreaM2: number; ceilingAreaM2: number; perimeterM: number; works: FinishingWork[] };
export type FinishingProject = { version: 1; mode: 'simple' | 'professional'; objectType: 'apartment' | 'house' | 'commercial'; workType: 'new' | 'renovation' | 'repair'; locality: string; outsideCityKm: number; rooms: FinishingRoom[] };

export const FINISHING_LABELS = {
  ru: {
    rooms: { living: 'Гостиная', bedroom: 'Спальня', kitchen: 'Кухня', bathroom: 'Ванная', hallway: 'Коридор', office: 'Офис', technical: 'Техническое помещение', other: 'Другое' },
    works: { demolition: 'Демонтаж отделки', preparation: 'Подготовка и грунтование', plaster: 'Штукатурка и выравнивание', partition: 'Перегородка из гипсокартона', putty: 'Шпаклёвка и шлифовка', paint: 'Покраска', decorative_plaster: 'Декоративная штукатурка', wallpaper: 'Обои', ceiling_finish: 'Шпаклёвка и покраска потолка', drywall: 'Гипсокартонные конструкции', stretch_ceiling: 'Натяжной потолок', waterproofing: 'Гидроизоляция', tile: 'Плитка', screed: 'Стяжка / самонивелир', flooring: 'Ламинат / винил / линолеум', parquet: 'Деревянный паркет', baseboards: 'Плинтусы', slopes: 'Откосы окон и дверей', cleaning: 'Финальная уборка' },
    surfaces: { walls: 'Стены', floor: 'Пол', ceiling: 'Потолок', linear: 'Погонная длина', other: 'Другое' },
  },
  ro: {
    rooms: { living: 'Living', bedroom: 'Dormitor', kitchen: 'Bucătărie', bathroom: 'Baie', hallway: 'Coridor', office: 'Oficiu', technical: 'Încăpere tehnică', other: 'Altă încăpere' },
    works: { demolition: 'Demontarea finisajelor', preparation: 'Pregătire și amorsare', plaster: 'Tencuială și nivelare', partition: 'Perete despărțitor din gips-carton', putty: 'Glet și șlefuire', paint: 'Vopsire', decorative_plaster: 'Tencuială decorativă', wallpaper: 'Tapet', ceiling_finish: 'Glet și vopsire tavan', drywall: 'Structuri din gips-carton', stretch_ceiling: 'Tavan tensionat', waterproofing: 'Hidroizolație', tile: 'Gresie / faianță', screed: 'Șapă / autonivelare', flooring: 'Laminat / vinil / linoleum', parquet: 'Parchet din lemn', baseboards: 'Plinte', slopes: 'Glafuri și spaleți', cleaning: 'Curățenie finală' },
    surfaces: { walls: 'Pereți', floor: 'Pardoseală', ceiling: 'Tavan', linear: 'Lungime liniară', other: 'Altul' },
  },
} as const;

export const WORK_MODULES: Record<FinishingWorkType, string> = {
  demolition: 'demolition', preparation: 'surface_preparation', plaster: 'plaster', partition: 'partition', putty: 'putty', paint: 'paint', decorative_plaster: 'decorative_plaster', wallpaper: 'wallpaper', ceiling_finish: 'ceiling', drywall: 'drywall', stretch_ceiling: 'stretch_ceiling', waterproofing: 'waterproofing', tile: 'tile', screed: 'screed', flooring: 'flooring', parquet: 'parquet', baseboards: 'baseboards', slopes: 'slopes', cleaning: 'cleaning',
};
export const LEGACY_WORK_KEYS: Record<FinishingWorkType, string> = {
  demolition: 'demolitionArea', preparation: 'preparationArea', plaster: 'plasterArea', partition: 'partitionArea', putty: 'puttyArea', paint: 'paintArea', decorative_plaster: 'decorativePlasterArea', wallpaper: 'wallpaperArea', ceiling_finish: 'ceilingArea', drywall: 'drywallArea', stretch_ceiling: 'stretchCeilingArea', waterproofing: 'waterproofingArea', tile: 'tileArea', screed: 'screedArea', flooring: 'flooringArea', parquet: 'parquetArea', baseboards: 'baseboardLengthM', slopes: 'doorSlopeLengthM', cleaning: 'cleaningArea',
};

export function finishingId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `${prefix}-${crypto.randomUUID()}`;
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
export function defaultSurface(type: FinishingWorkType): FinishingSurface {
  if (['baseboards','slopes'].includes(type)) return 'linear';
  if (['ceiling_finish','drywall','stretch_ceiling'].includes(type)) return 'ceiling';
  if (['waterproofing','tile','screed','flooring','parquet','cleaning'].includes(type)) return 'floor';
  if (['preparation','plaster','putty','paint','decorative_plaster','wallpaper','partition'].includes(type)) return 'walls';
  return 'other';
}
export function createFinishingWork(type: FinishingWorkType, quantity = 0, surface = defaultSurface(type)): FinishingWork {
  return { id: finishingId('work'), type, surface, quantity: Math.max(0, quantity), note: '' };
}
export function createFinishingRoom(type: FinishingRoomType, locale: Locale, name?: string): FinishingRoom {
  return { id: finishingId('room'), name: name ?? FINISHING_LABELS[locale].rooms[type], type, lengthM: 0, widthM: 0, heightM: 0, openingsAreaM2: 0, wallAreaM2: 0, floorAreaM2: 0, ceilingAreaM2: 0, perimeterM: 0, works: [] };
}
export function createFinishingProject(locale: Locale): FinishingProject {
  return { version: 1, mode: 'simple', objectType: 'apartment', workType: 'renovation', locality: 'Chișinău', outsideCityKm: 0, rooms: [createFinishingRoom('living', locale)] };
}
function legacyNumber(source: Record<string, unknown>, key: string): number {
  const value = source[key]; return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;
}
export function getFinishingProject(value: unknown, locale: Locale, legacy?: Record<string, unknown>): FinishingProject {
  if (value && typeof value === 'object' && !Array.isArray(value) && (value as { version?: number }).version === 1) {
    const source = value as Partial<FinishingProject>;
    const fallback = createFinishingProject(locale);
    const rooms = Array.isArray(source.rooms) ? source.rooms.filter((room): room is FinishingRoom => Boolean(room && typeof room === 'object')).map((room, index) => {
      const base = createFinishingRoom(room.type ?? 'other', locale, room.name || `${locale === 'ru' ? 'Помещение' : 'Încăpere'} ${index + 1}`);
      return { ...base, ...room, works: Array.isArray(room.works) ? room.works.filter((work) => work && typeof work === 'object').map((work) => ({ ...createFinishingWork(work.type ?? 'preparation'), ...work })) : [] };
    }) : [];
    return { ...fallback, ...source, version: 1, rooms };
  }
  const project = createFinishingProject(locale);
  if (!legacy) return project;
  const works = (Object.keys(LEGACY_WORK_KEYS) as FinishingWorkType[]).flatMap((type) => {
    const quantity = legacyNumber(legacy, LEGACY_WORK_KEYS[type]);
    return quantity > 0 ? [createFinishingWork(type, quantity)] : [];
  });
  if (!works.length) return project;
  return { ...project, rooms: [{ ...project.rooms[0], name: locale === 'ru' ? 'Старые объёмы' : 'Cantități vechi', type: 'other', works }] };
}
export function finishingModules(project: FinishingProject): string[] {
  return [...new Set(project.rooms.flatMap((room) => room.works).filter((work) => work.quantity > 0).map((work) => WORK_MODULES[work.type]))];
}
export function quantityForSurface(room: FinishingRoom, surface: FinishingSurface): number {
  if (surface === 'walls') return room.wallAreaM2;
  if (surface === 'floor') return room.floorAreaM2;
  if (surface === 'ceiling') return room.ceilingAreaM2;
  if (surface === 'linear') return room.perimeterM;
  return 0;
}
