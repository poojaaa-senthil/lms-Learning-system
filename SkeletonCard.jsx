export function SkeletonCard() {
  return (
    <div className="surface-card overflow-hidden p-0">
      <div className="h-44 skeleton-shimmer" />
      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between">
          <div className="h-4 w-20 rounded-full skeleton-shimmer" />
          <div className="h-4 w-16 rounded-full skeleton-shimmer" />
        </div>
        <div className="h-5 w-4/5 rounded-lg skeleton-shimmer" />
        <div className="h-3.5 w-full rounded skeleton-shimmer" />
        <div className="h-3.5 w-2/3 rounded skeleton-shimmer" />
        <div className="pt-3 flex items-center justify-between border-t border-[#F1F4F9] dark:border-navy-800">
          <div className="h-7 w-24 rounded-full skeleton-shimmer" />
          <div className="h-8 w-24 rounded-[10px] skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}
