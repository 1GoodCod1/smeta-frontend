import { COMPOSITION_SECTION_COUNT, parseCompositionSection, sectionReachBlock, type CompositionSection } from './composition';
import type { Locale } from './types';

export type FinishingRoomType = 'living' | 'bedroom' | 'kitchen' | 'bathroom' | 'hallway' | 'office' | 'technical' | 'other';
export type FinishingSurface = 'walls' | 'floor' | 'ceiling' | 'linear' | 'other';
export type FinishingWorkType = 'demolition' | 'preparation' | 'plaster' | 'partition' | 'putty' | 'paint' | 'decorative_plaster' | 'wallpaper' | 'ceiling_finish' | 'drywall' | 'stretch_ceiling' | 'waterproofing' | 'tile' | 'screed' | 'flooring' | 'parquet' | 'baseboards' | 'slopes' | 'joint_tape' | 'frame_profile' | 'cleaning';
export type FinishingWork = { id: string; type: FinishingWorkType; surface: FinishingSurface; quantity: number; note: string };
export type FinishingRoom = { id: string; name: string; type: FinishingRoomType; lengthM: number; widthM: number; heightM: number; openingsAreaM2: number; wallAreaM2: number; floorAreaM2: number; ceilingAreaM2: number; perimeterM: number; works: FinishingWork[] };
export type FinishingProject = { version: 1; mode: 'simple' | 'professional'; objectType: 'apartment' | 'house' | 'commercial'; workType: 'new' | 'renovation' | 'repair'; locality: string; outsideCityKm: number; rooms: FinishingRoom[] };

export const FINISHING_LABELS = {
  ru: {
    rooms: { living: 'Гостиная', bedroom: 'Спальня', kitchen: 'Кухня', bathroom: 'Ванная', hallway: 'Коридор', office: 'Офис', technical: 'Техническое помещение', other: 'Другое' },
    works: { demolition: 'Демонтаж отделки', preparation: 'Подготовка и грунтование', plaster: 'Штукатурка и выравнивание', partition: 'Перегородка из гипсокартона', putty: 'Шпаклёвка и шлифовка', paint: 'Покраска', decorative_plaster: 'Декоративная штукатурка', wallpaper: 'Обои', ceiling_finish: 'Шпаклёвка и покраска потолка', drywall: 'Гипсокартонные конструкции', stretch_ceiling: 'Натяжной потолок', waterproofing: 'Гидроизоляция', tile: 'Плитка', screed: 'Стяжка / самонивелир', flooring: 'Ламинат / винил / линолеум', parquet: 'Деревянный паркет', baseboards: 'Плинтусы', slopes: 'Откосы окон и дверей', joint_tape: 'Бандаж швов гипсокартона', frame_profile: 'Профили каркаса', cleaning: 'Финальная уборка' },
    surfaces: { walls: 'Стены', floor: 'Пол', ceiling: 'Потолок', linear: 'Погонная длина', other: 'Другое' },
  },
  ro: {
    rooms: { living: 'Living', bedroom: 'Dormitor', kitchen: 'Bucătărie', bathroom: 'Baie', hallway: 'Coridor', office: 'Oficiu', technical: 'Încăpere tehnică', other: 'Altă încăpere' },
    works: { demolition: 'Demontarea finisajelor', preparation: 'Pregătire și amorsare', plaster: 'Tencuială și nivelare', partition: 'Perete despărțitor din gips-carton', putty: 'Glet și șlefuire', paint: 'Vopsire', decorative_plaster: 'Tencuială decorativă', wallpaper: 'Tapet', ceiling_finish: 'Glet și vopsire tavan', drywall: 'Structuri din gips-carton', stretch_ceiling: 'Tavan tensionat', waterproofing: 'Hidroizolație', tile: 'Gresie / faianță', screed: 'Șapă / autonivelare', flooring: 'Laminat / vinil / linoleum', parquet: 'Parchet din lemn', baseboards: 'Plinte', slopes: 'Glafuri și spaleți', joint_tape: 'Bandă de armare rosturi GK', frame_profile: 'Profile metalice de schelet', cleaning: 'Curățenie finală' },
    surfaces: { walls: 'Pereți', floor: 'Pardoseală', ceiling: 'Tavan', linear: 'Lungime liniară', other: 'Altul' },
  },
} as const;

export type FinishingWorkMeasure = {
  unit: 'm2' | 'm';
  qtyKey: string;
  moduleKey: string;
};

