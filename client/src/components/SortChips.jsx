const OPTIONS = [
  { value: 'loved', label: 'Most Loved', hint: 'Most yes votes' },
  {
    value: 'divisive',
    label: 'Divisive',
    hint: 'Closest to 50/50 yes/no split',
  },
  { value: 'skipped', label: 'Skipped', hint: 'Fewest total votes' },
];

export default function SortChips({ value, onChange }) {
  return (
    <div className="flex gap-1 p-1 rounded-2xl bg-[#111111] border border-[#2a2a2a] w-full">
      {OPTIONS.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            title={opt.hint}
            aria-label={`${opt.label}: ${opt.hint}`}
            className={`flex-1 min-h-[42px] px-2 rounded-xl text-[11px] font-semibold transition-all duration-200 ${
              active
                ? 'bg-[#1f1f1f] text-[#4ade80] shadow-sm ring-1 ring-[#22c55e]/25'
                : 'text-[#6b7280] hover:text-[#9ca3af]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
