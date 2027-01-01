export function Logo({ className = '', iconOnly = false, light = false }) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-brand-600 text-white shadow-brand-sm ring-1 ring-inset ring-white/20">
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M12 3.5L3 8L12 12.5L21 8L12 3.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6.25 11V15.75C6.25 17.6 8.85 19.25 12 19.25C15.15 19.25 17.75 17.6 17.75 15.75V11"
            stroke="#5EEAD4"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!iconOnly && (
        <span
          className={`font-display text-[17px] font-extrabold tracking-tight ${
            light ? 'text-white' : 'text-navy-900 dark:text-white'
          }`}
        >
          Learn
          <span className={light ? 'text-accent-300' : 'text-brand-600 dark:text-brand-400'}>
            Sphere
          </span>
        </span>
      )}
    </div>
  );
}
