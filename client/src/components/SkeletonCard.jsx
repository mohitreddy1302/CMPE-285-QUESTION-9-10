export default function SkeletonCard() {
  return (
    <div className="w-full h-full min-h-[160px] rounded-2xl bg-[#121212] border border-[#2a2a2a] overflow-hidden flex flex-col">
      <div className="flex-[1.15] min-h-[120px] skeleton-shimmer" />
      <div className="p-4 space-y-2.5 border-t border-[#2a2a2a] shrink-0">
        <div className="h-5 skeleton-shimmer rounded-md w-3/4" />
        <div className="h-3 skeleton-shimmer rounded w-full" />
        <div className="h-3 skeleton-shimmer rounded w-5/6" />
      </div>
    </div>
  );
}
