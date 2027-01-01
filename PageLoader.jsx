export function PageLoader() {
  return (
    <div
      className="flex min-h-[50vh] flex-col items-center justify-center gap-3 px-4"
      role="status"
      aria-live="polite"
      aria-label="Loading page"
    >
      <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-brand-200 border-t-brand-600 dark:border-navy-700 dark:border-t-brand-400" />
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
        Loading LearnSphere...
      </p>
    </div>
  );
}
