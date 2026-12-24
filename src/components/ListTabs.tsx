import { Ban, Heart, ShoppingCart } from 'lucide-react';
import { LIST_META, LIST_TYPES } from '../constants/lists';
import type { ListType } from '../types/shopping';

interface ListTabsProps {
  activeList: ListType;
  counts: Record<ListType, number>;
  onSelect: (listType: ListType) => void;
}

const TAB_STYLES: Record<
  ListType,
  {
    activeCard: string;
    activeBadge: string;
    Icon: typeof ShoppingCart;
  }
> = {
  main: {
    activeCard:
      'bg-emerald-50 text-emerald-800 border-emerald-500/80 shadow-xs dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-500/60',
    activeBadge: 'bg-emerald-600 text-white dark:bg-emerald-500',
    Icon: ShoppingCart,
  },
  dont_buy: {
    activeCard:
      'bg-rose-50 text-rose-800 border-rose-500/80 shadow-xs dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-500/60',
    activeBadge: 'bg-rose-600 text-white dark:bg-rose-500',
    Icon: Ban,
  },
  grandma: {
    activeCard:
      'bg-blue-50 text-blue-800 border-blue-500/80 shadow-xs dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-500/60',
    activeBadge: 'bg-blue-600 text-white dark:bg-blue-500',
    Icon: Heart,
  },
};

export function ListTabs({ activeList, counts, onSelect }: ListTabsProps) {
  return (
    <div
      className="grid grid-cols-3 gap-2"
      role="tablist"
      aria-label="בחירת רשימה"
    >
      {LIST_TYPES.map((type) => {
        const isActive = activeList === type;
        const meta = LIST_META[type];
        const { activeCard, activeBadge, Icon } = TAB_STYLES[type];

        return (
          <button
            key={type}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(type)}
            className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border px-2 py-2.5 text-center transition-all duration-150 ${
              isActive
                ? activeCard
                : 'border-slate-200/90 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800/80'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span
                className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                  isActive
                    ? activeBadge
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {counts[type]}
              </span>
            </div>
            <span className="text-xs font-bold leading-tight">{meta.label}</span>
          </button>
        );
      })}
    </div>
  );
}
