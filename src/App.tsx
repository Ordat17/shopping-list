import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCheck,
  PackageOpen,
  RefreshCw,
  SearchX,
  Trash2,
} from 'lucide-react';
import { Header } from './components/Header';
import { AuthCard } from './components/AuthCard';
import { ListTabs } from './components/ListTabs';
import { AddItemForm } from './components/AddItemForm';
import { SearchAndFilters } from './components/SearchAndFilters';
import { CategorySection } from './components/CategorySection';
import { ItemRow } from './components/ItemRow';
import { Toast } from './components/Toast';
import {
  CATEGORIES,
  LIST_META,
  normalizeCategory,
  normalizeListType,
} from './constants/lists';
import { useShoppingItems } from './hooks/useShoppingItems';
import { useTheme } from './hooks/useTheme';
import type {
  CategoryValue,
  ListType,
  ShoppingItem,
  ToastMessage,
} from './types/shopping';

const FAMILY_CODE_KEY = 'family_code';
const ACTIVE_LIST_KEY = 'active_list_type';

function sortShoppingItems(items: ShoppingItem[]): ShoppingItem[] {
  return [...items].sort((a, b) => {
    if (a.checked !== b.checked) return a.checked ? 1 : -1;
    return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
  });
}

const CARD_ACCENT_STRIP: Record<ListType, string> = {
  main: 'from-emerald-500 to-teal-500',
  dont_buy: 'from-rose-500 to-red-500',
  grandma: 'from-blue-500 to-sky-500',
};

const PROGRESS_BAR_COLOR: Record<ListType, string> = {
  main: 'bg-emerald-500',
  dont_buy: 'bg-rose-500',
  grandma: 'bg-blue-500',
};

