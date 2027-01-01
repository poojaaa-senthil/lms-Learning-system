import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Heart,
  Trash2,
  Clock,
  BookOpen,
  Play,
  ClipboardCheck,
  Award,
} from 'lucide-react';
import { CourseThumbnail } from './CourseThumbnail';
import { ProgressBar } from '../common/ProgressBar';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Avatar } from '../common/Avatar';
import { formatRelativeDate } from '../../utils/formatters';
import { getNextIncompleteLesson } from '../../utils/progress';

export function EnrolledCourseCard({
  course,
  isWishlisted,
  onToggleWishlist,
  onRemove,
  onMarkNext,
}) {
  const { completedCount, totalCount, percentage, isCompleted } = course.progressStats;
  const nextLesson = getNextIncompleteLesson(course, course.completedLessonIds);
  const resumeLessonId = course.lastLessonId || nextLesson?.id || course.lessons[0]?.id;
  const playerUrl = `/learn/${course.id}/${resumeLessonId}`;
  const eligibility = course.certificateEligibility;

  return (
    <article className="surface-card-hover group flex h-full flex-col overflow-hidden">
      <div className="relative">
        <Link to={`/courses/${course.id}`} className="block">
          <CourseThumbnail course={course} className="h-36" />
        </Link>
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleWishlist(course.id)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-sm transition-colors ${
              isWishlisted
                ? 'bg-rose-500 text-white'
                : 'bg-navy-950/50 text-white/90 hover:bg-navy-950/75'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => onRemove(course)}
            aria-label={`Remove ${course.title} enrollment`}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-950/50 text-white/90 backdrop-blur-sm transition-colors hover:bg-rose-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <Badge tone={isCompleted ? 'teal' : percentage > 0 ? 'brand' : 'slate'}>
            {isCompleted ? (
              <>
                <CheckCircle2 className="h-3 w-3" /> Completed
              </>
            ) : percentage > 0 ? (
              'In Progress'
            ) : (
              'Not Started'
            )}
          </Badge>
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
            <Clock className="h-3 w-3" />
            {formatRelativeDate(course.lastAccessedAt)}
          </span>
        </div>

        <Link to={`/courses/${course.id}`} className="mt-2.5 block">
          <h3 className="text-base font-bold leading-snug text-navy-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400 line-clamp-2">
            {course.title}
          </h3>
        </Link>

        <div className="mt-2.5 flex items-center gap-2">
          <Avatar initials={course.instructor.initials} size="sm" color="navy" />
          <span className="truncate text-xs text-slate-600 dark:text-slate-300">
            {course.instructor.name} · {course.instructor.role}
          </span>
        </div>

        {/* Dynamic progress bar */}
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300">
              <BookOpen className="h-3.5 w-3.5 text-slate-400" />
              {completedCount}/{totalCount} lessons
            </span>
            <span
              className={`font-bold tabular-nums ${
                isCompleted
                  ? 'text-accent-600 dark:text-accent-400'
                  : 'text-brand-600 dark:text-brand-400'
              }`}
            >
              {percentage}%
            </span>
          </div>
          <ProgressBar value={percentage} size="md" />
          {nextLesson && (
            <p className="truncate pt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Next: <span className="font-medium text-slate-700 dark:text-slate-200">{nextLesson.title}</span>
            </p>
          )}
        </div>

        {/* Dynamic quiz & certificate status chips */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {course.bestQuizAttempt ? (
            <Badge tone={course.bestQuizAttempt.passed ? 'teal' : 'rose'}>
              <ClipboardCheck className="h-3 w-3" />
              Quiz: {course.bestQuizAttempt.percentage}%
            </Badge>
          ) : (
            <Badge tone="slate">
              <ClipboardCheck className="h-3 w-3" /> Quiz pending
            </Badge>
          )}
          {eligibility?.certificate ? (
            <Badge tone="teal">
              <Award className="h-3 w-3" /> Certified
            </Badge>
          ) : eligibility?.isEligible ? (
            <Badge tone="brand">
              <Award className="h-3 w-3" /> Claim Cert
            </Badge>
          ) : null}
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          <Link to={playerUrl} className="flex-1 min-w-[130px]">
            <Button
              size="sm"
              variant={isCompleted ? 'outline' : 'primary'}
              className="w-full"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              {isCompleted ? 'Rewatch' : percentage > 0 ? 'Resume' : 'Start Video'}
            </Button>
          </Link>
          <Link to={eligibility?.certificate || eligibility?.isEligible ? '/certificates' : `/courses/${course.id}/quiz`}>
            <Button
              size="sm"
              variant={eligibility?.certificate || eligibility?.isEligible ? 'accent' : 'outline'}
              title={eligibility?.certificate ? 'View Certificate' : 'Take Course Quiz'}
            >
              {eligibility?.certificate || eligibility?.isEligible ? (
                <Award className="h-3.5 w-3.5" />
              ) : (
                <ClipboardCheck className="h-3.5 w-3.5" />
              )}
              {eligibility?.certificate ? 'Cert' : eligibility?.isEligible ? 'Claim' : 'Quiz'}
            </Button>
          </Link>
          {!isCompleted && nextLesson && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onMarkNext(course.id)}
              title={`Mark "${nextLesson.title}" as complete`}
            >
              +1
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
