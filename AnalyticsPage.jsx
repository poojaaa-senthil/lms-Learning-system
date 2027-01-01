import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Clock, BookOpen, CheckCircle2, TrendingUp, Activity, Compass, ClipboardCheck, Award } from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { useTheme } from '../context/ThemeContext';
import { StatCard } from '../components/common/StatCard';
import { ProgressBar } from '../components/common/ProgressBar';
import { EmptyState } from '../components/common/EmptyState';
import { Button } from '../components/common/Button';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatRelativeDate, formatMinutes } from '../utils/formatters';

const PIE_COLORS = ['#635BFF', '#14B8A6', '#10172A', '#8B84FF', '#0D9488', '#64748B'];

function SimpleTooltip({ active, payload, label, suffix = '' }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-elevated dark:border-navy-700 dark:bg-navy-900">
      <p className="font-bold text-navy-900 dark:text-white">{label || payload[0].name}</p>
      <p className="mt-0.5 font-semibold text-brand-600 dark:text-brand-400 tabular-nums">
        {payload[0].value}
        {suffix}
      </p>
    </div>
  );
}

export function AnalyticsPage() {
  useDocumentTitle('Analytics');
  const { isDark } = useTheme();
  const { enrolledCourses, stats, weeklyActivity, activityLog, getCourseById } = useLearning();

  const weeklyHours = weeklyActivity.reduce((sum, d) => sum + d.hours, 0);
  const weeklyLessons = weeklyActivity.reduce((sum, d) => sum + d.lessons, 0);
  const avgDailyHours = (weeklyHours / 7).toFixed(1);

  const categoryBreakdown = useMemo(() => {
    const map = {};
    enrolledCourses.forEach((course) => {
      map[course.category] = (map[course.category] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [enrolledCourses]);

  const courseProgressData = useMemo(() => {
    return enrolledCourses.map((c) => ({
      name: c.title.length > 22 ? `${c.title.slice(0, 22)}…` : c.title,
      progress: c.progressStats.percentage,
      completed: c.progressStats.completedCount,
      total: c.progressStats.totalCount,
    }));
  }, [enrolledCourses]);

  const quizPerformanceData = useMemo(() => {
    return enrolledCourses
      .filter((c) => c.bestQuizAttempt)
      .map((c) => ({
        name: c.title.length > 18 ? `${c.title.slice(0, 18)}…` : c.title,
        score: c.bestQuizAttempt.percentage,
        passed: c.bestQuizAttempt.passed,
      }));
  }, [enrolledCourses]);

  const gridColor = isDark ? '#1e293b' : '#e2e8f0';
  const tickColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
          Performance Insights
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl dark:text-white">
          Learning Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Live metrics calculated directly from your enrolled courses and completed lessons.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Avg Daily Study"
          value={`${avgDailyHours}h`}
          subtext={`${weeklyHours.toFixed(1)}h across 7 days`}
          icon={Clock}
          tone="brand"
        />
        <StatCard
          label="Lessons This Week"
          value={weeklyLessons}
          subtext={`${stats.completedLessons} completed overall`}
          icon={BookOpen}
          tone="teal"
        />
        <StatCard
          label="Completion Rate"
          value={`${stats.overallPercentage}%`}
          subtext={`${stats.completedCourses} of ${stats.totalEnrolled} finished`}
          icon={TrendingUp}
          tone="navy"
        />
        <StatCard
          label="Avg Quiz Score"
          value={stats.totalQuizAttempts > 0 ? `${stats.averageQuizScore}%` : '—'}
          subtext={`${stats.quizzesPassed} passed · ${stats.totalQuizAttempts} attempt(s)`}
          icon={ClipboardCheck}
          tone="amber"
        />
        <StatCard
          label="Certificates Earned"
          value={stats.certificatesEarned}
          subtext={stats.certificatesEligible > 0 ? `${stats.certificatesEligible} ready to claim` : 'Pass quiz + 100% lessons'}
          icon={Award}
          tone="teal"
        />
      </div>

      {enrolledCourses.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No analytics data yet"
          description="Enroll in at least one course and mark lessons complete to visualize your learning trends."
          action={
            <Link to="/courses">
              <Button variant="primary">Explore Courses</Button>
            </Link>
          }
        />
      ) : (
        <>
          {/* Charts Row */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Weekly Hours BarChart */}
            <div className="surface-card p-5 lg:col-span-7">
              <h2 className="text-base font-bold text-navy-900 dark:text-white">
                Daily Study Hours (This Week)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Updates dynamically whenever you complete or undo a lesson today.
              </p>
              <div className="mt-5 h-64 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyActivity} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: tickColor, fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: tickColor, fontSize: 12 }} />
                    <Tooltip content={<SimpleTooltip suffix=" hrs" />} />
                    <Bar dataKey="hours" fill="#635BFF" radius={[8, 8, 0, 0]} maxBarSize={38} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category Distribution PieChart */}
            <div className="surface-card p-5 lg:col-span-5">
              <h2 className="text-base font-bold text-navy-900 dark:text-white">
                Enrolled Categories
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Distribution across your active learning tracks.
              </p>
              <div className="mt-4 h-52 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={4}
                    >
                      {categoryBreakdown.map((entry, idx) => (
                        <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<SimpleTooltip suffix=" course(s)" />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs">
                {categoryBreakdown.map((entry, idx) => (
                  <span key={entry.name} className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    {entry.name} ({entry.value})
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Course Progress Comparison + Recent Activity */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="surface-card p-5 lg:col-span-7">
              <h2 className="text-base font-bold text-navy-900 dark:text-white">
                Course-Wise Completion
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Compare completed lessons against total lessons per course.
              </p>
              <div className="mt-5 h-60 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={courseProgressData}
                    layout="vertical"
                    margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridColor} />
                    <XAxis type="number" domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: tickColor, fontSize: 11 }} />
                    <YAxis type="category" dataKey="name" width={140} axisLine={false} tickLine={false} tick={{ fill: tickColor, fontSize: 11 }} />
                    <Tooltip content={<SimpleTooltip suffix="%" />} />
                    <Bar dataKey="progress" fill="#14b8a6" radius={[0, 8, 8, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-navy-800">
                {enrolledCourses.map((course) => (
                  <div key={course.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <Link
                        to={`/courses/${course.id}`}
                        className="font-semibold text-navy-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400 truncate pr-4"
                      >
                        {course.title}
                      </Link>
                      <span className="shrink-0 text-slate-500 dark:text-slate-400 tabular-nums">
                        {course.progressStats.completedCount}/{course.progressStats.totalCount} ({course.progressStats.percentage}%)
                      </span>
                    </div>
                    <ProgressBar value={course.progressStats.percentage} size="sm" />
                  </div>
                ))}
              </div>
            </div>

            <div className="surface-card p-5 lg:col-span-5 space-y-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ClipboardCheck className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                    <h2 className="text-base font-bold text-navy-900 dark:text-white">
                      Quiz Performance (Best Score)
                    </h2>
                  </div>
                  <span className="text-[11px] font-medium text-slate-400">Pass: 70%</span>
                </div>
                {quizPerformanceData.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-500">
                    Attempt a course quiz to view your assessment chart.
                  </p>
                ) : (
                  <div className="mt-4 h-44 w-full min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={quizPerformanceData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: tickColor, fontSize: 10 }} />
                        <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: tickColor, fontSize: 11 }} />
                        <Tooltip content={<SimpleTooltip suffix="%" />} />
                        <Bar dataKey="score" radius={[6, 6, 0, 0]} maxBarSize={36}>
                          {quizPerformanceData.map((entry) => (
                            <Cell key={entry.name} fill={entry.passed ? '#14b8a6' : '#f43f5e'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="border-t border-slate-100 pt-5 dark:border-navy-800">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-accent-600 dark:text-accent-400" />
                  <h2 className="text-base font-bold text-navy-900 dark:text-white">
                    Recent Learning Activity
                  </h2>
                </div>

                {activityLog.length === 0 ? (
                  <p className="py-8 text-center text-xs text-slate-500">
                    Complete lessons or quizzes to build your activity history.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3 max-h-64 overflow-y-auto pr-1">
                    {activityLog.map((entry) => {
                      const course = getCourseById(entry.courseId);
                      return (
                        <div
                          key={entry.id}
                          className="flex items-start gap-3 rounded-xl border border-slate-100 p-3 dark:border-navy-800"
                        >
                          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent-50 text-accent-600 dark:bg-accent-500/15 dark:text-accent-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-navy-900 dark:text-white">
                              {entry.lessonTitle}
                            </p>
                            <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                              {course?.title || 'Course'}
                            </p>
                            <p className="mt-1 text-[10px] font-medium text-slate-400">
                              {formatMinutes(entry.durationMin)} · {formatRelativeDate(entry.timestamp)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
