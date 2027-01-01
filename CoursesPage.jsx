import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { CourseFilters } from '../components/courses/CourseFilters';
import { CourseCard } from '../components/courses/CourseCard';
import { EmptyState } from '../components/common/EmptyState';
import { Button } from '../components/common/Button';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function CoursesPage() {
  useDocumentTitle('Explore Courses');
  const { courses, categories } = useLearning();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [priceFilter, setPriceFilter] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    const qParam = searchParams.get('q');
    const catParam = searchParams.get('category');
    if (qParam !== null) setSearchQuery(qParam);
    if (catParam && categories.includes(catParam)) setSelectedCategory(catParam);
  }, [searchParams, categories]);

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLevel('All');
    setPriceFilter('all');
    setSortBy('popular');
    setSearchParams({});
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedLevel !== 'All' ||
    priceFilter !== 'all';

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = courses.filter((course) => {
      const matchesSearch =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.subtitle.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q) ||
        course.instructor.name.toLowerCase().includes(q) ||
        course.skills.some((s) => s.toLowerCase().includes(q));

      const matchesCategory = selectedCategory === 'All' || course.category === selectedCategory;
      const matchesLevel = selectedLevel === 'All' || course.level === selectedLevel;
      const matchesPrice =
        priceFilter === 'all' ||
        (priceFilter === 'free' && course.price === 0) ||
        (priceFilter === 'paid' && course.price > 0);

      return matchesSearch && matchesCategory && matchesLevel && matchesPrice;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.rating - a.rating || b.reviewsCount - a.reviewsCount;
        case 'newest':
          return new Date(b.updatedAt) - new Date(a.updatedAt);
        case 'duration-asc':
          return a.durationHours - b.durationHours;
        case 'price-asc':
          return a.price - b.price;
        case 'popular':
        default:
          return b.studentsCount - a.studentsCount;
      }
    });
  }, [courses, searchQuery, selectedCategory, selectedLevel, priceFilter, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-in">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
          Course Catalog
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-navy-900 dark:text-white">
          Explore Courses
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          Search, filter, and enroll in structured courses spanning frontend engineering, UI/UX
          design systems, data analytics, cloud foundations, and applied AI.
        </p>
      </div>

      <CourseFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        selectedLevel={selectedLevel}
        onLevelChange={setSelectedLevel}
        priceFilter={priceFilter}
        onPriceChange={setPriceFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onReset={handleReset}
        hasActiveFilters={hasActiveFilters}
        totalResults={filteredCourses.length}
      />

      <div className="mt-7">
        {filteredCourses.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No matching courses found"
            description="Try adjusting your search keywords, level, or category filters to see more results."
            action={
              <Button variant="primary" onClick={handleReset}>
                Clear all filters
              </Button>
            }
          />
        ) : viewMode === 'list' ? (
          <div className="space-y-4">
            {filteredCourses.map((course) => (
              <CourseCard key={course.id} course={course} view="list" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => (
              <CourseCard key={course.id} course={course} view="grid" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
