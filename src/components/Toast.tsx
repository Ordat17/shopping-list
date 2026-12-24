import { RotateCcw, X } from 'lucide-react';
import type { ToastMessage } from '../types/shopping';

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-slide-up fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-slate-700/80 bg-slate-900/95 px-4 py-3 text-sm text-white shadow-xl backdrop-blur-md dark:border-slate-700 dark:bg-slate-800/95"
    >
      <span className="font-medium leading-snug">{toast.text}</span>
      <div className="flex shrink-0 items-center gap-1.5">
        {toast.onUndo && (
          <button
            type="button"
            onClick={() => {
              void toast.onUndo?.();
              onDismiss();
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/30"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{toast.undoLabel ?? 'בטל'}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="סגור הודעה"
          className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white dark:hover:bg-slate-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
