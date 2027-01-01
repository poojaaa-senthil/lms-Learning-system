import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, Heart, Compass, X } from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { EnrolledCourseCard } from '../components/courses/EnrolledCourseCard';
import { CourseCard } from '../components/courses/CourseCard';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { Button } from '../components/common/Button';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const STATUS_FILTERS = [
  { id: 'all', label: 'All Enrolled' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' },
];

export function MyLearningPage() {
  useDocumentTitle('My Learning');
  const {
    enrolledCourses,
    wishlistedCourses,
    isWishlisted,
    toggleWishlist,
    unenrollCourse,
    markNextLessonComplete,
    stats,
  } = useLearning();

  const [activeTab, setActiveTab] = useState('enrolled');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [courseToRemove, setCourseToRemove] = useState(null);

  const filteredEnrolled = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = enrolledCourses.filter((course) => {
      const matchesSearch =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.instructor.name.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'completed' && course.progressStats.isCompleted) ||
        (statusFilter === 'in-progress' && !course.progressStats.isCompleted);

      return matchesSearch && matchesStatus;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'progress-desc':
          return b.progressStats.percentage - a.progressStats.percentage;
        case 'progress-asc':
          return a.progressStats.percentage - b.progressStats.percentage;
        case 'title':
          return a.title.localeCompare(b.title);
        case 'recent':
        default:
          return new Date(b.lastAccessedAt) - new Date(a.lastAccessedAt);
      }
    });
  }, [enrolledCourses, searchQuery, statusFilter, sortBy]);

  const filteredWishlist = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return wishlistedCourses;
    return wishlistedCourses.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.instructor.name.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [wishlistedCourses, searchQuery]);

  const handleConfirmRemove = () => {
    if (courseToRemove) {
      unenrollCourse(courseToRemove.id);
      setCourseToRemove(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Learning Library
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl dark:text-white">
            My Learning
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {stats.totalEnrolled} enrolled · {stats.completedCourses} completed ·{' '}
            {stats.overallPercentage}% average progress
          </p>
        </div>

        <Link to="/courses">
          <Button variant="primary" size="sm">
            <Compass className="h-4 w-4" /> Explore More Courses
          </Button>
        </Link>
      </div>

      {/* Main Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-navy-800">
        <button
          type="button"
          onClick={() => setActiveTab('enrolled')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
            activeTab === 'enrolled'
              ? 'border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          Enrolled Courses
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs tabular-nums text-slate-600 dark:bg-navy-800 dark:text-slate-300">
            {enrolledCourses.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('wishlist')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
            activeTab === 'wishlist'
              ? 'border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          <Heart className="h-4 w-4" />
          Wishlist
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs tabular-nums text-slate-600 dark:bg-navy-800 dark:text-slate-300">
            {wishlistedCourses.length}
          </span>
        </button>
      </div>

      {/* Search, Filters & Sort */}
      <div className="surface-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={activeTab === 'enrolled' ? 'Search enrolled courses...' : 'Search wishlist...'}
            className="input-field pl-10 pr-9"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {activeTab === 'enrolled' && (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-navy-700 dark:bg-navy-800">
              {STATUS_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    statusFilter === f.id
                      ? 'bg-white text-brand-600 shadow-sm dark:bg-navy-900 dark:text-brand-400'
                      : 'text-slate-500 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field w-44 py-2 text-xs font-medium"
              aria-label="Sort enrolled courses"
            >
              <option value="recent">Recently Accessed</option>
              <option value="progress-desc">Highest Progress</option>
              <option value="progress-asc">Lowest Progress</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>
        )}
      </div>

      {/* Content */}
      {activeTab === 'enrolled' ? (
        enrolledCourses.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="You haven't enrolled in any courses yet"
            description="Discover courses tailored to your goals and start tracking your learning progress."
            action={
              <Link to="/courses">
                <Button variant="primary">Browse Course Catalog</Button>
              </Link>
            }
          />
        ) : filteredEnrolled.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No courses match your filters"
            description="Try switching the status tab or clearing your search query."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
              >
                Reset Filters
              </Button>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filteredEnrolled.map((course) => (
              <EnrolledCourseCard
                key={course.id}
                course={course}
                isWishlisted={isWishlisted(course.id)}
                onToggleWishlist={toggleWishlist}
                onRemove={setCourseToRemove}
                onMarkNext={markNextLessonComplete}
              />
            ))}
          </div>
        )
      ) : wishlistedCourses.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Save courses you want to take later using the heart icon on any course card."
          action={
            <Link to="/courses">
              <Button variant="primary">Explore Courses</Button>
            </Link>
          }
        />
      ) : filteredWishlist.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No wishlist matches"
          description="Clear your search to view all saved courses."
          action={
            <Button variant="outline" onClick={() => setSearchQuery('')}>
              Clear Search
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filteredWishlist.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(courseToRemove)}
        title="Remove enrollment?"
        message={
          courseToRemove
            ? `Are you sure you want to remove "${courseToRemove.title}" from My Learning? Your tracked progress (${courseToRemove.progressStats.completedCount}/${courseToRemove.progressStats.totalCount} lessons) will be removed.`
            : ''
        }
        confirmLabel="Remove Course"
        onConfirm={handleConfirmRemove}
        onCancel={() => setCourseToRemove(null)}
      />
    </div>
  );
}
