import type { Locale } from './types';
import { COMPOSITION_SECTION_COUNT, sectionReachBlock, type CompositionSection } from './composition';
import {
  facadeHasBillableWorks,
  facadeSectionAdvanceBlock,
  facadeSectionReachBlock,
  getFacadeProject,
} from './facade';
import {
  finishingHasBillableWorks,
  finishingSectionAdvanceBlock,
  finishingSectionReachBlock,
  getFinishingProject,
} from './finishing';
import {
  electricalHasBillableWork,
  electricalSectionAdvanceBlock,
  getElectricalProject,
} from './electrical';
import {
  getPlumbingProject,
  plumbingHasBillableWork,
  plumbingSectionAdvanceBlock,
} from './plumbing';
import {
  climateHasBillableWork,
  climateSectionAdvanceBlock,
  getClimateProject,
} from './climate';
import {
  getWindowsDoorsProject,
  migrateLegacyWindowsDoorsProject,
  windowsDoorsHasBillableWork,
  windowsDoorsSectionAdvanceBlock,
} from './windows-doors-project';
import {
  getWebProject,
  webHasBillableWork,
  webSectionAdvanceBlock,
} from './web-project';
import {
  getItProject,
  itHasBillableWork,
  itSectionAdvanceBlock,
} from './it-hardware';
import {
  constructionHasBillableWork,
  constructionSectionAdvanceBlock,
  getConstructionProject,
} from './construction-project';
import {
  getRoofProject,
  roofHasBillableWork,
  roofSectionAdvanceBlock,
} from './roof-project';
import {
  getPavingProject,
  migrateLegacyPavingProject,
  pavingHasBillableWork,
  pavingSectionAdvanceBlock,
} from './paving-project';
import {
  getSolarProject,
  migrateLegacySolarProject,
  solarHasBillableWork,
  solarSectionAdvanceBlock,
} from './solar-project';

/** Fields a saved draft may carry. New writes use compositionSection; old drafts keep the category key. */
export type CompositionDraftSection = {
  compositionSection?: unknown;
  facadeSection?: unknown;
  finishingSection?: unknown;
};

export type CompositionToolkit = {
  slug: string;
  sectionCount: number;
  advanceBlock: (diagnostic: Record<string, unknown>, section: CompositionSection, locale: Locale) => string | undefined;
  reachBlock: (
    diagnostic: Record<string, unknown>,
    from: CompositionSection,
    to: CompositionSection,
    locale: Locale,
  ) => string | undefined;
  isReady: (diagnostic: Record<string, unknown>, locale: Locale) => boolean;
  readSection: (draft: CompositionDraftSection) => unknown;
  writeSection: (section: CompositionSection) => {
    compositionSection: CompositionSection;
    facadeSection?: CompositionSection;
    finishingSection?: CompositionSection;
  };
};

const facadeToolkit: CompositionToolkit = {
  slug: 'fatade',
  sectionCount: COMPOSITION_SECTION_COUNT,
  advanceBlock(diagnostic, section, locale) {
    const project = getFacadeProject(diagnostic.facadeProject, locale, diagnostic);
    return facadeSectionAdvanceBlock(project, section, locale === 'ru');
  },
  reachBlock(diagnostic, from, to, locale) {
    const project = getFacadeProject(diagnostic.facadeProject, locale, diagnostic);
    return facadeSectionReachBlock(project, from, to, locale === 'ru');
  },
  isReady(diagnostic, locale) {
    return facadeHasBillableWorks(getFacadeProject(diagnostic.facadeProject, locale, diagnostic));
  },
  readSection(draft) {
    return draft.compositionSection ?? draft.facadeSection;
  },
  writeSection(section) {
    return { compositionSection: section, facadeSection: section };
  },
};

const finishingToolkit: CompositionToolkit = {
  slug: 'lucrari-finisaj',
  sectionCount: COMPOSITION_SECTION_COUNT,
  advanceBlock(diagnostic, section, locale) {
    const project = getFinishingProject(diagnostic.finishingProject, locale, diagnostic);
    return finishingSectionAdvanceBlock(project, section, locale === 'ru');
  },
  reachBlock(diagnostic, from, to, locale) {
    const project = getFinishingProject(diagnostic.finishingProject, locale, diagnostic);
    return finishingSectionReachBlock(project, from, to, locale === 'ru');
  },
  isReady(diagnostic, locale) {
    return finishingHasBillableWorks(getFinishingProject(diagnostic.finishingProject, locale, diagnostic));
  },
  readSection(draft) {
    return draft.compositionSection ?? draft.finishingSection;
  },
  writeSection(section) {
    return { compositionSection: section, finishingSection: section };
  },
};

