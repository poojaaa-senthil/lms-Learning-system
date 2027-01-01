import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  TrendingUp,
  ArrowRight,
  Compass,
  BarChart3,
  User,
  Settings,
  Plus,
  Trash2,
  Calendar,
  Target,
  Circle,
  Sparkles,
  Play,
  Award,
  ClipboardCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useLearning } from '../context/LearningContext';
import { useTheme } from '../context/ThemeContext';
import { StatCard } from '../components/common/StatCard';
import { ProgressBar } from '../components/common/ProgressBar';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { Avatar } from '../components/common/Avatar';
import { EmptyState } from '../components/common/EmptyState';
import { CourseThumbnail } from '../components/courses/CourseThumbnail';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getGreeting, formatRelativeDate, formatShortDate } from '../utils/formatters';
import { getNextIncompleteLesson } from '../utils/progress';

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-elevated dark:border-navy-700 dark:bg-navy-900">
      <p className="font-bold text-navy-900 dark:text-white">{label}</p>
      <p className="mt-1 text-brand-600 dark:text-brand-400">
        Study time: <span className="font-bold tabular-nums">{item.hours} hrs</span>
      </p>
      <p className="text-slate-500 dark:text-slate-400">
        Lessons completed: <span className="font-semibold tabular-nums">{item.lessons}</span>
      </p>
    </div>
  );
}

