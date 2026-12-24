import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, ChevronDown, Pencil, Trash2, X } from 'lucide-react';
import { CATEGORIES, normalizeCategory } from '../constants/lists';
import type { CategoryValue, ListType, ShoppingItem } from '../types/shopping';

interface ItemRowProps {
  item: ShoppingItem;
  listType: ListType;
  showCategorySelector: boolean;
  onToggle: (item: ShoppingItem) => void;
  onUpdate: (id: string, updates: { name: string; qty: string }) => Promise<boolean>;
  onCategoryChange: (id: string, category: CategoryValue) => void;
  onDelete: (item: ShoppingItem) => void;
}

const CHECKBOX_ACTIVE: Record<ListType, string> = {
  main: 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500',
  dont_buy: 'border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-500',
  grandma: 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500',
};

const CHECKBOX_HOVER: Record<ListType, string> = {
  main: 'hover:border-emerald-500',
  dont_buy: 'hover:border-rose-500',
  grandma: 'hover:border-blue-500',
};

export function ItemRow({
  item,
  listType,
  showCategorySelector,
  onToggle,
  onUpdate,
  onCategoryChange,
  onDelete,
}: ItemRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(item.name);
  const [editQty, setEditQty] = useState(item.qty);
  const [saving, setSaving] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      nameRef.current?.focus();
      nameRef.current?.select();
    }
  }, [isEditing]);

  const startEdit = () => {
    setEditName(item.name);
    setEditQty(item.qty);
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setEditName(item.name);
    setEditQty(item.qty);
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!editName.trim() || saving) return;

    if (editName.trim() === item.name && editQty.trim() === item.qty) {
      setIsEditing(false);
      return;
    }

    setSaving(true);
    const ok = await onUpdate(item.id, { name: editName, qty: editQty });
    setSaving(false);
    if (ok) {
      setIsEditing(false);
    }
  };

  const currentCategory = normalizeCategory(item.category);

  if (isEditing) {
    return (
      <li className="border-b border-slate-100 bg-slate-50/80 px-3 py-2.5 last:border-b-0 dark:border-slate-800/80 dark:bg-slate-800/40">
        <form
          onSubmit={handleSave}
          onKeyDown={(e) => {
            if (e.key === 'Escape') cancelEdit();
          }}
          className="flex flex-wrap items-center gap-2"
        >
          <input
            ref={nameRef}
            id={`edit-name-${item.id}`}
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            placeholder="שם המוצר..."
            aria-label="ערוך שם מוצר"
            className="min-w-0 flex-[2] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
          />
          <input
            id={`edit-qty-${item.id}`}
            type="text"
            value={editQty}
            onChange={(e) => setEditQty(e.target.value)}
            placeholder="כמות..."
            aria-label="ערוך כמות"
            className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
          />
          <div className="flex items-center gap-1">
            <button
              type="submit"
              disabled={saving || !editName.trim()}
              aria-label="שמור שינויים"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={cancelEdit}
              aria-label="בטל עריכה"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li
      className={`group flex items-center gap-3 border-b border-slate-100 px-3 py-2.5 transition-colors last:border-b-0 hover:bg-slate-50/80 dark:border-slate-800/70 dark:hover:bg-slate-800/40 ${
        item.checked ? 'opacity-60' : ''
      }`}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={item.checked}
        aria-label={item.checked ? `בטל סימון עבור ${item.name}` : `סמן את ${item.name}`}
        onClick={() => onToggle(item)}
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all duration-150 ${
          item.checked
            ? CHECKBOX_ACTIVE[listType]
            : `border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900 ${CHECKBOX_HOVER[listType]}`
        }`}
      >
        {item.checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
      </button>

      <div
        className="min-w-0 flex-1"
        onDoubleClick={startEdit}
        title="לחיצה כפולה לעריכה"
      >
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span
            className={`break-words text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100 ${
              item.checked ? 'line-through text-slate-500 dark:text-slate-400' : ''
            }`}
          >
            {item.name}
          </span>
          {item.qty && (
            <span className="inline-flex items-center rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {item.qty}
            </span>
          )}
        </div>

        {showCategorySelector && (
          <div className="mt-1.5 inline-flex items-center">
            <div className="relative inline-flex items-center">
              <select
                id={`cat-${item.id}`}
                value={currentCategory}
                aria-label={`שנה קטגוריה עבור ${item.name}`}
                onChange={(e) =>
                  onCategoryChange(item.id, e.target.value as CategoryValue)
                }
                className="max-w-full cursor-pointer appearance-none rounded-lg border border-slate-200/90 bg-slate-50 py-0.5 pe-6 ps-2 text-[11px] font-medium text-slate-600 outline-none transition hover:border-slate-300 focus:border-emerald-500 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:border-slate-600"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.emoji} {cat.value}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 end-1.5 h-3 w-3 -translate-y-1/2 text-slate-400" />
            </div>
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={startEdit}
          aria-label={`ערוך ${item.name}`}
          title="ערוך"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(item)}
          aria-label={`מחק ${item.name}`}
          title="מחק"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-500 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </li>
  );
}
