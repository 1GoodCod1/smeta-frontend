/** Shared section index for category composition wizards (object → measure → system → works → review). */

export const COMPOSITION_SECTION_COUNT = 5;
export type CompositionSection = 1 | 2 | 3 | 4 | 5;

export function parseCompositionSection(value: unknown): CompositionSection {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (Number.isFinite(parsed) && parsed >= 1 && parsed <= COMPOSITION_SECTION_COUNT) {
    return parsed as CompositionSection;
  }
  return 1;
}

/** First blocking message when moving forward from `from` to `to`. Backward moves are always allowed. */
export function sectionReachBlock(
  from: CompositionSection,
  to: CompositionSection,
  advanceBlock: (section: CompositionSection) => string | undefined,
): string | undefined {
  if (to <= from) return undefined;
  for (let section = from; section < to; section += 1) {
    const block = advanceBlock(section as CompositionSection);
    if (block) return block;
  }
  return undefined;
}
