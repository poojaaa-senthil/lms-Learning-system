import { Link, useNavigate } from 'react-router-dom';
import { Star, Clock, BookOpen, Heart, CheckCircle2, ArrowRight } from 'lucide-react';
import { CourseThumbnail } from './CourseThumbnail';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Avatar } from '../common/Avatar';
import { formatPrice, formatDuration, formatCompactNumber } from '../../utils/formatters';
import { useLearning } from '../../context/LearningContext';

export function CourseCard({ course, view = 'grid' }) {
  const navigate = useNavigate();
  const { isEnrolled, isWishlisted, toggleWishlist, enrollCourse } = useLearning();
  const enrolled = isEnrolled(course.id);
  const wishlisted = isWishlisted(course.id);

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(course.id);
  };

  const handlePrimaryAction = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (enrolled) {
      navigate(`/courses/${course.id}`);
    } else {
      const ok = enrollCourse(course.id);
      if (!ok) navigate('/login', { state: { from: `/courses/${course.id}` } });
    }
  };

  if (view === 'list') {
    return (
      <article className="surface-card-hover group overflow-hidden">
        <div className="flex flex-col md:flex-row">
          <Link to={`/courses/${course.id}`} className="md:w-72 shrink-0 block">
            <CourseThumbnail course={course} className="h-44 md:h-full" />
          </Link>
          <div className="flex flex-1 flex-col justify-between p-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge tone="brand">{course.level}</Badge>
                  {enrolled && (
                    <Badge tone="teal">
                      <CheckCircle2 className="h-3 w-3" /> Enrolled
                    </Badge>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleWishlist}
                  aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                  className={`rounded-lg p-1.5 transition-colors ${
                    wishlisted
                      ? 'bg-rose-50 text-rose-500 dark:bg-rose-500/15'
                      : 'text-slate-400 hover:bg-slate-100 hover:text-rose-500 dark:hover:bg-navy-800'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>
              <Link to={`/courses/${course.id}`}>
                <h3 className="mt-2.5 text-lg font-bold text-navy-900 transition-colors group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
                  {course.title}
                </h3>
              </Link>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
                {course.subtitle}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  {course.rating} ({formatCompactNumber(course.reviewsCount)})
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {formatDuration(course.durationHours)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5" />
                  {course.lessons.length} lessons
                </span>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-navy-800">
              <div className="flex items-center gap-2.5">
                <Avatar initials={course.instructor.initials} size="sm" color="navy" />
                <div>
                  <p className="text-xs font-semibold text-navy-900 dark:text-white">{course.instructor.name}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{course.instructor.role}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-base font-bold text-navy-900 dark:text-white">
                  {formatPrice(course.price)}
                </span>
                <Button size="sm" variant={enrolled ? 'accent' : 'primary'} onClick={handlePrimaryAction}>
                  {enrolled ? 'Continue' : 'Enroll Now'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="surface-card-hover group flex h-full flex-col overflow-hidden">
      <div className="relative">
        <Link to={`/courses/${course.id}`} className="block">
          <CourseThumbnail course={course} className="h-40" />
        </Link>
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-sm transition-all ${
            wishlisted
              ? 'bg-rose-500 text-white shadow-sm'
              : 'bg-navy-950/50 text-white/90 hover:bg-navy-950/75'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
            <Star className="h-3.5 w-3.5 fill-current" />
            {course.rating}
            <span className="font-normal text-slate-400">({formatCompactNumber(course.reviewsCount)})</span>
          </span>
          {enrolled ? (
            <Badge tone="teal">
              <CheckCircle2 className="h-3 w-3" /> Enrolled
            </Badge>
          ) : (
            <span className="text-slate-500 dark:text-slate-400">{formatCompactNumber(course.studentsCount)} learners</span>
          )}
        </div>

        <Link to={`/courses/${course.id}`} className="mt-2.5 block">
          <h3 className="text-base font-bold leading-snug text-navy-900 transition-colors group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400 line-clamp-2">
            {course.title}
          </h3>
        </Link>

        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
          {course.subtitle}
        </p>

        <div className="mt-4 flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {formatDuration(course.durationHours)}
          </span>
          <span className="inline-flex items-center gap-1">
            <BookOpen className="h-3.5 w-3.5" />
            {course.lessons.length} lessons
          </span>
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-center gap-2 border-t border-slate-100 pt-3.5 dark:border-navy-800">
            <Avatar initials={course.instructor.initials} size="sm" color="navy" />
            <span className="truncate text-xs font-medium text-slate-600 dark:text-slate-300">
              {course.instructor.name}
            </span>
            <span
              className={`ml-auto text-sm font-bold ${
                course.price === 0
                  ? 'text-accent-600 dark:text-accent-400'
                  : 'text-navy-900 dark:text-white'
              }`}
            >
              {formatPrice(course.price)}
            </span>
          </div>

          <div className="mt-3.5 flex items-center gap-2">
            <Button
              size="sm"
              variant={enrolled ? 'accent' : 'primary'}
              onClick={handlePrimaryAction}
              className="flex-1"
            >
              {enrolled ? 'Continue Learning' : 'Enroll Now'}
            </Button>
            <Link
              to={`/courses/${course.id}`}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-navy-700 dark:text-slate-200 dark:hover:bg-navy-800"
            >
              Details
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