const electricalToolkit: CompositionToolkit = {
  slug: 'elektrika',
  sectionCount: COMPOSITION_SECTION_COUNT,
  advanceBlock(diagnostic, section, locale) {
    const project = getElectricalProject(diagnostic.electricalProject, locale, diagnostic);
    return electricalSectionAdvanceBlock(project, section, locale === 'ru');
  },
  reachBlock(diagnostic, from, to, locale) {
    const project = getElectricalProject(diagnostic.electricalProject, locale, diagnostic);
    return sectionReachBlock(from, to, (section) => electricalSectionAdvanceBlock(project, section, locale === 'ru'));
  },
  isReady(diagnostic, locale) {
    return electricalHasBillableWork(getElectricalProject(diagnostic.electricalProject, locale, diagnostic));
  },
  readSection(draft) {
    return draft.compositionSection;
  },
  writeSection(section) {
    return { compositionSection: section };
  },
};

const plumbingToolkit: CompositionToolkit = {
  slug: 'santehnika',
  sectionCount: COMPOSITION_SECTION_COUNT,
  advanceBlock(diagnostic, section, locale) {
    const project = getPlumbingProject(diagnostic.plumbingProject, locale);
    return plumbingSectionAdvanceBlock(project, section, locale === 'ru');
  },
  reachBlock(diagnostic, from, to, locale) {
    const project = getPlumbingProject(diagnostic.plumbingProject, locale);
    return sectionReachBlock(from, to, (section) => plumbingSectionAdvanceBlock(project, section, locale === 'ru'));
  },
  isReady(diagnostic, locale) {
    return plumbingHasBillableWork(getPlumbingProject(diagnostic.plumbingProject, locale));
  },
  readSection(draft) {
    return draft.compositionSection;
  },
  writeSection(section) {
    return { compositionSection: section };
  },
};

const climateToolkit: CompositionToolkit = {
  slug: 'clima',
  sectionCount: COMPOSITION_SECTION_COUNT,
  advanceBlock(diagnostic, section, locale) {
    const project = getClimateProject(diagnostic.climateProject, locale, diagnostic);
    return climateSectionAdvanceBlock(project, section, locale === 'ru');
  },
  reachBlock(diagnostic, from, to, locale) {
    const project = getClimateProject(diagnostic.climateProject, locale, diagnostic);
    return sectionReachBlock(from, to, (section) => climateSectionAdvanceBlock(project, section, locale === 'ru'));
  },
  isReady(diagnostic, locale) {
    return climateHasBillableWork(getClimateProject(diagnostic.climateProject, locale, diagnostic));
  },
  readSection(draft) {
    return draft.compositionSection;
  },
  writeSection(section) {
    return { compositionSection: section };
  },
};

function readWindowsDoorsProject(diagnostic: Record<string, unknown>, locale: Locale) {
  return diagnostic.windowsDoorsProject
    ? getWindowsDoorsProject(diagnostic.windowsDoorsProject, locale)
    : migrateLegacyWindowsDoorsProject(diagnostic, locale);
}

const windowsDoorsToolkit: CompositionToolkit = {
  slug: 'okna-dveri',
  sectionCount: COMPOSITION_SECTION_COUNT,
  advanceBlock(diagnostic, section, locale) {
    return windowsDoorsSectionAdvanceBlock(readWindowsDoorsProject(diagnostic, locale), section, locale === 'ru');
  },
  reachBlock(diagnostic, from, to, locale) {
    const project = readWindowsDoorsProject(diagnostic, locale);
    return sectionReachBlock(from, to, (section) => windowsDoorsSectionAdvanceBlock(project, section, locale === 'ru'));
  },
  isReady(diagnostic, locale) {
    return windowsDoorsHasBillableWork(readWindowsDoorsProject(diagnostic, locale));
  },
  readSection(draft) {
    return draft.compositionSection;
  },
  writeSection(section) {
    return { compositionSection: section };
  },
};

const hardwareToolkit: CompositionToolkit = {
  slug: 'it-hardware',
  sectionCount: COMPOSITION_SECTION_COUNT,
  advanceBlock(diagnostic, section, locale) {
    return itSectionAdvanceBlock(getItProject(diagnostic.itProject, locale), section, locale === 'ru');
  },
  reachBlock(diagnostic, from, to, locale) {
    const project = getItProject(diagnostic.itProject, locale);
    return sectionReachBlock(from, to, (section) => itSectionAdvanceBlock(project, section, locale === 'ru'));
  },
  isReady(diagnostic, locale) {
    return itHasBillableWork(getItProject(diagnostic.itProject, locale));
  },
  readSection(draft) {
    return draft.compositionSection;
  },
  writeSection(section) {
    return { compositionSection: section };
  },
};

const constructionToolkit: CompositionToolkit = {
  slug: 'constructii',
  sectionCount: COMPOSITION_SECTION_COUNT,
  advanceBlock(diagnostic, section, locale) {
    return constructionSectionAdvanceBlock(getConstructionProject(diagnostic.constructionProject, locale), section, locale === 'ru');
  },
  reachBlock(diagnostic, from, to, locale) {
    const project = getConstructionProject(diagnostic.constructionProject, locale);
    return sectionReachBlock(from, to, (section) => constructionSectionAdvanceBlock(project, section, locale === 'ru'));
  },
  isReady(diagnostic, locale) {
    return constructionHasBillableWork(getConstructionProject(diagnostic.constructionProject, locale));
  },
  readSection(draft) {
    return draft.compositionSection;
  },
  writeSection(section) {
    return { compositionSection: section };
  },
};

