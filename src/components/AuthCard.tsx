import { useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound } from 'lucide-react';

interface AuthCardProps {
  initialCode?: string;
  onSubmit: (code: string) => void;
}

export function AuthCard({ initialCode = '', onSubmit }: AuthCardProps) {
  const [code, setCode] = useState(initialCode);
  const [showCode, setShowCode] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = code.trim();
    if (trimmed.length < 4) {
      setValidationError('אנא הכנס קוד של 4 תווים ומעלה.');
      return;
    }
    setValidationError(null);
    onSubmit(trimmed);
  };

  return (
    <div className="animate-slide-up mx-auto mt-8 max-w-md rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5 flex flex-col items-center text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70 dark:bg-emerald-950/60 dark:text-emerald-400 dark:ring-emerald-800/60">
          <KeyRound className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          כניסה לרשימה המשפחתית
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          הזינו את הקוד הסודי המשותף כדי לצפות ולערוך את הרשימות.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label
            htmlFor="familyCodeInput"
            className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300"
          >
            קוד סודי משפחתי
          </label>
          <div className="relative">
            <input
              id="familyCodeInput"
              type={showCode ? 'text' : 'password'}
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="4 תווים ומעלה..."
              autoComplete="off"
              autoFocus
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-11 ps-3.5 text-base text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:border-emerald-400 dark:focus:bg-slate-800"
            />
            <button
              type="button"
              onClick={() => setShowCode((prev) => !prev)}
              aria-label={showCode ? 'הסתר קוד' : 'הצג קוד'}
              className="absolute inset-y-0 end-2 flex items-center px-1.5 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
            >
              {showCode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {validationError && (
            <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
              {validationError}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-base font-bold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-[0.99]"
        >
          <span>התחבר</span>
          <ArrowLeft className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
