import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Compass,
  BarChart3,
  Award,
  User,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { Avatar } from '../common/Avatar';
import { useAuth } from '../../context/AuthContext';
import { useLearning } from '../../context/LearningContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/my-learning', label: 'My Learning', icon: BookOpen, badgeKey: 'enrolled' },
  { to: '/courses', label: 'Explore Courses', icon: Compass },
  { to: '/certificates', label: 'My Certificates', icon: Award, badgeKey: 'certificates' },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
];

const ACCOUNT_ITEMS = [
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const { stats } = useLearning();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onClose?.();
    navigate('/');
  };

  const renderNavLink = (item) => {
    const Icon = item.icon;
    const badgeValue =
      item.badgeKey === 'enrolled'
        ? stats.totalEnrolled
        : item.badgeKey === 'certificates'
        ? stats.certificatesEarned
        : null;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        onClick={onClose}
        className={({ isActive }) =>
          `group flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13.5px] font-medium transition-all duration-150 ${
            isActive
              ? 'bg-brand-600 text-white shadow-brand-sm ring-1 ring-inset ring-white/15'
              : 'text-slate-300/90 hover:bg-white/[0.08] hover:text-white'
          }`
        }
      >
        <Icon className="h-[18px] w-[18px] shrink-0" />
        <span className="truncate">{item.label}</span>
        {badgeValue > 0 && (
          <span className="ml-auto rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white">
            {badgeValue}
          </span>
        )}
      </NavLink>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-900 text-white">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
        <Link to="/" onClick={onClose}>
          <Logo light />
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Learning Space
          </p>
          <nav className="space-y-1">{NAV_ITEMS.map(renderNavLink)}</nav>
        </div>

        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Account
          </p>
          <nav className="space-y-1">{ACCOUNT_ITEMS.map(renderNavLink)}</nav>
        </div>

        {/* Mini progress widget */}
        <div className="rounded-2xl border border-white/10 bg-navy-800/80 p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200">Overall Progress</span>
            <span className="font-bold text-accent-300 tabular-nums">{stats.overallPercentage}%</span>
          </div>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-navy-950">
            <div
              className="h-full rounded-full bg-accent-400 transition-all duration-500"
              style={{ width: `${stats.overallPercentage}%` }}
            />
          </div>
          <p className="mt-2.5 text-[11px] text-slate-400">
            {stats.completedLessons} of {stats.totalLessons} lessons completed
          </p>
        </div>
      </div>

      <div className="border-t border-white/10 p-3">
        {user && (
          <Link
            to="/profile"
            onClick={onClose}
            className="mb-2 flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/10"
          >
            <Avatar name={user.name} color={user.avatarColor} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{user.name}</p>
              <p className="truncate text-[11px] text-slate-400">{user.role}</p>
            </div>
          </Link>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-rose-500/20 hover:text-rose-200"
        >
          <LogOut className="h-[18px] w-[18px]" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-elevated animate-slide-in">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
