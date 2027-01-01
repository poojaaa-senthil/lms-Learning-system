import { forwardRef } from 'react';

const VARIANTS = {
  primary:
    'bg-brand-600 text-white shadow-brand-sm hover:bg-brand-700 hover:shadow-brand active:scale-[0.98] focus-visible:ring-brand-500/40',
  secondary:
    'bg-navy-900 text-white shadow-soft hover:bg-navy-800 active:scale-[0.98] dark:bg-white dark:text-navy-900 dark:hover:bg-slate-100 focus-visible:ring-navy-500/30',
  outline:
    'border border-[#E8ECF4] bg-white text-[#172033] shadow-[0_1px_2px_rgba(16,23,42,0.03)] hover:bg-[#F8FAFD] hover:border-slate-300 active:scale-[0.98] dark:border-navy-700 dark:bg-navy-900 dark:text-slate-200 dark:hover:bg-navy-800 dark:hover:border-navy-600 focus-visible:ring-brand-500/25',
  ghost:
    'text-[#64748B] hover:bg-slate-100/80 hover:text-[#172033] active:scale-[0.98] dark:text-slate-300 dark:hover:bg-navy-800 dark:hover:text-white focus-visible:ring-brand-500/20',
  accent:
    'bg-accent-600 text-white shadow-soft hover:bg-accent-700 active:scale-[0.98] focus-visible:ring-accent-500/35',
  danger:
    'bg-rose-600 text-white shadow-soft hover:bg-rose-700 active:scale-[0.98] focus-visible:ring-rose-500/35',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-[10px]',
  md: 'px-4 py-2.5 text-sm gap-2 rounded-[10px]',
  lg: 'px-5 py-3 text-sm gap-2 rounded-[10px]',
};

export const Button = forwardRef(function Button(
  {
    children,
    variant = 'primary',
    size = 'md',
    className = '',
    type = 'button',
    disabled = false,
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center font-semibold tracking-[-0.01em] transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-navy-950 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
});
