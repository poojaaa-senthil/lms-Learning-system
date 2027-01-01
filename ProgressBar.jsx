export function ProgressBar({
  value = 0,
  size = 'md',
  tone = 'auto',
  showLabel = false,
  className = '',
}) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));

  const heightClass = {
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-2.5',
  }[size] || 'h-2';

  let fillClass = 'bg-brand-600 dark:bg-brand-500';
  if (tone === 'teal' || (tone === 'auto' && clamped >= 100)) {
    fillClass = 'bg-accent-500';
  } else if (tone === 'gradient') {
    fillClass = 'bg-gradient-to-r from-brand-600 to-accent-500';
  } else if (tone === 'navy') {
    fillClass = 'bg-navy-800 dark:bg-slate-300';
  }

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div
        className={`w-full overflow-hidden rounded-full bg-[#E8ECF4] dark:bg-navy-800 ${heightClass}`}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${fillClass}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <span className="shrink-0 text-xs font-semibold tabular-nums text-[#64748B] dark:text-slate-300">
          {clamped}%
        </span>
      )}
    </div>
  );
}
