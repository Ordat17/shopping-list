import { useRef, useState, type FormEvent } from 'react';
import { ChevronDown, Loader2, Plus } from 'lucide-react';
import { CATEGORIES, DEFAULT_CATEGORY, LIST_META } from '../constants/lists';
import type { CategoryValue, ListType } from '../types/shopping';

interface AddItemFormProps {
  listType: ListType;
  onAdd: (params: {
    name: string;
    qty: string;
    category: CategoryValue;
  }) => Promise<boolean>;
}

const BUTTON_THEME: Record<ListType, string> = {
  main: 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20 focus-visible:ring-emerald-500',
  dont_buy: 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/20 focus-visible:ring-rose-500',
  grandma: 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20 focus-visible:ring-blue-500',
};

const FOCUS_RING: Record<ListType, string> = {
  main: 'focus:border-emerald-500 focus:ring-emerald-500/20 dark:focus:border-emerald-400',
  dont_buy: 'focus:border-rose-500 focus:ring-rose-500/20 dark:focus:border-rose-400',
  grandma: 'focus:border-blue-500 focus:ring-blue-500/20 dark:focus:border-blue-400',
};

export function AddItemForm({ listType, onAdd }: AddItemFormProps) {
  const [name, setName] = useState('');
  const [qty, setQty] = useState('');
  const [category, setCategory] = useState<CategoryValue>(DEFAULT_CATEGORY);
  const [submitting, setSubmitting] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const meta = LIST_META[listType];
  const isMain = listType === 'main';
  const focusClass = FOCUS_RING[listType];

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || submitting) return;

    setSubmitting(true);
    const ok = await onAdd({ name, qty, category });
    setSubmitting(false);

    if (ok) {
      setName('');
      setQty('');
      nameInputRef.current?.focus();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2.5">
      <div className="flex gap-2">
        <input
          ref={nameInputRef}
          id="itemName"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={meta.placeholder}
          autoComplete="off"
          className={`min-w-0 flex-[2] rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-800 ${focusClass}`}
        />
        <input
          id="itemQty"
          type="text"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          placeholder="כמות..."
          autoComplete="off"
          className={`min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-800 ${focusClass}`}
        />
      </div>

      {isMain && (
        <div className="relative">
          <select
            id="itemCategory"
            aria-label="קטגוריה"
            value={category}
            onChange={(e) => setCategory(e.target.value as CategoryValue)}
            className={`w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pe-9 ps-3.5 text-sm font-medium text-slate-800 outline-none transition focus:bg-white focus:ring-2 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-100 dark:focus:bg-slate-800 ${focusClass}`}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.emoji} {cat.value}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 end-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || !name.trim()}
        className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-sm transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-55 ${BUTTON_THEME[listType]}`}
      >
        {submitting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Plus className="h-4 w-4" />
        )}
        <span>{meta.buttonText}</span>
      </button>
    </form>
  );
}
