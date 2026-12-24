import { LogOut, Moon, ShoppingBasket, Sun } from 'lucide-react';
import type { ConnectionStatus } from '../types/shopping';
import type { ThemeMode } from '../hooks/useTheme';

interface HeaderProps {
  status: ConnectionStatus;
  isAuthenticated: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onLogout: () => void;
}

const STATUS_DISPLAY: Record<
  ConnectionStatus,
  { label: string; dotClass: string; pillClass: string }
> = {
  live: {
    label: 'לייב',
    dotClass: 'bg-emerald-500 animate-pulse',
    pillClass:
      'bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/60',
  },
  polling: {
    label: 'רענון אוטומטי',
    dotClass: 'bg-amber-500',
    pillClass:
      'bg-amber-50 text-amber-700 ring-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/60',
  },
  connecting: {
    label: 'מתחבר...',
    dotClass: 'bg-sky-500 animate-pulse',
    pillClass:
      'bg-sky-50 text-sky-700 ring-sky-200/80 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-800/60',
  },
  error: {
    label: 'שגיאה',
    dotClass: 'bg-rose-500',
    pillClass:
      'bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-800/60',
  },
  disconnected: {
    label: 'מנותק',
    dotClass: 'bg-slate-400',
    pillClass:
      'bg-slate-100 text-slate-600 ring-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
  },
};

export function Header({
  status,
  isAuthenticated,
  theme,
  onToggleTheme,
  onLogout,
}: HeaderProps) {
  const badge = STATUS_DISPLAY[status];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-md transition-colors dark:border-slate-800/80 dark:bg-slate-900/80">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-2 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/20">
            <ShoppingBasket className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
              רשימות קניות
            </h1>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              משפחתי · מסונכרן בזמן אמת
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${badge.pillClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${badge.dotClass}`} />
            {badge.label}
          </span>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'עבור למצב בהיר' : 'עבור למצב כהה'}
            title={theme === 'dark' ? 'מצב בהיר' : 'מצב כהה'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {isAuthenticated && (
            <button
              type="button"
              onClick={onLogout}
              aria-label="החלף קוד משפחתי"
              title="החלף קוד"
              className="flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">החלף קוד</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
