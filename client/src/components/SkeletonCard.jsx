export default function SkeletonCard() {
  return (
    <div className="w-full max-w-[390px] h-[min(calc(100dvh-268px),600px)] rounded-[1.35rem] bg-[#121212] border border-[#2a2a2a] overflow-hidden flex flex-col ring-1 ring-white/[0.06] shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
      <div className="h-[65%] skeleton-shimmer" />
      <div className="flex-1 p-5 space-y-3 border-t border-[#2a2a2a] bg-[#0f0f0f]">
        <div className="h-6 skeleton-shimmer rounded-lg w-4/5" />
        <div className="h-3.5 skeleton-shimmer rounded w-full" />
        <div className="h-3.5 skeleton-shimmer rounded w-11/12" />
        <div className="h-3.5 skeleton-shimmer rounded w-2/3" />
      </div>
    </div>
  );
}
