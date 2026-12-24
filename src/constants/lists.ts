import type { CategoryValue, ListType } from '../types/shopping';

export const LIST_TYPES: readonly ListType[] = ['main', 'dont_buy', 'grandma'];

export interface CategoryMeta {
  value: CategoryValue;
  emoji: string;
}

export const CATEGORIES: readonly CategoryMeta[] = [
  { value: 'פירות וירקות', emoji: '🥬' },
  { value: 'חלבי', emoji: '🥛' },
  { value: 'בשר ודגים', emoji: '🥩' },
  { value: 'פחמימות', emoji: '🍞' },
  { value: 'מזווה ויבשים', emoji: '🥫' },
  { value: 'קפואים', emoji: '🧊' },
  { value: 'משקאות', emoji: '🥤' },
  { value: 'חטיפים ומתוקים', emoji: '🍪' },
  { value: 'כלי ניקוי ורחצה', emoji: '🧼' },
  { value: 'אחר', emoji: '📦' },
];

export const CATEGORY_VALUES: readonly CategoryValue[] = CATEGORIES.map(
  (c) => c.value,
);

export const DEFAULT_CATEGORY: CategoryValue = 'אחר';

export interface ListMeta {
  id: ListType;
  label: string;
  placeholder: string;
  buttonText: string;
  emptyTitle: string;
  emptySubtitle: string;
  bannerText?: string;
}

export const LIST_META: Record<ListType, ListMeta> = {
  main: {
    id: 'main',
    label: 'רשימת קניות',
    placeholder: 'מה צריך לקנות?',
    buttonText: 'הוסף לרשימת קניות',
    emptyTitle: 'הרשימה ריקה',
    emptySubtitle: 'הוסיפו מוצר למעלה כדי להתחיל למלא את העגלה.',
  },
  dont_buy: {
    id: 'dont_buy',
    label: 'דברים לא לקנות',
    placeholder: 'מה לא לקנות?',
    buttonText: 'הוסף לרשימת "לא לקנות"',
    emptyTitle: 'אין כרגע פריטים',
    emptySubtitle: 'הוסיפו כאן דברים שכבר יש בבית או שאין צורך לקנות.',
    bannerText: 'תזכורת: פריטים ברשימה זו הם דברים שלא צריך לקנות',
  },
  grandma: {
    id: 'grandma',
    label: 'רשימה לסבתא',
    placeholder: 'מה לקנות לסבתא?',
    buttonText: 'הוסף לרשימה לסבתא',
    emptyTitle: 'הרשימה לסבתא ריקה',
    emptySubtitle: 'הוסיפו מוצרים שצריך להביא לסבתא.',
  },
};

export function normalizeListType(value: string | null | undefined): ListType {
  return LIST_TYPES.includes(value as ListType) ? (value as ListType) : 'main';
}

export function normalizeCategory(value: string | null | undefined): CategoryValue {
  return CATEGORY_VALUES.includes(value as CategoryValue)
    ? (value as CategoryValue)
    : DEFAULT_CATEGORY;
}
