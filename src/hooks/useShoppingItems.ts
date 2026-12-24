import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import { createFamilySupabaseClient } from '../lib/supabase';
import { DEFAULT_CATEGORY, normalizeCategory, normalizeListType } from '../constants/lists';
import type {
  CategoryValue,
  ConnectionStatus,
  ListType,
  ShoppingItem,
} from '../types/shopping';

const POLL_INTERVAL_MS = 10000;

interface UseShoppingItemsResult {
  items: ShoppingItem[];
  status: ConnectionStatus;
  error: string | null;
  isInitialLoading: boolean;
  isRefreshing: boolean;
  clearError: () => void;
  refresh: () => Promise<void>;
  addItem: (params: {
    listType: ListType;
    name: string;
    qty: string;
    category?: CategoryValue;
  }) => Promise<boolean>;
  toggleItem: (item: ShoppingItem) => Promise<void>;
  updateItem: (id: string, updates: { name: string; qty: string }) => Promise<boolean>;
  updateItemCategory: (id: string, category: CategoryValue) => Promise<void>;
  deleteItem: (item: ShoppingItem) => Promise<ShoppingItem | null>;
  clearCheckedItems: (listType: ListType) => Promise<ShoppingItem[]>;
  restoreItems: (deletedItems: ShoppingItem[]) => Promise<void>;
}

function normalizeRow(raw: Record<string, unknown>): ShoppingItem {
  return {
    id: String(raw.id ?? ''),
    list_code: String(raw.list_code ?? ''),
    list_type: normalizeListType(typeof raw.list_type === 'string' ? raw.list_type : 'main'),
    name: String(raw.name ?? ''),
    qty: typeof raw.qty === 'string' ? raw.qty : '',
    category: normalizeCategory(typeof raw.category === 'string' ? raw.category : DEFAULT_CATEGORY),
    checked: Boolean(raw.checked),
    created_at: typeof raw.created_at === 'string' ? raw.created_at : new Date().toISOString(),
  };
}

