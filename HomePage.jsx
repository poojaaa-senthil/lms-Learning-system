import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  BarChart3,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  ShieldCheck,
  Star,
  TrendingUp,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { useAuth } from '../context/AuthContext';
import { CourseCard } from '../components/courses/CourseCard';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { Avatar } from '../components/common/Avatar';
import { ProgressBar } from '../components/common/ProgressBar';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import mockActivity from '../data/mockActivity.json';

const VALUE_PROPS = [
  {
    icon: Compass,
    title: 'Curated, Structured Tracks',
    description: 'Every course breaks complex topics into clear modules and lesson milestones you can follow at your own pace.',
  },
  {
    icon: TrendingUp,
    title: 'Real-Time Progress Tracking',
    description: 'Mark lessons complete and watch your completion rates, study hours, and weekly analytics update immediately.',
  },
  {
    icon: Layers,
    title: 'Unified Learning Workspace',
    description: 'Organize enrolled courses, save future tracks to your wishlist, set goals, and keep everything persisted locally.',
  },
  {
    icon: ShieldCheck,
    title: 'Focused, Distraction-Free UX',
    description: 'Clean navy, indigo, and teal interfaces built for deep work across desktop, tablet, and mobile screens.',
  },
];

export function HomePage() {
  useDocumentTitle('Learn Smarter. Grow Faster.');
  const { courses, categories } = useLearning();
  const { isAuthenticated, loginAsDemo } = useAuth();
  const navigate = useNavigate();

  const featuredCourses = courses.filter((c) => c.isFeatured).slice(0, 4);
  const displayCategories = categories.filter((c) => c !== 'All');

  const handleTryDemo = () => {
    loginAsDemo();
    navigate('/dashboard');
  };

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#E8ECF4] bg-white hero-mesh dark:border-navy-800 dark:bg-navy-950">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.45] dark:opacity-[0.12]"
          style={{
            backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Badge tone="brand" className="mb-5 px-3 py-1 shadow-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-accent-500" />
                LearnSphere LMS · Interactive Learning Platform
              </Badge>

              <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em] text-navy-900 sm:text-5xl lg:text-[58px] lg:leading-[1.06] dark:text-white">
                Learn Smarter.
                <span className="block text-gradient-brand">Grow Faster.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#64748B] sm:text-lg dark:text-slate-300">
                A modern workspace to discover industry-relevant courses, stream interactive video
                lessons, pass timed assessments, and earn verified PDF certificates.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to={isAuthenticated ? '/dashboard' : '/courses'}>
                  <Button size="lg" variant="primary">
                    {isAuthenticated ? 'Go to Dashboard' : 'Explore Courses'}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                {!isAuthenticated ? (
                  <Button size="lg" variant="outline" onClick={handleTryDemo}>
                    Try Demo Dashboard
                  </Button>
                ) : (
                  <Link to="/my-learning">
                    <Button size="lg" variant="outline">
                      Open My Learning
                    </Button>
                  </Link>
                )}
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-slate-200/80 pt-6 text-sm text-slate-600 dark:border-navy-800 dark:text-slate-400">
                <span className="inline-flex items-center gap-2 font-medium">
                  <CheckCircle2 className="h-4 w-4 text-accent-600" />
                  {courses.length} structured courses
                </span>
                <span className="inline-flex items-center gap-2 font-medium">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  4.8 avg. learner rating
                </span>
                <span className="inline-flex items-center gap-2 font-medium">
                  <Clock className="h-4 w-4 text-brand-600" />
                  Self-paced tracking
                </span>
              </div>
            </div>

            {/* Interactive dashboard preview card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl border border-white/10 banner-glow p-6 text-white shadow-elevated ring-1 ring-inset ring-white/10">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-rose-400/80" />
                      <span className="h-2 w-2 rounded-full bg-amber-400/80" />
                      <span className="h-2 w-2 rounded-full bg-accent-400/80" />
                      <span className="ml-2 text-[11px] font-medium text-slate-400">
                        Student Workspace
                      </span>
                    </div>
                    <p className="mt-1.5 font-display text-base font-bold">Weekly Progress Snapshot</p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-500/20 text-accent-300 ring-1 ring-accent-400/30">
                    <BarChart3 className="h-5 w-5" />
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/10 bg-white/[0.06] p-3.5 backdrop-blur-sm">
                    <p className="text-[11px] font-medium text-slate-300">Enrolled</p>
                    <p className="mt-1 font-display text-2xl font-extrabold tabular-nums">4 Courses</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.06] p-3.5 backdrop-blur-sm">
                    <p className="text-[11px] font-medium text-slate-300">Study Time</p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-accent-300 tabular-nums">10.7 hrs</p>
                  </div>
                </div>

                {/* Mini weekly bar visualization */}
                <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <span>Weekly Activity</span>
                    <span className="font-semibold text-accent-300">+18% pace</span>
                  </div>
                  <div className="mt-3 flex h-12 items-end gap-1.5">
                    {[48, 72, 36, 86, 60, 96, 42].map((pct, i) => (
                      <div key={i} className="flex h-full flex-1 flex-col justify-end">
                        <div
                          className={`w-full rounded-t-md transition-all ${
                            i === 5
                              ? 'bg-accent-400 shadow-[0_0_12px_rgba(45,212,191,0.4)]'
                              : 'bg-brand-500/85'
                          }`}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 space-y-2.5">
                  <div className="rounded-xl border border-white/10 bg-white/[0.05] p-3.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-white">React 18 Architecture</span>
                      <span className="font-bold text-brand-300 tabular-nums">40%</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-400">4 / 10 lessons completed</p>
                    <ProgressBar value={40} size="sm" tone="gradient" className="mt-2" />
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.05] p-3.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-white">UI/UX Design Systems</span>
                      <span className="font-bold text-accent-300 tabular-nums">100%</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-400">8 / 8 lessons · Certificate Earned</p>
                    <ProgressBar value={100} size="sm" tone="teal" className="mt-2" />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl border border-brand-400/20 bg-brand-600/20 px-3.5 py-2.5 text-xs">
                  <span className="flex items-center gap-2 text-brand-100">
                    <BookOpen className="h-3.5 w-3.5 text-accent-300" />
                    Progress syncs automatically in your browser
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Strip */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Browse by Topic
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 dark:text-white">
              Focus areas built for modern careers
            </h2>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            View full catalog <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {displayCategories.map((cat) => {
            const count = courses.filter((c) => c.category === cat).length;
            return (
              <Link
                key={cat}
                to={`/courses?category=${encodeURIComponent(cat)}`}
                className="surface-card group p-4 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-card dark:hover:border-brand-500/40"
              >
                <p className="text-sm font-bold text-navy-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
                  {cat}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {count} {count === 1 ? 'course' : 'courses'}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Courses */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-accent-600 dark:text-accent-400">
              Featured Curriculum
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 dark:text-white">
              Popular courses to start today
            </h2>
          </div>
          <Link to="/courses">
            <Button variant="outline" size="sm">
              Browse all {courses.length} courses
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>

      {/* Why LearnSphere */}
      <section className="border-y border-slate-200/80 bg-white py-16 dark:border-navy-800 dark:bg-navy-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Why LearnSphere
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl dark:text-white">
              Designed like the tools engineering teams actually love
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUE_PROPS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="surface-card p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-navy-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-accent-600 dark:text-accent-400">
            Learner Stories
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl dark:text-white">
            Trusted by ambitious students & developers
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {mockActivity.testimonials.map((t) => (
            <div key={t.id} className="surface-card flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center gap-0.5 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  “{t.quote}”
                </p>
              </div>
              <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-4 dark:border-navy-800">
                <Avatar initials={t.initials} size="sm" color="indigo" />
                <div>
                  <p className="text-sm font-bold text-navy-900 dark:text-white">{t.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-2xl banner-glow px-6 py-12 text-center text-white shadow-elevated ring-1 ring-inset ring-white/10 sm:px-12">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Ready to build your learning momentum?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
            Create a free local demo account or jump straight into the pre-populated student
            dashboard to explore analytics and real-time progress tracking.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link to={isAuthenticated ? '/dashboard' : '/register'}>
              <Button size="lg" variant="accent">
                {isAuthenticated ? 'Open Dashboard' : 'Create Free Account'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/courses">
              <Button
                size="lg"
                variant="outline"
                className="border-white/20 bg-white/5 text-white hover:bg-white/15"
              >
                Explore Catalog
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
