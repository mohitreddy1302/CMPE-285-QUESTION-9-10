export default function ProgressBar({ current, total, className = '' }) {
  const pct = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;

  return (
    <div className={`w-full max-w-[300px] ${className}`}>
      <div className="flex justify-between text-[11px] text-[#6b7280] mb-1.5 font-medium uppercase tracking-wide">
        <span>Progress</span>
        <span className="text-[#f9fafb] tabular-nums normal-case">
          {current} / {total}
        </span>
      </div>
      <div className="h-2 rounded-full bg-[#141414] border border-[#2a2a2a] overflow-hidden shadow-inner">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#16a34a] via-[#22c55e] to-[#4ade80] transition-all duration-500 ease-out shadow-[0_0_12px_rgba(34,197,94,0.4)]"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
