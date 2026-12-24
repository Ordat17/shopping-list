export type ListType = 'main' | 'dont_buy' | 'grandma';

export type CategoryValue =
  | 'פירות וירקות'
  | 'חלבי'
  | 'בשר ודגים'
  | 'פחמימות'
  | 'מזווה ויבשים'
  | 'קפואים'
  | 'משקאות'
  | 'חטיפים ומתוקים'
  | 'כלי ניקוי ורחצה'
  | 'אחר';

export interface ShoppingItem {
  id: string;
  list_code: string;
  list_type: ListType;
  name: string;
  qty: string;
  category: string;
  checked: boolean;
  created_at: string;
}

export type ConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'live'
  | 'polling'
  | 'error';

export interface ToastMessage {
  id: number;
  text: string;
  undoLabel?: string;
  onUndo?: () => Promise<void> | void;
}
