import { Search, SlidersHorizontal, LayoutGrid, List, X } from 'lucide-react';

const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced'];
const PRICE_FILTERS = [
  { value: 'all', label: 'All Prices' },
  { value: 'free', label: 'Free' },
  { value: 'paid', label: 'Paid' },
];

export function CourseFilters({
  searchQuery,
  onSearchChange,
  categories,
  selectedCategory,
  onCategoryChange,
  selectedLevel,
  onLevelChange,
  priceFilter,
  onPriceChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  onReset,
  hasActiveFilters,
  totalResults,
}) {
  return (
    <div className="space-y-4">
      {/* Top search & control bar */}
      <div className="surface-card p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search courses, skills, or instructors..."
              className="input-field pl-10 pr-9"
              aria-label="Search courses"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
            <select
              value={selectedLevel}
              onChange={(e) => onLevelChange(e.target.value)}
              className="input-field py-2.5 text-xs font-medium sm:w-36"
              aria-label="Filter by level"
            >
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl === 'All' ? 'All Levels' : lvl}
                </option>
              ))}
            </select>

            <select
              value={priceFilter}
              onChange={(e) => onPriceChange(e.target.value)}
              className="input-field py-2.5 text-xs font-medium sm:w-32"
              aria-label="Filter by price"
            >
              {PRICE_FILTERS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="input-field col-span-2 py-2.5 text-xs font-medium sm:col-span-1 sm:w-44"
              aria-label="Sort courses"
            >
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Recently Updated</option>
              <option value="duration-asc">Shortest First</option>
              <option value="price-asc">Price: Low to High</option>
            </select>

            <div className="hidden sm:flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-navy-700 dark:bg-navy-800">
              <button
                type="button"
                onClick={() => onViewModeChange('grid')}
                className={`rounded-lg p-1.5 transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white text-brand-600 shadow-sm dark:bg-navy-900 dark:text-brand-400'
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('list')}
                className={`rounded-lg p-1.5 transition-colors ${
                  viewMode === 'list'
                    ? 'bg-white text-brand-600 shadow-sm dark:bg-navy-900 dark:text-brand-400'
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                }`}
                aria-label="List view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Category pills + result count */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onCategoryChange(category)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-navy-900 dark:border-navy-700 dark:bg-navy-900 dark:text-slate-300 dark:hover:border-navy-600'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <strong className="font-semibold text-navy-900 dark:text-white">{totalResults}</strong>{' '}
            {totalResults === 1 ? 'course' : 'courses'}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
