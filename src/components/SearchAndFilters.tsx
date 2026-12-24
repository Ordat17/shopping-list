import { Search, X } from 'lucide-react';
import { CATEGORIES } from '../constants/lists';
import type { CategoryValue } from '../types/shopping';

interface SearchAndFiltersProps {
  query: string;
  onQueryChange: (value: string) => void;
  activeCategory: CategoryValue | 'all';
  onCategoryChange: (value: CategoryValue | 'all') => void;
  countsByCategory: Partial<Record<CategoryValue, number>>;
  totalCount: number;
}

export function SearchAndFilters({
  query,
  onQueryChange,
  activeCategory,
  onCategoryChange,
  countsByCategory,
  totalCount,
}: SearchAndFiltersProps) {
  const presentCategories = CATEGORIES.filter(
    (cat) => (countsByCategory[cat.value] ?? 0) > 0,
  );

  return (
    <div className="space-y-2.5">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          id="searchInput"
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && query) {
              onQueryChange('');
            }
          }}
          placeholder="חיפוש מוצר או קטגוריה..."
          aria-label="חיפוש ברשימת קניות"
          autoComplete="off"
          className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2 pe-9 ps-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-emerald-400 dark:focus:bg-slate-800"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            aria-label="נקה חיפוש"
            className="absolute top-1/2 end-2.5 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-slate-200 text-slate-600 transition hover:bg-slate-300 hover:text-slate-900 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {presentCategories.length > 1 && (
        <div
          className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap"
          role="group"
          aria-label="סינון לפי קטגוריה"
        >
          <button
            type="button"
            onClick={() => onCategoryChange('all')}
            className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition ${
              activeCategory === 'all'
                ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-500/70 dark:bg-emerald-950/70 dark:text-emerald-200'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            הכל ({totalCount})
          </button>

          {presentCategories.map((cat) => {
            const isActive = activeCategory === cat.value;
            const count = countsByCategory[cat.value] ?? 0;

            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => onCategoryChange(isActive ? 'all' : cat.value)}
                className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  isActive
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-500/70 dark:bg-emerald-950/70 dark:text-emerald-200'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {cat.emoji} {cat.value} ({count})
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
