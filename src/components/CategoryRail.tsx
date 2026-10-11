import { ChevronRight, Layers3 } from 'lucide-react';
import type { Category } from '../types';
import type { Locale } from '../types';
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

export function CategoryRail({ variant = 'rail', locale = 'ru', title, categories, selected, onSelect, onPreview }: Props) {
  return (
    <aside className={`category-rail ${variant === 'screen' ? 'category-screen' : ''}`} aria-label={title}>
      <div className="rail-heading">
        <h2><Layers3 size={16} />{title}</h2>
        <span>{categories.length}</span>
      </div>
      <div className="category-list">
        {categories.map((category, index) => (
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
            <span className="category-art"><CategoryIllustration slug={category.slug} /></span>
            {variant === 'screen' && <i className="category-index">{String(index + 1).padStart(2, '0')}</i>}
            <span className="category-copy">
              <strong>{category.name}</strong>
              {variant === 'screen' && <small>{category.moduleCount} {locale === 'ru' ? 'разделов' : 'module'} · {category.fieldCount} {locale === 'ru' ? 'параметров' : 'parametri'}</small>}
            </span>
            <ChevronRight className="category-arrow" size={15} aria-hidden="true" />
          </button>
        ))}
      </div>
    </aside>
  );
}