export function useShoppingItems(familyCode: string): UseShoppingItemsResult {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');
  const [error, setError] = useState<string | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const clientRef = useRef<SupabaseClient | null>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const loadingRef = useRef(false);

  const clearError = useCallback(() => setError(null), []);

  const loadItems = useCallback(
    async (opts?: { showSpinner?: boolean }) => {
      const sb = clientRef.current;
      if (!sb || !familyCode || loadingRef.current) return;
      loadingRef.current = true;
      if (opts?.showSpinner) setIsRefreshing(true);

      try {
        const { data, error: queryError } = await sb
          .from('shopping_items')
          .select('*')
          .eq('list_code', familyCode)
          .order('created_at', { ascending: false });

        if (queryError) {
          console.error('Error loading items:', queryError);
          setError('שגיאה בטעינת הרשימות: ' + queryError.message);
          return;
        }

        setError(null);
        const rows = Array.isArray(data)
          ? data.map((row) => normalizeRow(row as Record<string, unknown>))
          : [];
        setItems(rows);
      } catch (err) {
        console.error('Unexpected error loading items:', err);
        setError('שגיאה לא צפויה בטעינת הרשימות.');
      } finally {
        loadingRef.current = false;
        setIsInitialLoading(false);
        setIsRefreshing(false);
      }
    },
    [familyCode],
  );

  useEffect(() => {
    if (!familyCode) {
      if (channelRef.current && clientRef.current) {
        clientRef.current.removeChannel(channelRef.current);
      }
      channelRef.current = null;
      clientRef.current = null;
      setItems([]);
      setStatus('disconnected');
      setError(null);
      setIsInitialLoading(false);
      return;
    }

    let sb: SupabaseClient;
    try {
      sb = createFamilySupabaseClient(familyCode);
    } catch (err) {
      console.error('Supabase init error:', err);
      setStatus('error');
      setIsInitialLoading(false);
      setError('חסרים משתני סביבה לחיבור ל-Supabase (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).');
      return;
    }
    clientRef.current = sb;
    setStatus('connecting');
    setIsInitialLoading(true);
    setError(null);

    void loadItems();

    const channel = sb
      .channel('shopping-items-' + Date.now())
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shopping_items',
          filter: `list_code=eq.${familyCode}`,
        },
        () => {
          void loadItems();
        },
      )
      .subscribe((subStatus) => {
        if (subStatus === 'SUBSCRIBED') {
          setStatus('live');
        } else if (
          subStatus === 'CHANNEL_ERROR' ||
          subStatus === 'TIMED_OUT' ||
          subStatus === 'CLOSED'
        ) {
          setStatus('polling');
        }
      });

    channelRef.current = channel;

    const pollTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadItems();
      }
    }, POLL_INTERVAL_MS);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void loadItems();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(pollTimer);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (channelRef.current) {
        sb.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [familyCode, loadItems]);

  const refresh = useCallback(async () => {
    await loadItems({ showSpinner: true });
  }, [loadItems]);

  const addItem = useCallback(
    async ({
      listType,
      name,
      qty,
      category,
    }: {
      listType: ListType;
      name: string;
      qty: string;
      category?: CategoryValue;
    }): Promise<boolean> => {
      const sb = clientRef.current;
      const trimmedName = name.trim();
      const trimmedQty = qty.trim();
      if (!sb || !familyCode || !trimmedName) return false;

      const payload: Record<string, unknown> = {
        list_code: familyCode,
        list_type: listType,
        name: trimmedName,
        qty: trimmedQty,
        checked: false,
        category: listType === 'main' ? normalizeCategory(category) : DEFAULT_CATEGORY,
      };

      try {
        const { data, error: insertError } = await sb
          .from('shopping_items')
          .insert([payload])
          .select()
          .single();

        if (insertError) {
          console.error('Error adding item:', insertError);
          setError('שגיאה בהוספת פריט: ' + insertError.message);
          return false;
        }

        setError(null);
        if (data) {
          const normalized = normalizeRow(data as Record<string, unknown>);
          setItems((prev) => [normalized, ...prev.filter((i) => i.id !== normalized.id)]);
        } else {
          await loadItems();
        }
        return true;
      } catch (err) {
        console.error('Unexpected error adding item:', err);
        setError('שגיאה לא צפויה בהוספת הפריט.');
        return false;
      }
    },
    [familyCode, loadItems],
  );

  const toggleItem = useCallback(
    async (item: ShoppingItem) => {
      const sb = clientRef.current;
      if (!sb || !familyCode) return;

      const nextChecked = !item.checked;
      // Optimistic update
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, checked: nextChecked } : i)),
      );

      try {
        const { data, error: updateError } = await sb
          .from('shopping_items')
          .update({ checked: nextChecked })
          .eq('id', item.id)
          .eq('list_code', familyCode)
          .select()
          .single();

        if (updateError) {
          console.error('Error toggling item:', updateError);
          setError('שגיאה בעדכון פריט: ' + updateError.message);
          await loadItems();
          return;
        }

        setError(null);
        if (data) {
          const normalized = normalizeRow(data as Record<string, unknown>);
          setItems((prev) => prev.map((i) => (i.id === item.id ? normalized : i)));
        }
      } catch (err) {
        console.error('Unexpected error toggling item:', err);
        setError('שגיאה לא צפויה בעדכון הפריט.');
        await loadItems();
      }
    },
    [familyCode, loadItems],
  );

  const updateItem = useCallback(
    async (id: string, updates: { name: string; qty: string }): Promise<boolean> => {
      const sb = clientRef.current;
      const trimmedName = updates.name.trim();
      const trimmedQty = updates.qty.trim();
      if (!sb || !familyCode || !trimmedName) return false;

      // Optimistic update
      setItems((prev) =>
        prev.map((i) =>
          i.id === id ? { ...i, name: trimmedName, qty: trimmedQty } : i,
        ),
      );

      try {
        const { data, error: updateError } = await sb
          .from('shopping_items')
          .update({ name: trimmedName, qty: trimmedQty })
          .eq('id', id)
          .eq('list_code', familyCode)
          .select()
          .single();

        if (updateError) {
          console.error('Error updating item:', updateError);
          setError('שגיאה בעדכון הפריט: ' + updateError.message);
          await loadItems();
          return false;
        }

        setError(null);
        if (data) {
          const normalized = normalizeRow(data as Record<string, unknown>);
          setItems((prev) => prev.map((i) => (i.id === id ? normalized : i)));
        }
        return true;
      } catch (err) {
        console.error('Unexpected error updating item:', err);
        setError('שגיאה לא צפויה בעדכון הפריט.');
        await loadItems();
        return false;
      }
    },
    [familyCode, loadItems],
  );

  const updateItemCategory = useCallback(
    async (id: string, category: CategoryValue) => {
      const sb = clientRef.current;
      if (!sb || !familyCode) return;

      const normalizedCategory = normalizeCategory(category);
      // Optimistic update
      setItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, category: normalizedCategory } : i)),
      );

      try {
        const { data, error: updateError } = await sb
          .from('shopping_items')
          .update({ category: normalizedCategory })
          .eq('id', id)
          .eq('list_code', familyCode)
          .select()
          .single();

        if (updateError) {
          console.error('Error updating category:', updateError);
          setError('שגיאה בעדכון קטגוריה: ' + updateError.message);
          await loadItems();
          return;
        }

        setError(null);
        if (data) {
          const normalized = normalizeRow(data as Record<string, unknown>);
          setItems((prev) => prev.map((i) => (i.id === id ? normalized : i)));
        }
      } catch (err) {
        console.error('Unexpected error updating category:', err);
        setError('שגיאה לא צפויה בעדכון הקטגוריה.');
        await loadItems();
      }
    },
    [familyCode, loadItems],
  );

  const deleteItem = useCallback(
    async (item: ShoppingItem): Promise<ShoppingItem | null> => {
      const sb = clientRef.current;
      if (!sb || !familyCode) return null;

      // Optimistic removal
      setItems((prev) => prev.filter((i) => i.id !== item.id));

      try {
        const { error: deleteError } = await sb
          .from('shopping_items')
          .delete()
          .eq('id', item.id)
          .eq('list_code', familyCode);

        if (deleteError) {
          console.error('Error deleting item:', deleteError);
          setError('שגיאה במחיקת פריט: ' + deleteError.message);
          await loadItems();
          return null;
        }

        setError(null);
        return item;
      } catch (err) {
        console.error('Unexpected error deleting item:', err);
        setError('שגיאה לא צפויה במחיקת הפריט.');
        await loadItems();
        return null;
      }
    },
    [familyCode, loadItems],
  );

  const clearCheckedItems = useCallback(
    async (listType: ListType): Promise<ShoppingItem[]> => {
      const sb = clientRef.current;
      if (!sb || !familyCode) return [];

      const checkedToRemove = items.filter(
        (i) => i.list_type === listType && i.checked,
      );
      if (checkedToRemove.length === 0) return [];

      const ids = checkedToRemove.map((i) => i.id);
      setItems((prev) => prev.filter((i) => !ids.includes(i.id)));

      try {
        const { error: deleteError } = await sb
          .from('shopping_items')
          .delete()
          .in('id', ids)
          .eq('list_code', familyCode);

        if (deleteError) {
          console.error('Error clearing checked items:', deleteError);
          setError('שגיאה בניקוי פריטים שסומנו: ' + deleteError.message);
          await loadItems();
          return [];
        }

        setError(null);
        return checkedToRemove;
      } catch (err) {
        console.error('Unexpected error clearing checked items:', err);
        setError('שגיאה לא צפויה בניקוי הפריטים.');
        await loadItems();
        return [];
      }
    },
    [familyCode, items, loadItems],
  );

  const restoreItems = useCallback(
    async (deletedItems: ShoppingItem[]) => {
      const sb = clientRef.current;
      if (!sb || !familyCode || deletedItems.length === 0) return;

      const rowsToInsert = deletedItems.map((item) => ({
        list_code: familyCode,
        list_type: item.list_type,
        name: item.name,
        qty: item.qty,
        category: normalizeCategory(item.category),
        checked: item.checked,
      }));

      try {
        const { data, error: insertError } = await sb
          .from('shopping_items')
          .insert(rowsToInsert)
          .select();

        if (insertError) {
          console.error('Error restoring items:', insertError);
          setError('שגיאה בשחזור הפריטים: ' + insertError.message);
          return;
        }

        setError(null);
        if (Array.isArray(data)) {
          const restored = data.map((row) =>
            normalizeRow(row as Record<string, unknown>),
          );
          setItems((prev) => {
            const existingIds = new Set(restored.map((r) => r.id));
            return [...restored, ...prev.filter((i) => !existingIds.has(i.id))];
          });
        } else {
          await loadItems();
        }
      } catch (err) {
        console.error('Unexpected error restoring items:', err);
        setError('שגיאה לא צפויה בשחזור הפריטים.');
      }
    },
    [familyCode, loadItems],
  );

  return {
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
  };
}
