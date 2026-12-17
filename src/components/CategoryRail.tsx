import { AppWindow, Building2, ChevronRight, Code, Droplets, Fan, Grid2x2, Hammer, House, Layers3, Monitor, Paintbrush, Sun, Zap, type LucideIcon } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import type { Category, Locale } from '../types';
import { CategoryIllustration } from './CategoryIllustration';

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  santehnika: Droplets,
  elektrika: Zap,
  clima: Fan,
  'lucrari-finisaj': Paintbrush,
  acoperis: House,
  fatade: Building2,
  'okna-dveri': AppWindow,
  'it-hardware': Monitor,
  'it-web': Code,
  'panouri-solare': Sun,
  constructii: Hammer,
  pavaj: Grid2x2,
};

type CategoryArtSpec = {
  src: string;
  flip?: boolean;
  scale?: number;
};

const CATEGORY_ARTS: Record<string, CategoryArtSpec> = {
  santehnika: { src: '/arts/cards/santehnik.png', flip: true },
  elektrika: { src: '/arts/cards/electric.png', flip: true, scale: 1.05 },
  clima: { src: '/arts/cards/clima.png', flip: true, scale: 1.04 },
  'lucrari-finisaj': { src: '/arts/cards/otdelka.png' },
  acoperis: { src: '/arts/cards/kriwa.png', flip: true, scale: 1.1 },
  fatade: { src: '/arts/cards/facade.png', flip: true },
  'okna-dveri': { src: '/arts/cards/oknodveri.png' },
  'it-hardware': { src: '/arts/cards/it.png' },
  'it-web': { src: '/arts/cards/web.png', scale: 1.05 },
  'panouri-solare': { src: '/arts/cards/panel-solar.png', flip: true, scale: 1.05 },
  constructii: { src: '/arts/cards/construction.png' },
  pavaj: { src: '/arts/cards/bruschatka.png', scale: 1.13 },
};

type Props = {
  variant?: 'rail' | 'screen';
  locale?: Locale;
  title: string;
  categories: Category[];
  selected: string;
  onSelect: (slug: string) => void;
  onPreview?: (slug: string | null) => void;
  headerTools?: ReactNode;
};

export function CategoryRail({
  variant = 'rail',
  locale = 'ru',
  title,
  categories,
  selected,
  onSelect,
  onPreview,
  headerTools,
}: Props) {
  const ru = locale === 'ru';

  return (
    <aside className={`category-rail ${variant === 'screen' ? 'category-screen' : ''}`} aria-label={title}>
      <div className="rail-heading">
        <h2><Layers3 size={16} />{title}</h2>
        <span>{categories.length}</span>
      </div>

      {variant === 'screen' && (
        <div className="category-screen-toolbar">
          <div className="category-screen-title">
            <strong>{ru ? 'Выберите категорию' : 'Alegeți categoria'}</strong>
          </div>
          {headerTools && <div className="category-screen-tools">{headerTools}</div>}
        </div>
      )}

      <div className="category-list">
        {categories.map((category) => {
          const screenArt = variant === 'screen' ? CATEGORY_ARTS[category.slug] : undefined;
          return (
            <button
              key={category.slug}
              type="button"
              className={`category-item ${selected === category.slug ? 'active' : ''} ${screenArt ? 'has-custom-art' : ''}`}
              onClick={() => onSelect(category.slug)}
              onPointerEnter={() => onPreview?.(category.slug)}
              onPointerLeave={() => onPreview?.(null)}
              onFocus={() => onPreview?.(category.slug)}
              onBlur={() => onPreview?.(null)}
              aria-pressed={selected === category.slug}
            >
              {variant === 'rail' && <span className="category-art"><CategoryIllustration slug={category.slug} /></span>}
              {variant === 'screen' && !screenArt && <CategoryMark slug={category.slug} />}
              {screenArt && (
                <span
                  className={`category-card-art ${screenArt.flip ? 'is-flipped' : ''}`}
                  style={screenArt.scale ? ({ '--art-scale': screenArt.scale } as CSSProperties) : undefined}
                  aria-hidden="true"
                >
                  <img src={screenArt.src} alt="" loading="eager" decoding="async" draggable={false} />
                </span>
              )}
              <span className="category-copy">
                <strong>{category.name}</strong>
              </span>
              {variant === 'screen' && selected === category.slug && (
                <span className="category-selected">{ru ? 'Выбрано' : 'Selectat'}</span>
              )}
              <ChevronRight className="category-arrow" size={15} aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </aside>
  );
}

export function CategoryMark({ slug }: { slug: string }) {
  const Icon = CATEGORY_ICONS[slug] ?? Layers3;
  return <Icon className="category-mark" size={18} strokeWidth={1.75} aria-hidden="true" />;
}