export const FINISHING_WORK_CATALOG: Record<FinishingWorkType, FinishingWorkMeasure> = {
  demolition: { unit: 'm2', qtyKey: 'demolitionArea', moduleKey: 'demolition' },
  preparation: { unit: 'm2', qtyKey: 'preparationArea', moduleKey: 'surface_preparation' },
  plaster: { unit: 'm2', qtyKey: 'plasterArea', moduleKey: 'plaster' },
  partition: { unit: 'm2', qtyKey: 'partitionArea', moduleKey: 'partition' },
  putty: { unit: 'm2', qtyKey: 'puttyArea', moduleKey: 'putty' },
  paint: { unit: 'm2', qtyKey: 'paintArea', moduleKey: 'paint' },
  decorative_plaster: { unit: 'm2', qtyKey: 'decorativePlasterArea', moduleKey: 'decorative_plaster' },
  wallpaper: { unit: 'm2', qtyKey: 'wallpaperArea', moduleKey: 'wallpaper' },
  ceiling_finish: { unit: 'm2', qtyKey: 'ceilingArea', moduleKey: 'ceiling' },
  drywall: { unit: 'm2', qtyKey: 'drywallArea', moduleKey: 'drywall' },
  stretch_ceiling: { unit: 'm2', qtyKey: 'stretchCeilingArea', moduleKey: 'stretch_ceiling' },
  waterproofing: { unit: 'm2', qtyKey: 'waterproofingArea', moduleKey: 'waterproofing' },
  tile: { unit: 'm2', qtyKey: 'tileArea', moduleKey: 'tile' },
  screed: { unit: 'm2', qtyKey: 'screedArea', moduleKey: 'screed' },
  flooring: { unit: 'm2', qtyKey: 'flooringArea', moduleKey: 'flooring' },
  parquet: { unit: 'm2', qtyKey: 'parquetArea', moduleKey: 'parquet' },
  baseboards: { unit: 'm', qtyKey: 'baseboardLengthM', moduleKey: 'baseboards' },
  slopes: { unit: 'm', qtyKey: 'doorSlopeLengthM', moduleKey: 'slopes' },
  joint_tape: { unit: 'm', qtyKey: 'jointTapeLengthM', moduleKey: 'joint_tape' },
  frame_profile: { unit: 'm', qtyKey: 'frameProfileLengthM', moduleKey: 'frame_profile' },
  cleaning: { unit: 'm2', qtyKey: 'cleaningArea', moduleKey: 'cleaning' },
};

export function finishingWorkMeasure(type: FinishingWorkType): FinishingWorkMeasure {
  return FINISHING_WORK_CATALOG[type];
}

export function finishingId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `${prefix}-${crypto.randomUUID()}`;
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
export function defaultSurface(type: FinishingWorkType): FinishingSurface {
  if (type === 'joint_tape' || type === 'frame_profile') return 'ceiling';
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
  return { version: 1, mode: 'professional', objectType: 'apartment', workType: 'renovation', locality: 'Chișinău', outsideCityKm: 0, rooms: [createFinishingRoom('living', locale)] };
}

export const FINISHING_SECTION_COUNT = COMPOSITION_SECTION_COUNT;
export type FinishingSection = CompositionSection;

export function parseFinishingSection(value: unknown): FinishingSection {
  return parseCompositionSection(value);
}