export function DashboardPage() {
  useDocumentTitle('Dashboard');
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDark } = useTheme();
  const {
    enrolledCourses,
    stats,
    weeklyActivity,
    goals,
    upcomingActivities,
    markNextLessonComplete,
    addGoal,
    toggleGoalComplete,
    deleteGoal,
  } = useLearning();

  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState(3);

  const weeklyHoursTotal = weeklyActivity.reduce((sum, d) => sum + d.hours, 0).toFixed(1);
  const weeklyTarget = user?.preferences?.weeklyGoalHours || 10;
  const weeklyTargetPct = Math.min(100, Math.round((Number(weeklyHoursTotal) / weeklyTarget) * 100));

  const continueLearningCourse =
    enrolledCourses.find((c) => !c.progressStats.isCompleted) || enrolledCourses[0] || null;
  const nextLesson = continueLearningCourse
    ? getNextIncompleteLesson(continueLearningCourse, continueLearningCourse.completedLessonIds)
    : null;

  const recentlyAccessed = enrolledCourses.slice(0, 4);

  const handleAddGoal = (e) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    addGoal({
      title: goalTitle,
      target: Number(goalTarget) || 1,
      unit: 'lessons',
      dueLabel: 'This week',
    });
    setGoalTitle('');
    setGoalTarget(3);
    setShowGoalForm(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Header & Profile Summary */}
      <div className="flex flex-col gap-4 rounded-2xl banner-glow p-6 text-white shadow-card ring-1 ring-inset ring-white/10 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="flex items-center gap-4 min-w-0">
          <Avatar
            name={user?.name}
            color={user?.avatarColor}
            size="lg"
            className="ring-2 ring-white/20"
          />
          <div className="min-w-0">
            <p className="text-xs font-medium text-accent-300">{getGreeting()}, welcome back</p>
            <h1 className="mt-0.5 truncate text-2xl font-bold tracking-tight sm:text-3xl">
              {user?.name}
            </h1>
            <p className="mt-1 truncate text-xs text-slate-300 sm:text-sm">
              {user?.role} · {user?.email}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link to="/courses">
            <Button variant="accent" size="sm">
              <Compass className="h-4 w-4" /> Explore Courses
            </Button>
          </Link>
          <Link to="/profile">
            <Button
              variant="outline"
              size="sm"
              className="border-white/20 bg-white/5 text-white hover:bg-white/15"
            >
              <User className="h-4 w-4" /> Edit Profile
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Reusable KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Enrolled"
          value={stats.totalEnrolled}
          subtext={`${stats.inProgressCourses} in progress`}
          icon={BookOpen}
          tone="brand"
          onClick={() => navigate('/my-learning')}
        />
        <StatCard
          label="Completed"
          value={stats.completedCourses}
          subtext={`${stats.certificatesEarned} cert earned`}
          icon={Award}
          tone="teal"
          trend={stats.certificatesEligible > 0 ? `${stats.certificatesEligible} ready!` : stats.quizzesPassed > 0 ? `${stats.quizzesPassed} passed` : undefined}
          onClick={() => navigate('/certificates')}
        />
        <StatCard
          label="Learning Hours"
          value={`${stats.learningHours}h`}
          subtext={`${weeklyHoursTotal}h this week`}
          icon={Clock}
          tone="navy"
          onClick={() => navigate('/analytics')}
        />
        <StatCard
          label="Overall Progress"
          value={`${stats.overallPercentage}%`}
          subtext={stats.totalQuizAttempts > 0 ? `Quiz avg: ${stats.averageQuizScore}%` : `${stats.pendingLessons} left`}
          icon={TrendingUp}
          tone="amber"
          trend={weeklyTargetPct >= 100 ? 'Goal met' : `${weeklyTargetPct}% goal`}
          onClick={() => navigate('/analytics')}
        />
      </div>

      {/* Continue Learning + Weekly Activity Chart */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Continue Learning */}
        <section className="xl:col-span-5 flex flex-col min-w-0">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900 dark:text-white">Continue Learning</h2>
            <Link
              to="/my-learning"
              className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              View all
            </Link>
          </div>

          {continueLearningCourse ? (
            <div className="surface-card flex flex-1 flex-col overflow-hidden">
              <CourseThumbnail course={continueLearningCourse} className="h-36" />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={continueLearningCourse.progressStats.isCompleted ? 'teal' : 'brand'}>
                    {continueLearningCourse.progressStats.isCompleted ? 'Completed' : 'Active Course'}
                  </Badge>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {formatRelativeDate(continueLearningCourse.lastAccessedAt)}
                  </span>
                </div>

                <Link to={`/courses/${continueLearningCourse.id}`}>
                  <h3 className="mt-2.5 text-lg font-bold text-navy-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400">
                    {continueLearningCourse.title}
                  </h3>
                </Link>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  By {continueLearningCourse.instructor.name}
                </p>

                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      {continueLearningCourse.progressStats.completedCount}/
                      {continueLearningCourse.progressStats.totalCount} lessons
                    </span>
                    <span className="font-bold text-brand-600 dark:text-brand-400 tabular-nums">
                      {continueLearningCourse.progressStats.percentage}%
                    </span>
                  </div>
                  <ProgressBar value={continueLearningCourse.progressStats.percentage} size="md" />
                </div>

                {nextLesson && (
                  <div className="surface-muted mt-4 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Up Next
                    </p>
                    <p className="mt-0.5 truncate text-xs font-semibold text-navy-900 dark:text-white">
                      {nextLesson.title}
                    </p>
                  </div>
                )}

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                  <Link
                    to={`/learn/${continueLearningCourse.id}/${
                      continueLearningCourse.lastLessonId || nextLesson?.id || continueLearningCourse.lessons[0]?.id
                    }`}
                    className="flex-1 min-w-[140px]"
                  >
                    <Button variant="primary" size="sm" className="w-full">
                      <Play className="h-3.5 w-3.5 fill-current" /> Resume Video
                    </Button>
                  </Link>
                  <Link to={`/courses/${continueLearningCourse.id}/quiz`}>
                    <Button variant="outline" size="sm">
                      <ClipboardCheck className="h-3.5 w-3.5" /> Quiz
                    </Button>
                  </Link>
                  {nextLesson && (
                    <Button
                      variant="accent"
                      size="sm"
                      onClick={() => markNextLessonComplete(continueLearningCourse.id)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Done
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={Sparkles}
              title="No enrolled courses yet"
              description="Browse the catalog and enroll in your first course to unlock live progress tracking."
              action={
                <Link to="/courses">
                  <Button variant="primary" size="sm">
                    Explore Courses
                  </Button>
                </Link>
              }
            />
          )}
        </section>

        {/* Weekly Learning Activity Recharts */}
        <section className="xl:col-span-7 flex flex-col min-w-0">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900 dark:text-white">
              Weekly Learning Activity
            </h2>
            <Link
              to="/analytics"
              className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              Detailed analytics
            </Link>
          </div>

          <div className="surface-card flex flex-1 flex-col p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-2xl font-bold text-navy-900 dark:text-white tabular-nums">
                  {weeklyHoursTotal} <span className="text-sm font-medium text-slate-500">hrs</span>
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Weekly target: {weeklyTarget} hrs ({weeklyTargetPct}% reached)
                </p>
              </div>
              <Badge tone={weeklyTargetPct >= 100 ? 'teal' : 'brand'}>
                {weeklyTargetPct >= 100 ? 'Target Met' : `${(weeklyTarget - Number(weeklyHoursTotal)).toFixed(1)}h to goal`}
              </Badge>
            </div>

            <div className="h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyActivity} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="hoursGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#635BFF" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#635BFF" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDark ? '#1e293b' : '#E8ECF4'}
                  />
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: isDark ? '#94a3b8' : '#64748B', fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: isDark ? '#94a3b8' : '#64748B', fontSize: 12 }}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="hours"
                    stroke="#635BFF"
                    strokeWidth={2.5}
                    fill="url(#hoursGradient)"
                    activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff', fill: '#14B8A6' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      </div>

      {/* Recently Accessed Courses */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-navy-900 dark:text-white">
            Recently Accessed Courses
          </h2>
          <Link
            to="/my-learning"
            className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            Manage courses
          </Link>
        </div>

        {recentlyAccessed.length === 0 ? (
          <div className="surface-card p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Courses you enroll in and open will appear here for quick access.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyAccessed.map((course) => (
              <Link
                key={course.id}
                to={`/learn/${course.id}/${course.lastLessonId || course.lessons[0]?.id}`}
                className="surface-card group p-4 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-card dark:hover:border-brand-500/40"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-brand-600 dark:text-brand-400 truncate">
                    {course.category}
                  </span>
                  <span className="shrink-0">{formatRelativeDate(course.lastAccessedAt)}</span>
                </div>
                <h3 className="mt-2 text-sm font-bold leading-snug text-navy-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400 line-clamp-2">
                  {course.title}
                </h3>
                <div className="mt-3.5 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>
                      {course.progressStats.completedCount}/{course.progressStats.totalCount} lessons
                    </span>
                    <span className="font-bold text-navy-900 dark:text-white tabular-nums">
                      {course.progressStats.percentage}%
                    </span>
                  </div>
                  <ProgressBar value={course.progressStats.percentage} size="sm" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Learning Goals + Upcoming Activities + Quick Navigation */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Learning Goals */}
        <section className="surface-card p-5 lg:col-span-5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              <h2 className="text-base font-bold text-navy-900 dark:text-white">Learning Goals</h2>
            </div>
            <button
              type="button"
              onClick={() => setShowGoalForm((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-300"
            >
              <Plus className="h-3.5 w-3.5" /> Add Goal
            </button>
          </div>

          {showGoalForm && (
            <form onSubmit={handleAddGoal} className="mt-4 space-y-2.5 rounded-xl bg-slate-50 p-3 dark:bg-navy-800/60">
              <input
                type="text"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="e.g. Finish 3 DSA lessons"
                className="input-field py-2 text-xs"
                required
              />
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={goalTarget}
                  onChange={(e) => setGoalTarget(e.target.value)}
                  className="input-field w-24 py-2 text-xs"
                  aria-label="Goal target count"
                />
                <span className="text-xs text-slate-500">lessons target</span>
                <Button type="submit" size="sm" variant="primary" className="ml-auto">
                  Save
                </Button>
              </div>
            </form>
          )}

          <div className="mt-4 space-y-2.5">
            {goals.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No active goals. Add a goal to stay accountable.
              </p>
            ) : (
              goals.map((goal) => (
                <div
                  key={goal.id}
                  className="group flex items-start gap-3 rounded-xl border border-slate-100 p-3 transition-colors hover:bg-slate-50 dark:border-navy-800 dark:hover:bg-navy-800/50"
                >
                  <button
                    type="button"
                    onClick={() => toggleGoalComplete(goal.id)}
                    className="mt-0.5 shrink-0 text-slate-300 hover:text-accent-600 dark:text-navy-600"
                    aria-label={goal.completed ? 'Mark goal incomplete' : 'Mark goal complete'}
                  >
                    {goal.completed ? (
                      <CheckCircle2 className="h-4 w-4 text-accent-600 dark:text-accent-400" />
                    ) : (
                      <Circle className="h-4 w-4" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs font-semibold ${
                        goal.completed
                          ? 'text-slate-400 line-through'
                          : 'text-navy-900 dark:text-white'
                      }`}
                    >
                      {goal.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {goal.current}/{goal.target} {goal.unit} · {goal.dueLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteGoal(goal.id)}
                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 transition-opacity"
                    aria-label="Delete goal"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Upcoming Activities */}
        <section className="surface-card p-5 lg:col-span-4 min-w-0">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-accent-600 dark:text-accent-400" />
            <h2 className="text-base font-bold text-navy-900 dark:text-white">
              Upcoming Activities
            </h2>
          </div>

          <div className="mt-4 space-y-3">
            {upcomingActivities.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3 rounded-xl border border-slate-100 p-3 dark:border-navy-800"
              >
                <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl bg-navy-50 text-navy-800 dark:bg-navy-800 dark:text-slate-200">
                  <span className="text-[10px] font-bold uppercase leading-none">
                    {formatShortDate(item.dueDate).split(' ')[0]}
                  </span>
                  <span className="mt-0.5 text-xs font-extrabold leading-none">
                    {formatShortDate(item.dueDate).split(' ')[1]}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  {item.courseId ? (
                    <Link
                      to={`/courses/${item.courseId}`}
                      className="block truncate text-xs font-semibold text-navy-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400"
                    >
                      {item.title}
                    </Link>
                  ) : (
                    <p className="truncate text-xs font-semibold text-navy-900 dark:text-white">
                      {item.title}
                    </p>
                  )}
                  <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {item.courseTitle}
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-accent-600 dark:text-accent-400">
                    {item.time} · {item.type}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Navigation */}
        <section className="surface-card p-5 lg:col-span-3 min-w-0">
          <h2 className="text-base font-bold text-navy-900 dark:text-white">Quick Actions</h2>
          <div className="mt-4 space-y-2">
            {[
              { to: '/my-learning', label: 'My Enrolled Courses', icon: BookOpen, tone: 'text-brand-600 bg-brand-50 dark:bg-brand-500/15 dark:text-brand-400' },
              { to: '/certificates', label: `My Certificates (${stats.certificatesEarned})`, icon: Award, tone: 'text-accent-600 bg-accent-50 dark:bg-accent-500/15 dark:text-accent-400' },
              { to: '/courses', label: 'Browse Catalog', icon: Compass, tone: 'text-navy-700 bg-navy-50 dark:bg-navy-800 dark:text-slate-200' },
              { to: '/analytics', label: 'View Analytics', icon: BarChart3, tone: 'text-brand-600 bg-brand-50 dark:bg-brand-500/15 dark:text-brand-400' },
              { to: '/settings', label: 'Preferences & Theme', icon: Settings, tone: 'text-amber-600 bg-amber-50 dark:bg-amber-500/15 dark:text-amber-400' },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.to}
                  to={action.to}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 p-2.5 text-xs font-semibold text-navy-900 transition-colors hover:border-brand-200 hover:bg-slate-50 dark:border-navy-800 dark:text-slate-100 dark:hover:bg-navy-800"
                >
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${action.tone}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="truncate">{action.label}</span>
                  <ArrowRight className="ml-auto h-3.5 w-3.5 text-slate-400" />
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