export function App() {
  const { theme, toggleTheme } = useTheme();

  const [familyCode, setFamilyCode] = useState<string>(() => {
    try {
      return localStorage.getItem(FAMILY_CODE_KEY) || '';
    } catch {
      return '';
    }
  });

  const [activeList, setActiveList] = useState<ListType>(() => {
    try {
      return normalizeListType(localStorage.getItem(ACTIVE_LIST_KEY));
    } catch {
      return 'main';
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<CategoryValue | 'all'>('all');
  const [collapsedCategories, setCollapsedCategories] = useState<Set<CategoryValue>>(
    () => new Set(),
  );
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const {
    items,
    status,
    error,
    isInitialLoading,
    isRefreshing,
    clearError,
    refresh,
    addItem,
    toggleItem,
    updateItem,
    updateItemCategory,
    deleteItem,
    clearCheckedItems,
    restoreItems,
  } = useShoppingItems(familyCode);

  const showToast = useCallback((next: Omit<ToastMessage, 'id'>) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...next });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 6000);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleLogin = (code: string) => {
    try {
      localStorage.setItem(FAMILY_CODE_KEY, code);
    } catch {
      // ignore storage errors
    }
    setFamilyCode(code);
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem(FAMILY_CODE_KEY);
    } catch {
      // ignore storage errors
    }
    setFamilyCode('');
    setSearchQuery('');
    setActiveCategoryFilter('all');
    dismissToast();
  };

  const handleSelectList = (listType: ListType) => {
    setActiveList(listType);
    try {
      localStorage.setItem(ACTIVE_LIST_KEY, listType);
    } catch {
      // ignore storage errors
    }
  };

  const openCountsByList = useMemo<Record<ListType, number>>(() => {
    const counts: Record<ListType, number> = { main: 0, dont_buy: 0, grandma: 0 };
    for (const item of items) {
      if (!item.checked) {
        counts[item.list_type] += 1;
      }
    }
    return counts;
  }, [items]);

  const currentListItems = useMemo(
    () => items.filter((item) => item.list_type === activeList),
    [items, activeList],
  );

  const mainCountsByCategory = useMemo(() => {
    const map: Partial<Record<CategoryValue, number>> = {};
    if (activeList !== 'main') return map;
    for (const item of currentListItems) {
      const cat = normalizeCategory(item.category);
      map[cat] = (map[cat] ?? 0) + 1;
    }
    return map;
  }, [activeList, currentListItems]);

  // Reset category filter if selected category becomes empty
  useEffect(() => {
    if (
      activeCategoryFilter !== 'all' &&
      !mainCountsByCategory[activeCategoryFilter]
    ) {
      setActiveCategoryFilter('all');
    }
  }, [activeCategoryFilter, mainCountsByCategory]);

  const isMain = activeList === 'main';
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isFiltered = isMain && (normalizedQuery.length > 0 || activeCategoryFilter !== 'all');

  const filteredItems = useMemo(() => {
    if (!isMain) return sortShoppingItems(currentListItems);

    return sortShoppingItems(
      currentListItems.filter((item) => {
        const cat = normalizeCategory(item.category);
        if (activeCategoryFilter !== 'all' && cat !== activeCategoryFilter) {
          return false;
        }
        if (!normalizedQuery) return true;
        const haystack = `${item.name} ${item.qty} ${cat}`.toLowerCase();
        return haystack.includes(normalizedQuery);
      }),
    );
  }, [isMain, currentListItems, activeCategoryFilter, normalizedQuery]);

  const totalInList = currentListItems.length;
  const checkedInList = currentListItems.filter((i) => i.checked).length;
  const openInList = totalInList - checkedInList;
  const progressPercent = totalInList > 0 ? Math.round((checkedInList / totalInList) * 100) : 0;

  const groupedMainCategories = useMemo(() => {
    if (!isMain) return [];
    return CATEGORIES.map((cat) => ({
      category: cat,
      items: filteredItems.filter((i) => normalizeCategory(i.category) === cat.value),
    })).filter((group) => group.items.length > 0);
  }, [isMain, filteredItems]);

  const handleToggleCollapse = (cat: CategoryValue) => {
    setCollapsedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) {
        next.delete(cat);
      } else {
        next.add(cat);
      }
      return next;
    });
  };

  const handleAddItem = async (params: {
    name: string;
    qty: string;
    category: CategoryValue;
  }) => {
    const ok = await addItem({
      listType: activeList,
      name: params.name,
      qty: params.qty,
      category: params.category,
    });

    if (ok && isMain) {
      if (activeCategoryFilter !== 'all' && activeCategoryFilter !== params.category) {
        setActiveCategoryFilter('all');
      }
      if (collapsedCategories.has(params.category)) {
        setCollapsedCategories((prev) => {
          const next = new Set(prev);
          next.delete(params.category);
          return next;
        });
      }
    }
    return ok;
  };

  const handleDeleteItem = async (item: ShoppingItem) => {
    const deleted = await deleteItem(item);
    if (deleted) {
      showToast({
        text: `"${deleted.name}" נמחק מהרשימה`,
        undoLabel: 'בטל',
        onUndo: () => restoreItems([deleted]),
      });
    }
  };

  const handleClearChecked = async () => {
    const deletedList = await clearCheckedItems(activeList);
    if (deletedList.length > 0) {
      showToast({
        text: `נוקו ${deletedList.length} פריטים שסומנו`,
        undoLabel: 'שחזר',
        onUndo: () => restoreItems(deletedList),
      });
    }
  };

  const clearMainFilters = () => {
    setSearchQuery('');
    setActiveCategoryFilter('all');
  };

  const listMeta = LIST_META[activeList];

  return (
    <div className="min-h-dvh pb-20">
      <Header
        status={status}
        isAuthenticated={Boolean(familyCode)}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogout={handleLogout}
      />

      <main className="mx-auto max-w-lg px-4 pt-4">
        {error && (
          <div
            role="alert"
            className="animate-slide-up mb-3 flex items-start justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800 dark:border-rose-900/80 dark:bg-rose-950/60 dark:text-rose-200"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={clearError}
              className="text-xs font-bold underline underline-offset-2"
            >
              סגור
            </button>
          </div>
        )}

        {!familyCode ? (
          <AuthCard onSubmit={handleLogin} />
        ) : (
          <div className="space-y-3.5">
            <ListTabs
              activeList={activeList}
              counts={openCountsByList}
              onSelect={handleSelectList}
            />

            {/* Main Composer Card */}
            <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900">
              <div
                className={`h-1 w-full bg-gradient-to-l ${CARD_ACCENT_STRIP[activeList]}`}
              />
              <div className="p-4">
                {listMeta.bannerText && (
                  <div className="mb-3 rounded-xl border border-rose-200/80 bg-rose-50 px-3 py-2 text-center text-xs font-semibold text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-200">
                    {listMeta.bannerText}
                  </div>
                )}

                <AddItemForm listType={activeList} onAdd={handleAddItem} />

                {isMain && (
                  <div className="mt-4 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                    <SearchAndFilters
                      query={searchQuery}
                      onQueryChange={setSearchQuery}
                      activeCategory={activeCategoryFilter}
                      onCategoryChange={setActiveCategoryFilter}
                      countsByCategory={mainCountsByCategory}
                      totalCount={totalInList}
                    />
                  </div>
                )}
              </div>
            </section>

            {/* Summary Toolbar + Progress */}
            <div className="space-y-2 px-0.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="font-semibold text-slate-600 dark:text-slate-400">
                  {totalInList === 0 ? (
                    <span>אין פריטים ברשימה</span>
                  ) : isFiltered ? (
                    <span>
                      מוצגים {filteredItems.length} מתוך {totalInList} פריטים
                    </span>
                  ) : checkedInList > 0 ? (
                    <span className="inline-flex items-center gap-1.5">
                      <span>{openInList} פתוחים</span>
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                        <CheckCheck className="h-3.5 w-3.5" />
                        {checkedInList} סומנו
                      </span>
                    </span>
                  ) : (
                    <span>{openInList} פריטים ברשימה</span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {checkedInList > 0 && (
                    <button
                      type="button"
                      onClick={handleClearChecked}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/80 px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>נקה מסומנים ({checkedInList})</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => void refresh()}
                    disabled={isRefreshing}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    <RefreshCw
                      className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`}
                    />
                    <span>רענן</span>
                  </button>
                </div>
              </div>

              {totalInList > 0 && !isFiltered && (
                <div
                  className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800"
                  aria-label={`התקדמות קניות: ${progressPercent}%`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${PROGRESS_BAR_COLOR[activeList]}`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              )}
            </div>

            {/* List Body */}
            {isInitialLoading ? (
              <div className="space-y-2.5">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-14 animate-pulse rounded-2xl border border-slate-200/60 bg-white dark:border-slate-800 dark:bg-slate-900"
                  />
                ))}
              </div>
            ) : totalInList === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/80 bg-white/60 px-6 py-10 text-center dark:border-slate-700/80 dark:bg-slate-900/40">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                  <PackageOpen className="h-6 w-6" />
                </div>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                  {listMeta.emptyTitle}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {listMeta.emptySubtitle}
                </p>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/80 bg-white/60 px-6 py-10 text-center dark:border-slate-700/80 dark:bg-slate-900/40">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                  <SearchX className="h-6 w-6" />
                </div>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                  לא נמצאו מוצרים התואמים לחיפוש
                </p>
                <button
                  type="button"
                  onClick={clearMainFilters}
                  className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200 transition hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800"
                >
                  נקה חיפוש וסינון
                </button>
              </div>
            ) : isMain ? (
              <div className="space-y-3">
                {groupedMainCategories.map(({ category, items: catItems }) => (
                  <CategorySection
                    key={category.value}
                    category={category}
                    items={catItems}
                    isCollapsed={collapsedCategories.has(category.value)}
                    onToggleCollapse={handleToggleCollapse}
                    onToggleItem={toggleItem}
                    onUpdateItem={updateItem}
                    onCategoryChange={updateItemCategory}
                    onDeleteItem={handleDeleteItem}
                  />
                ))}
              </div>
            ) : (
              <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                <ul>
                  {filteredItems.map((item) => (
                    <ItemRow
                      key={item.id}
                      item={item}
                      listType={activeList}
                      showCategorySelector={false}
                      onToggle={toggleItem}
                      onUpdate={updateItem}
                      onCategoryChange={updateItemCategory}
                      onDelete={handleDeleteItem}
                    />
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </main>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