export function finishingRound(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Recalculate floor, ceiling, perimeter, and walls from length × width × height when both length and width are set. */
export function deriveFinishingRoomAreas(room: FinishingRoom): FinishingRoom {
  if (room.lengthM <= 0 || room.widthM <= 0) {
    return room;
  }
  const floor = finishingRound(room.lengthM * room.widthM);
  const perimeter = finishingRound(2 * (room.lengthM + room.widthM));
  return {
    ...room,
    floorAreaM2: floor,
    ceilingAreaM2: floor,
    perimeterM: perimeter,
    wallAreaM2: finishingRound(Math.max(0, perimeter * room.heightM - room.openingsAreaM2)),
  };
}

export function finishingAggregateStats(project: FinishingProject): {
  rooms: number;
  works: number;
  floorM2: number;
  wallM2: number;
  ceilingM2: number;
} {
  return {
    rooms: project.rooms.length,
    works: project.rooms.reduce((sum, room) => sum + room.works.length, 0),
    floorM2: finishingRound(project.rooms.reduce((sum, room) => sum + room.floorAreaM2, 0)),
    wallM2: finishingRound(project.rooms.reduce((sum, room) => sum + room.wallAreaM2, 0)),
    ceilingM2: finishingRound(project.rooms.reduce((sum, room) => sum + room.ceilingAreaM2, 0)),
  };
}

export function finishingHasMeasurableRoom(project: FinishingProject): boolean {
  return project.rooms.some(
    (room) => room.wallAreaM2 > 0 || room.floorAreaM2 > 0 || room.ceilingAreaM2 > 0 || room.perimeterM > 0
      || (room.lengthM > 0 && room.widthM > 0),
  );
}

export function finishingHasBillableWorks(project: FinishingProject): boolean {
  return project.rooms.some((room) => room.works.some((work) => work.quantity > 0));
}

export type FinishingIssue = { level: 'critical' | 'warning' | 'info'; text: string; step: FinishingSection };

export function collectFinishingIssues(project: FinishingProject, ru: boolean): FinishingIssue[] {
  const issues: FinishingIssue[] = [];
  if (!project.rooms.length) {
    issues.push({
      level: 'critical',
      step: 2,
      text: ru ? 'Добавьте хотя бы одно помещение.' : 'Adăugați cel puțin o încăpere.',
    });
  }
  for (const room of project.rooms) {
    const hasDims = room.lengthM > 0 && room.widthM > 0 && room.heightM > 0;
    const hasAreas = room.wallAreaM2 > 0 || room.floorAreaM2 > 0 || room.ceilingAreaM2 > 0;
    if (!hasDims && !hasAreas) {
      issues.push({
        level: 'warning',
        step: 2,
        text: ru ? `«${room.name}»: нет размеров или площадей.` : `„${room.name}”: lipsesc dimensiunile sau suprafețele.`,
      });
    }
    for (const work of room.works) {
      if (work.quantity <= 0) {
        issues.push({
          level: 'warning',
          step: 4,
          text: ru
            ? `«${room.name}» · ${FINISHING_LABELS.ru.works[work.type]}: объём 0.`
            : `„${room.name}” · ${FINISHING_LABELS.ro.works[work.type]}: cantitate 0.`,
        });
      }
    }
  }
  if (project.rooms.length > 0 && !finishingHasBillableWorks(project)) {
    issues.push({
      level: 'warning',
      step: 4,
      text: ru ? 'Добавьте комплект или работу с ненулевым объёмом.' : 'Adăugați un set sau o lucrare cu cantitate nenulă.',
    });
  }
  return issues;
}

export function finishingSectionAdvanceBlock(project: FinishingProject, section: FinishingSection, ru: boolean): string | undefined {
  const issues = collectFinishingIssues(project, ru);
  if (section === 2) {
    if (!project.rooms.length) {
      return ru ? 'Добавьте хотя бы одно помещение.' : 'Adăugați cel puțin o încăpere.';
    }
    const critical = issues.find((issue) => issue.level === 'critical' && issue.step === 2);
    if (critical) return critical.text;
    if (!finishingHasMeasurableRoom(project)) {
      return ru
        ? 'Укажите размеры или площади хотя бы для одного помещения.'
        : 'Indicați dimensiunile sau suprafețele pentru cel puțin o încăpere.';
    }
  }
  if (section === 4 && !finishingHasBillableWorks(project)) {
    return ru
      ? 'Добавьте работы с объёмом больше нуля.'
      : 'Adăugați lucrări cu cantitate mai mare decât zero.';
  }
  return undefined;
}

export function finishingSectionReachBlock(
  project: FinishingProject,
  from: FinishingSection,
  to: FinishingSection,
  ru: boolean,
): string | undefined {
  return sectionReachBlock(from, to, (section) => finishingSectionAdvanceBlock(project, section, ru));
}

export function finishingCanReachSection(
  project: FinishingProject,
  from: FinishingSection,
  to: FinishingSection,
  ru: boolean,
): boolean {
  return finishingSectionReachBlock(project, from, to, ru) === undefined;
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
    return { ...fallback, ...source, version: 1, mode: 'professional', rooms };
  }
  const project = createFinishingProject(locale);
  if (!legacy) return project;
  const works = (Object.keys(FINISHING_WORK_CATALOG) as FinishingWorkType[]).flatMap((type) => {
    const quantity = legacyNumber(legacy, FINISHING_WORK_CATALOG[type].qtyKey);
    return quantity > 0 ? [createFinishingWork(type, quantity)] : [];
  });
  if (!works.length) return project;
  return { ...project, rooms: [{ ...project.rooms[0], name: locale === 'ru' ? 'Старые объёмы' : 'Cantități vechi', type: 'other', works }] };
}
export function finishingModules(project: FinishingProject): string[] {
  return [...new Set(project.rooms.flatMap((room) => room.works).filter((work) => work.quantity > 0).map((work) => FINISHING_WORK_CATALOG[work.type].moduleKey))];
}
/** Room types a package may be applied to. Omitted packages fit every type. «Другое» keeps the full list. */
export const FINISHING_PACKAGE_ROOMS: Partial<Record<string, readonly FinishingRoomType[]>> = {
  wallpaper: ['living', 'bedroom', 'kitchen', 'hallway', 'office'],
  decorative: ['living', 'bedroom', 'kitchen', 'hallway', 'office'],
  bathroom: ['bathroom'],
  'floor-tile': ['bathroom', 'kitchen', 'hallway', 'technical'],
  'wall-tile': ['bathroom', 'kitchen', 'technical'],
  stretch: ['living', 'bedroom', 'kitchen', 'bathroom', 'hallway', 'office'],
  'screed-laminate': ['living', 'bedroom', 'kitchen', 'hallway', 'office'],
  laminate: ['living', 'bedroom', 'kitchen', 'hallway', 'office'],
  parquet: ['living', 'bedroom', 'hallway', 'office'],
};