function readPavingProject(diagnostic: Record<string, unknown>, locale: Locale) {
  return diagnostic.pavingProject
    ? getPavingProject(diagnostic.pavingProject)
    : migrateLegacyPavingProject(diagnostic, locale);
}

const pavingToolkit: CompositionToolkit = {
  slug: 'pavaj',
  sectionCount: COMPOSITION_SECTION_COUNT,
  advanceBlock(diagnostic, section, locale) {
    return pavingSectionAdvanceBlock(readPavingProject(diagnostic, locale), section, locale === 'ru');
  },
  reachBlock(diagnostic, from, to, locale) {
    const project = readPavingProject(diagnostic, locale);
    return sectionReachBlock(from, to, (section) => pavingSectionAdvanceBlock(project, section, locale === 'ru'));
  },
  isReady(diagnostic, locale) {
    return pavingHasBillableWork(readPavingProject(diagnostic, locale));
  },
  readSection(draft) {
    return draft.compositionSection;
  },
  writeSection(section) {
    return { compositionSection: section };
  },
};

const roofToolkit: CompositionToolkit = {
  slug: 'acoperis',
  sectionCount: COMPOSITION_SECTION_COUNT,
  advanceBlock(diagnostic, section, locale) {
    return roofSectionAdvanceBlock(getRoofProject(diagnostic.roofProject, locale), section, locale === 'ru');
  },
  reachBlock(diagnostic, from, to, locale) {
    const project = getRoofProject(diagnostic.roofProject, locale);
    return sectionReachBlock(from, to, (section) => roofSectionAdvanceBlock(project, section, locale === 'ru'));
  },
  isReady(diagnostic, locale) {
    return roofHasBillableWork(getRoofProject(diagnostic.roofProject, locale));
  },
  readSection(draft) {
    return draft.compositionSection;
  },
  writeSection(section) {
    return { compositionSection: section };
  },
};

function readSolarProject(diagnostic: Record<string, unknown>, locale: Locale) {
  return diagnostic.solarProject
    ? getSolarProject(diagnostic.solarProject)
    : migrateLegacySolarProject(diagnostic, locale);
}

const solarToolkit: CompositionToolkit = {
  slug: 'panouri-solare',
  sectionCount: COMPOSITION_SECTION_COUNT,
  advanceBlock(diagnostic, section, locale) {
    return solarSectionAdvanceBlock(readSolarProject(diagnostic, locale), section, locale === 'ru');
  },
  reachBlock(diagnostic, from, to, locale) {
    const project = readSolarProject(diagnostic, locale);
    return sectionReachBlock(from, to, (section) => solarSectionAdvanceBlock(project, section, locale === 'ru'));
  },
  isReady(diagnostic, locale) {
    return solarHasBillableWork(readSolarProject(diagnostic, locale));
  },
  readSection(draft) {
    return draft.compositionSection;
  },
  writeSection(section) {
    return { compositionSection: section };
  },
};

const webToolkit: CompositionToolkit = {
  slug: 'it-web',
  sectionCount: COMPOSITION_SECTION_COUNT,
  advanceBlock(diagnostic, section, locale) {
    return webSectionAdvanceBlock(getWebProject(diagnostic.webProject, locale), section, locale === 'ru');
  },
  reachBlock(diagnostic, from, to, locale) {
    const project = getWebProject(diagnostic.webProject, locale);
    return sectionReachBlock(from, to, (section) => webSectionAdvanceBlock(project, section, locale === 'ru'));
  },
  isReady(diagnostic, locale) {
    return webHasBillableWork(getWebProject(diagnostic.webProject, locale));
  },
  readSection(draft) {
    return draft.compositionSection;
  },
  writeSection(section) {
    return { compositionSection: section };
  },
};

export function compositionToolkitFor(slug: string | undefined): CompositionToolkit | null {
  if (slug === facadeToolkit.slug) return facadeToolkit;
  if (slug === finishingToolkit.slug) return finishingToolkit;
  if (slug === electricalToolkit.slug) return electricalToolkit;
  if (slug === plumbingToolkit.slug) return plumbingToolkit;
  if (slug === climateToolkit.slug) return climateToolkit;
  if (slug === windowsDoorsToolkit.slug) return windowsDoorsToolkit;
  if (slug === hardwareToolkit.slug) return hardwareToolkit;
  if (slug === constructionToolkit.slug) return constructionToolkit;
  if (slug === roofToolkit.slug) return roofToolkit;
  if (slug === pavingToolkit.slug) return pavingToolkit;
  if (slug === webToolkit.slug) return webToolkit;
  if (slug === solarToolkit.slug) return solarToolkit;
  return null;
}
