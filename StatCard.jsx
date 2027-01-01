const ICON_STYLES = {
  brand: 'bg-brand-50 text-brand-600 ring-1 ring-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/25',
  teal: 'bg-accent-50 text-accent-600 ring-1 ring-accent-100 dark:bg-accent-500/15 dark:text-accent-300 dark:ring-accent-500/25',
  navy: 'bg-[#F0F4FA] text-navy-800 ring-1 ring-navy-100 dark:bg-navy-800 dark:text-slate-200 dark:ring-navy-700',
  amber: 'bg-amber-50 text-amber-600 ring-1 ring-amber-100 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/25',
};

export function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = 'brand',
  onClick,
  trend,
}) {
  const Wrapper = onClick ? 'button' : 'div';
  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`surface-card group w-full p-5 text-left ${
        onClick
          ? 'cursor-pointer hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card dark:hover:border-brand-500/40'
          : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B] dark:text-slate-400">
            {label}
          </p>
          <p className="mt-2 font-display text-[28px] font-extrabold leading-none tracking-tight text-navy-900 dark:text-white tabular-nums">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 ${
              onClick ? 'group-hover:scale-105' : ''
            } ${ICON_STYLES[tone] || ICON_STYLES.brand}`}
          >
            <Icon className="h-[18px] w-[18px]" />
          </div>
        )}
      </div>
      {(subtext || trend) && (
        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#F1F4F9] pt-2.5 text-xs dark:border-navy-800/80">
          <span className="truncate text-[#64748B] dark:text-slate-400">{subtext}</span>
          {trend && (
            <span className="shrink-0 font-semibold text-accent-600 dark:text-accent-400">
              {trend}
            </span>
          )}
        </div>
      )}
    </Wrapper>
  );
}
