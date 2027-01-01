import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  Clock,
  BookOpen,
  Users,
  Globe,
  CheckCircle2,
  Circle,
  Heart,
  Trash2,
  Calendar,
  Award,
  Sparkles,
  Check,
  Play,
  ClipboardCheck,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { useAuth } from '../context/AuthContext';
import { CourseThumbnail } from '../components/courses/CourseThumbnail';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Avatar } from '../components/common/Avatar';
import { ProgressBar } from '../components/common/ProgressBar';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { EmptyState } from '../components/common/EmptyState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  formatPrice,
  formatDuration,
  formatCompactNumber,
  formatMinutes,
  groupLessonsByModule,
} from '../utils/formatters';
import { getCourseProgress } from '../utils/progress';

export function CourseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const {
    getCourseById,
    isEnrolled,
    isWishlisted,
    enrollCourse,
    unenrollCourse,
    toggleWishlist,
    progressMap,
    toggleLessonComplete,
    touchCourseAccess,
    getQuizByCourseId,
    getCertificateEligibility,
    getLastAccessedLesson,
  } = useLearning();

  const [showRemoveModal, setShowRemoveModal] = useState(false);

  const course = getCourseById(id);
  useDocumentTitle(course ? course.title : 'Course Not Found');

  const enrolled = course ? isEnrolled(course.id) : false;
  const wishlisted = course ? isWishlisted(course.id) : false;
  const completedIds = course ? progressMap[course.id] || [] : [];
  const progressStats = getCourseProgress(course, completedIds);
  const quiz = course ? getQuizByCourseId(course.id) : null;
  const eligibility = course ? getCertificateEligibility(course.id) : null;
  const lastLessonId = course ? getLastAccessedLesson(course.id) : null;
  const resumePlayerPath = course
    ? `/learn/${course.id}/${lastLessonId || course.lessons[0]?.id}`
    : '/courses';
  const modules = course ? groupLessonsByModule(course.lessons) : {};

  useEffect(() => {
    if (course && enrolled) {
      touchCourseAccess(course.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course?.id, enrolled]);

  if (!course) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState
          icon={BookOpen}
          title="Course not found"
          description="The course you are looking for does not exist or may have been moved."
          action={
            <Link to="/courses">
              <Button variant="primary">Back to Course Catalog</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const handleEnroll = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/courses/${course.id}` } });
      return;
    }
    enrollCourse(course.id);
  };

  const handleConfirmRemove = () => {
    unenrollCourse(course.id);
    setShowRemoveModal(false);
  };

  return (
    <div className="animate-fade-in">
      {/* Dark navy header banner with subtle brand glow */}
      <section className="border-b border-white/10 banner-glow text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <Link
            to={enrolled ? '/my-learning' : '/courses'}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {enrolled ? 'Back to My Learning' : 'Back to Explore Courses'}
          </Link>

          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="border-brand-400/30 bg-brand-500/20 text-brand-200">
                  {course.category}
                </Badge>
                <Badge className="border-white/15 bg-white/10 text-slate-200">
                  {course.level}
                </Badge>
                {enrolled && (
                  <Badge className="border-accent-400/30 bg-accent-500/20 text-accent-200">
                    <CheckCircle2 className="h-3 w-3" /> Enrolled
                  </Badge>
                )}
              </div>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                {course.title}
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
                {course.subtitle}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-slate-300">
                <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
                  <Star className="h-4 w-4 fill-current" />
                  {course.rating}
                  <span className="font-normal text-slate-400">
                    ({formatCompactNumber(course.reviewsCount)} reviews)
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-slate-400" />
                  {formatCompactNumber(course.studentsCount)} learners
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-slate-400" />
                  {formatDuration(course.durationHours)} total
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-slate-400" />
                  {course.language}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  Updated {course.updatedAt}
                </span>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <Avatar initials={course.instructor.initials} size="md" color="indigo" />
                <div>
                  <p className="text-sm font-semibold text-white">{course.instructor.name}</p>
                  <p className="text-xs text-slate-400">{course.instructor.role}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Sidebar */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Content */}
          <div className="space-y-8 lg:col-span-8">
            {/* Interactive Progress Card for enrolled learners */}
            {enrolled && (
              <div className="surface-card border-brand-200/80 p-6 dark:border-brand-500/30">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-navy-900 dark:text-white">
                      Your Course Progress
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                      Completed <strong className="text-navy-900 dark:text-white">{progressStats.completedCount}</strong> of{' '}
                      <strong className="text-navy-900 dark:text-white">{progressStats.totalCount}</strong> lessons
                      {' · '}
                      {progressStats.pendingCount} pending
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-2xl font-extrabold tabular-nums ${
                        progressStats.isCompleted
                          ? 'text-accent-600 dark:text-accent-400'
                          : 'text-brand-600 dark:text-brand-400'
                      }`}
                    >
                      {progressStats.percentage}%
                    </span>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {progressStats.completedHours}h / {progressStats.totalHours}h logged
                    </p>
                  </div>
                </div>
                <ProgressBar value={progressStats.percentage} size="lg" className="mt-4" />
              </div>
            )}

            {/* What you'll learn */}
            <div className="surface-card p-6">
              <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                Skills you will build
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {course.skills.map((skill) => (
                  <div key={skill} className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-50 text-accent-600 dark:bg-accent-500/15 dark:text-accent-400">
                      <Check className="h-3.5 w-3.5" />
                    </div>
                    <span>{skill}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Course Syllabus & Interactive Lesson Tracker */}
            <div className="surface-card p-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                    Course Curriculum
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {Object.keys(modules).length} modules · {course.lessons.length} lessons ·{' '}
                    {formatDuration(course.durationHours)}
                  </p>
                </div>
                {enrolled ? (
                  <Badge tone="brand">Click any lesson to update progress</Badge>
                ) : (
                  <Badge tone="slate">Enroll to track lesson completion</Badge>
                )}
              </div>

              <div className="mt-5 space-y-5">
                {Object.entries(modules).map(([moduleName, moduleLessons]) => {
                  const moduleDone = moduleLessons.filter((l) => completedIds.includes(l.id)).length;
                  return (
                    <div
                      key={moduleName}
                      className="overflow-hidden rounded-2xl border border-slate-200/80 dark:border-navy-800"
                    >
                      <div className="flex items-center justify-between bg-slate-50 px-4 py-3 dark:bg-navy-800/60">
                        <h3 className="text-sm font-bold text-navy-900 dark:text-white">
                          {moduleName}
                        </h3>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                          {enrolled ? `${moduleDone}/${moduleLessons.length} done` : `${moduleLessons.length} lessons`}
                        </span>
                      </div>

                      <div className="divide-y divide-slate-100 dark:divide-navy-800">
                        {moduleLessons.map((lesson) => {
                          const done = enrolled && completedIds.includes(lesson.id);
                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              disabled={!enrolled}
                              onClick={() => enrolled && toggleLessonComplete(course.id, lesson.id)}
                              className={`flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors ${
                                enrolled
                                  ? 'hover:bg-slate-50 cursor-pointer dark:hover:bg-navy-800/40'
                                  : 'cursor-default opacity-90'
                              }`}
                            >
                              {done ? (
                                <CheckCircle2 className="h-5 w-5 shrink-0 text-accent-600 dark:text-accent-400" />
                              ) : (
                                <Circle
                                  className={`h-5 w-5 shrink-0 ${
                                    enrolled
                                      ? 'text-slate-300 dark:text-navy-600'
                                      : 'text-slate-200 dark:text-navy-700'
                                  }`}
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <p
                                  className={`text-sm font-medium ${
                                    done
                                      ? 'text-slate-500 line-through dark:text-slate-400'
                                      : 'text-navy-900 dark:text-slate-100'
                                  }`}
                                >
                                  {lesson.title}
                                </p>
                              </div>
                              <span className="shrink-0 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                                {formatMinutes(lesson.durationMin)}
                              </span>
                              {enrolled && (
                                <Link
                                  to={`/learn/${course.id}/${lesson.id}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-100 dark:border-brand-500/30 dark:bg-brand-500/15 dark:text-brand-300"
                                >
                                  <Play className="h-3 w-3 fill-current" /> Watch
                                </Link>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-200/70 bg-brand-50/50 p-4 text-xs text-slate-700 dark:border-brand-500/25 dark:bg-brand-500/10 dark:text-slate-200">
                <div className="flex items-center gap-2.5">
                  <Award className="h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400" />
                  <p>
                    Complete all <strong>{course.lessons.length} video lessons</strong> and pass the{' '}
                    <strong>{quiz?.title || 'course assessment'}</strong> ({quiz?.passPercentage || 70}%+) to unlock your verified PDF certificate.
                  </p>
                </div>
                {enrolled && quiz && (
                  <Link to={`/courses/${course.id}/quiz`}>
                    <Button size="sm" variant={eligibility?.quizPassed ? 'accent' : 'primary'}>
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      {eligibility?.quizPassed ? `Passed (${eligibility.bestScore}%)` : 'Take Quiz'}
                    </Button>
                  </Link>
                )}
              </div>
            </div>

            {/* Prerequisites */}
            <div className="surface-card p-6">
              <h2 className="text-lg font-bold text-navy-900 dark:text-white">Prerequisites</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {course.prerequisites.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Instructor card */}
            <div className="surface-card p-6">
              <h2 className="text-lg font-bold text-navy-900 dark:text-white">Your Instructor</h2>
              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
                <Avatar initials={course.instructor.initials} size="lg" color="navy" />
                <div>
                  <h3 className="text-base font-bold text-navy-900 dark:text-white">
                    {course.instructor.name}
                  </h3>
                  <p className="text-xs font-medium text-brand-600 dark:text-brand-400">
                    {course.instructor.role}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {course.instructor.bio}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sticky Enrollment Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-5">
              <div className="surface-card overflow-hidden">
                <CourseThumbnail course={course} className="h-44" />
                <div className="p-6">
                  <div className="flex items-baseline justify-between">
                    <span className="text-3xl font-extrabold text-navy-900 dark:text-white">
                      {formatPrice(course.price)}
                    </span>
                    <Badge tone={course.price === 0 ? 'teal' : 'navy'}>
                      {course.price === 0 ? 'Open Access' : 'Full Access'}
                    </Badge>
                  </div>

                  <div className="mt-5 space-y-2.5">
                    {enrolled ? (
                      <>
                        <Link to={resumePlayerPath} className="block">
                          <Button variant="primary" size="lg" className="w-full">
                            <Play className="h-4 w-4 fill-current" />
                            {progressStats.percentage > 0 ? 'Resume Video Player' : 'Start Learning'}
                          </Button>
                        </Link>
                        {quiz && (
                          <Link to={`/courses/${course.id}/quiz`} className="block">
                            <Button variant="outline" size="md" className="w-full">
                              <ClipboardCheck className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                              {eligibility?.quizPassed
                                ? `Quiz Passed (${eligibility.bestScore}%)`
                                : 'Take Assessment Quiz'}
                            </Button>
                          </Link>
                        )}
                        {(eligibility?.certificate || eligibility?.isEligible) && (
                          <Link to="/certificates" className="block">
                            <Button variant="accent" size="md" className="w-full">
                              <Award className="h-4 w-4" />
                              {eligibility.certificate ? 'View Certificate' : 'Claim Certificate'}
                            </Button>
                          </Link>
                        )}
                        <Button
                          variant="outline"
                          size="md"
                          onClick={() => setShowRemoveModal(true)}
                          className="w-full text-rose-600 hover:border-rose-200 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove Enrollment
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button variant="primary" size="lg" onClick={handleEnroll} className="w-full">
                          <Sparkles className="h-4 w-4" />
                          Enroll in Course
                        </Button>
                        <Button
                          variant="outline"
                          size="md"
                          onClick={() => {
                            if (!isAuthenticated) {
                              navigate('/login', { state: { from: `/courses/${course.id}` } });
                              return;
                            }
                            toggleWishlist(course.id);
                          }}
                          className="w-full"
                        >
                          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
                          {wishlisted ? 'Saved to Wishlist' : 'Add to Wishlist'}
                        </Button>
                      </>
                    )}
                  </div>

                  <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-xs text-slate-600 dark:border-navy-800 dark:text-slate-300">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <BookOpen className="h-3.5 w-3.5" /> Lessons
                      </span>
                      <span className="font-semibold text-navy-900 dark:text-white">
                        {course.lessons.length} lessons
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <Clock className="h-3.5 w-3.5" /> Duration
                      </span>
                      <span className="font-semibold text-navy-900 dark:text-white">
                        {formatDuration(course.durationHours)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <Award className="h-3.5 w-3.5" /> Level
                      </span>
                      <span className="font-semibold text-navy-900 dark:text-white">
                        {course.level}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <ConfirmModal
        isOpen={showRemoveModal}
        title="Remove enrollment?"
        message={`Are you sure you want to remove "${course.title}" from My Learning? Your recorded lesson progress for this course will also be cleared.`}
        confirmLabel="Remove Course"
        onConfirm={handleConfirmRemove}
        onCancel={() => setShowRemoveModal(false)}
      />
    </div>
  );
}
