import { CheckCircle2, ChevronDown } from 'lucide-react';
import type { CategoryMeta } from '../constants/lists';
import type { CategoryValue, ShoppingItem } from '../types/shopping';
import { ItemRow } from './ItemRow';

interface CategorySectionProps {
  category: CategoryMeta;
  items: ShoppingItem[];
  isCollapsed: boolean;
  onToggleCollapse: (category: CategoryValue) => void;
  onToggleItem: (item: ShoppingItem) => void;
  onUpdateItem: (id: string, updates: { name: string; qty: string }) => Promise<boolean>;
  onCategoryChange: (id: string, category: CategoryValue) => void;
  onDeleteItem: (item: ShoppingItem) => void;
}

export function CategorySection({
  category,
  items,
  isCollapsed,
  onToggleCollapse,
  onToggleItem,
  onUpdateItem,
  onCategoryChange,
  onDeleteItem,
}: CategorySectionProps) {
  const openCount = items.filter((i) => !i.checked).length;
  const allDone = openCount === 0;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs transition-colors dark:border-slate-800 dark:bg-slate-900">
      <button
        type="button"
        onClick={() => onToggleCollapse(category.value)}
        aria-expanded={!isCollapsed}
        className={`flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-start transition-colors ${
          allDone
            ? 'bg-slate-50/90 text-slate-500 hover:bg-slate-100/80 dark:bg-slate-800/50 dark:text-slate-400 dark:hover:bg-slate-800'
            : 'bg-emerald-50/70 text-emerald-900 hover:bg-emerald-50 dark:bg-emerald-950/35 dark:text-emerald-200 dark:hover:bg-emerald-950/55'
        } ${!isCollapsed ? 'border-b border-slate-100 dark:border-slate-800' : ''}`}
      >
        <div className="flex items-center gap-2">
          <span className="text-base leading-none" aria-hidden="true">
            {category.emoji}
          </span>
          <span className="text-sm font-bold">{category.value}</span>
        </div>

        <div className="flex items-center gap-2">
          {allDone ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
              <CheckCircle2 className="h-3 w-3" />
              <span>הושלם ({items.length})</span>
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200/80 dark:bg-slate-900 dark:text-emerald-300 dark:ring-emerald-800/70">
              {openCount === items.length ? items.length : `${openCount}/${items.length}`}
            </span>
          )}
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
              isCollapsed ? '-rotate-90' : 'rotate-0'
            }`}
          />
        </div>
      </button>

      {!isCollapsed && (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800/70">
          {items.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              listType="main"
              showCategorySelector
              onToggle={onToggleItem}
              onUpdate={onUpdateItem}
              onCategoryChange={onCategoryChange}
              onDelete={onDeleteItem}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
