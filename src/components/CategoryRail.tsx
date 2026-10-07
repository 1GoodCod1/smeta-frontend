import { ChevronRight, Layers3, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Category } from '../types';

type Props = {
  title: string;
  searchLabel: string;
  categories: Category[];
  selected: string;
  onSelect: (slug: string) => void;
};

export function CategoryRail({ title, searchLabel, categories, selected, onSelect }: Props) {
  const [search, setSearch] = useState('');
  const visible = useMemo(
    () => categories.filter((category) => category.name.toLowerCase().includes(search.trim().toLowerCase())),
    [categories, search],
  );

  return (
    <aside className="category-rail" aria-label={title}>
      <div className="rail-heading">
        <h2><Layers3 size={16} />{title}</h2>
        <span>{categories.length}</span>
      </div>
      <label className="search-field">
        <Search size={17} aria-hidden="true" />
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={searchLabel} />
      </label>
      <div className="category-list">
        {visible.map((category) => (
          <button
            key={category.slug}
            type="button"
            className={`category-item ${selected === category.slug ? 'active' : ''}`}
            onClick={() => onSelect(category.slug)}
            aria-pressed={selected === category.slug}
          >
            <img src={`/categories/${category.image}`} alt="" />
            <span className="category-copy"><strong>{category.name}</strong></span>
            <ChevronRight className="category-arrow" size={15} aria-hidden="true" />
          </button>
        ))}
      </div>
    </aside>
  );
}
