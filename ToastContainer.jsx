import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const STYLE_MAP = {
  success: {
    wrapper: 'border-accent-200 bg-white text-navy-900 dark:border-accent-500/30 dark:bg-navy-900 dark:text-slate-100',
    icon: CheckCircle2,
    iconColor: 'text-accent-600 dark:text-accent-400',
  },
  warning: {
    wrapper: 'border-amber-200 bg-white text-navy-900 dark:border-amber-500/30 dark:bg-navy-900 dark:text-slate-100',
    icon: AlertCircle,
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  info: {
    wrapper: 'border-slate-200 bg-white text-navy-900 dark:border-navy-700 dark:bg-navy-900 dark:text-slate-100',
    icon: Info,
    iconColor: 'text-brand-600 dark:text-brand-400',
  },
};

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2 pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const config = STYLE_MAP[toast.type] || STYLE_MAP.info;
        const Icon = config.icon;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-3 shadow-elevated animate-slide-in ${config.wrapper}`}
          >
            <Icon className={`h-4 w-4 shrink-0 ${config.iconColor}`} />
            <p className="flex-1 text-sm font-medium leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