export function finishingPackageFitsRoom(
  rooms: readonly FinishingRoomType[] | undefined,
  roomType: FinishingRoomType,
): boolean {
  if (!rooms || roomType === 'other') return true;
  return rooms.includes(roomType);
}

export function finishingPackagesForRoomTypes<T extends { rooms?: readonly FinishingRoomType[] }>(
  packages: readonly T[],
  roomTypes: readonly FinishingRoomType[],
): T[] {
  if (!roomTypes.length) return [];
  return packages.filter((pkg) => roomTypes.every((type) => finishingPackageFitsRoom(pkg.rooms, type)));
}

export function quantityForSurface(room: FinishingRoom, surface: FinishingSurface): number {
  if (surface === 'walls') return room.wallAreaM2;
  if (surface === 'floor') return room.floorAreaM2;
  if (surface === 'ceiling') return room.ceilingAreaM2;
  if (surface === 'linear') return room.perimeterM;
  return 0;
}

/** Surfaces the estimator can pick. Linear works stay linear; joint tape follows the board plane. */
export function finishingSurfaces(type: FinishingWorkType): FinishingSurface[] {
  if (type === 'baseboards' || type === 'slopes') return ['linear'];
  if (type === 'joint_tape' || type === 'frame_profile') return ['ceiling', 'walls'];
  return ['walls', 'floor', 'ceiling'];
}

const JOINT_BOARD_M = 1.2;

/** Seam length for 1.2 m boards: joints both ways plus the perimeter, or 1.5 m per m² when only the area is known. */
export function jointTapeLengthM(room: FinishingRoom, surface: FinishingSurface): number {
  if ((surface === 'ceiling' || surface === 'floor') && room.lengthM > 0 && room.widthM > 0) {
    const alongWidth = Math.floor(room.lengthM / JOINT_BOARD_M) * room.widthM;
    const alongLength = Math.floor(room.widthM / JOINT_BOARD_M) * room.lengthM;
    return finishingRound(alongWidth + alongLength + room.perimeterM);
  }
  if (surface === 'walls' && room.perimeterM > 0 && room.heightM > 0) {
    const horizontal = Math.floor(room.heightM / JOINT_BOARD_M) * room.perimeterM;
    const vertical = (room.perimeterM / JOINT_BOARD_M) * room.heightM;
    return finishingRound(horizontal + vertical);
  }
  const area = surface === 'walls' ? room.wallAreaM2 : surface === 'floor' ? room.floorAreaM2 : room.ceilingAreaM2;
  return finishingRound(area * 1.5);
}

const CEILING_PROFILE_STEP_M = 0.4;
const WALL_STUD_STEP_M = 0.6;

/** Metal frame length. Ceiling: UD on the perimeter plus CD every 40 cm. Walls: top and bottom tracks plus studs every 60 cm. */
export function frameProfileLengthM(room: FinishingRoom, surface: FinishingSurface): number {
  if ((surface === 'ceiling' || surface === 'floor') && room.lengthM > 0 && room.widthM > 0) {
    const span = Math.min(room.lengthM, room.widthM);
    const run = Math.max(room.lengthM, room.widthM);
    const carriers = Math.ceil(span / CEILING_PROFILE_STEP_M) * run;
    return finishingRound(carriers + room.perimeterM);
  }
  if (surface === 'walls' && room.perimeterM > 0 && room.heightM > 0) {
    const tracks = 2 * room.perimeterM;
    const studs = Math.ceil(room.perimeterM / WALL_STUD_STEP_M) * room.heightM;
    return finishingRound(tracks + studs);
  }
  const area = surface === 'walls' ? room.wallAreaM2 : surface === 'floor' ? room.floorAreaM2 : room.ceilingAreaM2;
  return finishingRound(area * (surface === 'walls' ? 2.4 : 3.3));
}

export function suggestedFinishingQuantity(room: FinishingRoom, type: FinishingWorkType, surface: FinishingSurface): number {
  if (type === 'joint_tape') return jointTapeLengthM(room, surface);
  if (type === 'frame_profile') return frameProfileLengthM(room, surface);
  return quantityForSurface(room, surface);
}
