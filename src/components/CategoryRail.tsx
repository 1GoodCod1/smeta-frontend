import { ChevronRight, Layers3 } from 'lucide-react';
import type { Category, Locale } from '../types';
import { CategoryIllustration } from './CategoryIllustration';

type Props = {
  variant?: 'rail' | 'screen';
  locale?: Locale;
  title: string;
  categories: Category[];
  selected: string;
  onSelect: (slug: string) => void;
  onPreview?: (slug: string | null) => void;
};

export function CategoryRail({
  variant = 'rail',
  locale = 'ru',
  title,
  categories,
  selected,
  onSelect,
  onPreview,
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
          <span className="category-screen-count"><b>{categories.length}</b>{ru ? 'направлений' : 'direcții'}</span>
        </div>
      )}

      <div className="category-list">
        {categories.map((category) => (
          <button
            key={category.slug}
            type="button"
            className={`category-item ${selected === category.slug ? 'active' : ''}`}
            onClick={() => onSelect(category.slug)}
            onPointerEnter={() => onPreview?.(category.slug)}
            onPointerLeave={() => onPreview?.(null)}
            onFocus={() => onPreview?.(category.slug)}
            onBlur={() => onPreview?.(null)}
            aria-pressed={selected === category.slug}
          >
            {variant === 'rail' && <span className="category-art"><CategoryIllustration slug={category.slug} /></span>}
            <span className="category-copy">
              <strong>{category.name}</strong>
              {variant === 'screen' && (
                <small>{category.moduleCount} {ru ? 'разделов' : 'module'} · {category.fieldCount} {ru ? 'параметров' : 'parametri'}</small>
              )}
            </span>
            <ChevronRight className="category-arrow" size={15} aria-hidden="true" />
          </button>
        ))}
      </div>
    </aside>
  );
}
