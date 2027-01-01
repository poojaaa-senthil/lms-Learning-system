import { getInitials } from '../../utils/formatters';

export const AVATAR_COLORS = {
  indigo: 'bg-brand-600 text-white',
  navy: 'bg-navy-800 text-white',
  teal: 'bg-accent-600 text-white',
  slate: 'bg-slate-700 text-white',
  amber: 'bg-amber-600 text-white',
  rose: 'bg-rose-600 text-white',
};

const SIZE_CLASSES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
  xl: 'h-20 w-20 text-2xl',
};

export function Avatar({ name, initials, color = 'indigo', size = 'md', className = '' }) {
  const display = initials || getInitials(name);
  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold tracking-tight select-none ${
        AVATAR_COLORS[color] || AVATAR_COLORS.indigo
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      aria-label={name || display}
    >
      {display}
    </div>
  );
}
