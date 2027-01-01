import {
  Code2,
  Palette,
  Binary,
  BarChart3,
  FileCode2,
  Terminal,
  Cloud,
  Sparkles,
  Target,
  Database,
  BookOpen,
} from 'lucide-react';

const ICON_MAP = {
  Code2,
  Palette,
  Binary,
  BarChart3,
  FileCode2,
  Terminal,
  Cloud,
  Sparkles,
  Target,
  Database,
};

const THEME_STYLES = {
  indigo: {
    surface: 'linear-gradient(135deg, #10172A 0%, #1E1B4B 62%, #312E81 100%)',
    orbA: 'rgba(99, 91, 255, 0.45)',
    orbB: 'rgba(20, 184, 166, 0.22)',
    iconWrap: 'bg-brand-500/20 text-brand-100 border-brand-300/30',
    pill: 'bg-white/12 text-white border-white/15',
    levelPill: 'bg-brand-500/25 text-brand-100',
  },
  teal: {
    surface: 'linear-gradient(135deg, #0A1B24 0%, #0F3443 60%, #115E59 100%)',
    orbA: 'rgba(20, 184, 166, 0.4)',
    orbB: 'rgba(99, 91, 255, 0.2)',
    iconWrap: 'bg-accent-500/20 text-accent-100 border-accent-300/30',
    pill: 'bg-white/12 text-white border-white/15',
    levelPill: 'bg-accent-500/25 text-accent-100',
  },
  navy: {
    surface: 'linear-gradient(135deg, #0B1221 0%, #152340 58%, #1E3A5F 100%)',
    orbA: 'rgba(99, 91, 255, 0.34)',
    orbB: 'rgba(56, 189, 248, 0.22)',
    iconWrap: 'bg-white/12 text-white border-white/25',
    pill: 'bg-white/12 text-white border-white/15',
    levelPill: 'bg-sky-500/20 text-sky-100',
  },
  slate: {
    surface: 'linear-gradient(135deg, #111827 0%, #1F2937 58%, #334155 100%)',
    orbA: 'rgba(20, 184, 166, 0.28)',
    orbB: 'rgba(99, 91, 255, 0.24)',
    iconWrap: 'bg-white/10 text-slate-100 border-white/20',
    pill: 'bg-white/12 text-white border-white/15',
    levelPill: 'bg-slate-400/20 text-slate-100',
  },
};

export function CourseThumbnail({ course, className = 'h-44', compact = false }) {
  const Icon = ICON_MAP[course?.icon] || BookOpen;
  const style = THEME_STYLES[course?.theme] || THEME_STYLES.navy;

  return (
    <div
      className={`relative overflow-hidden ${className} flex flex-col justify-between p-4 select-none`}
      style={{ background: style.surface }}
    >
      {/* Ambient radial light orbs */}
      <div
        className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full blur-2xl"
        style={{ background: style.orbA }}
      />
      <div
        className="pointer-events-none absolute -bottom-10 left-8 h-28 w-28 rounded-full blur-2xl"
        style={{ background: style.orbB }}
      />

      {/* Crisp architectural dot grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.65) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      />

      {/* Subtle decorative corner ring */}
      <svg
        className="pointer-events-none absolute -bottom-6 -right-6 h-32 w-32 opacity-[0.12]"
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="60" cy="60" r="46" stroke="white" strokeWidth="1.5" />
        <circle cx="60" cy="60" r="30" stroke="white" strokeWidth="1" strokeDasharray="4 4" />
      </svg>

      {/* Top pills grouped left so top-right wishlist/action buttons never overlap */}
      <div className="relative z-10 flex items-center gap-1.5 pr-20">
        <span
          className={`inline-flex truncate rounded-full border px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-sm ${style.pill}`}
        >
          {course?.category}
        </span>
        {!compact && course?.level && (
          <span
            className={`hidden sm:inline-flex shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${style.levelPill}`}
          >
            {course.level}
          </span>
        )}
      </div>

      {/* Bottom icon & glass code chip */}
      <div className="relative z-10 flex items-end justify-between gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border shadow-sm backdrop-blur-md transition-transform duration-300 group-hover:scale-105 ${style.iconWrap}`}
        >
          <Icon className="h-5 w-5" />
        </div>

        {!compact && course?.codeSnippet && (
          <div className="hidden sm:flex max-w-[74%] items-center gap-1.5 truncate rounded-lg border border-white/15 bg-black/30 px-2.5 py-1.5 font-mono text-[10px] text-slate-100/90 backdrop-blur-md">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-400" />
            <span className="truncate">{course.codeSnippet}</span>
          </div>
        )}
      </div>
    </div>
  );
}
