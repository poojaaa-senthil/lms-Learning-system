const TONES = {
  brand:
    'bg-brand-50 text-brand-700 border-brand-200/80 dark:bg-brand-500/15 dark:text-brand-300 dark:border-brand-500/25',
  teal:
    'bg-accent-50 text-accent-700 border-accent-200/80 dark:bg-accent-500/15 dark:text-accent-300 dark:border-accent-500/25',
  navy:
    'bg-[#F0F4FA] text-navy-800 border-navy-100 dark:bg-navy-800 dark:text-slate-200 dark:border-navy-700',
  amber:
    'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25',
  rose:
    'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/25',
  slate:
    'bg-[#F4F6FB] text-[#64748B] border-[#E8ECF4] dark:bg-navy-800 dark:text-slate-300 dark:border-navy-700',
};

export function Badge({ children, tone = 'slate', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-[-0.01em] whitespace-nowrap ${
        TONES[tone] || TONES.slate
      } ${className}`}
    >
      {children}
    </span>
  );
}
