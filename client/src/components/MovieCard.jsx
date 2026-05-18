import Poster from './Poster';
import { GENRE_COLORS } from '../utils/poster';

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export default function MovieCard({ item, dragX = 0, exiting = false }) {
  const progress = clamp(Math.abs(dragX) / 110, 0, 1);
  const yesOpacity = dragX > 0 ? progress : 0;
  const noOpacity = dragX < 0 ? progress : 0;
  const accent = GENRE_COLORS[item.genre] || '333333';

  return (
    <div
      className={`relative w-full h-full rounded-[1.35rem] bg-[#0f0f0f] overflow-hidden select-none flex flex-col ring-1 ring-white/[0.08] shadow-[0_28px_70px_rgba(0,0,0,0.65)] transition-opacity duration-200 ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div
        className="absolute inset-0 z-20 pointer-events-none transition-opacity duration-100"
        style={{
          opacity: yesOpacity,
          background: `linear-gradient(135deg, rgba(34,197,94,${0.4 * yesOpacity}) 0%, transparent 50%)`,
        }}
      >
        <div
          className="absolute top-7 right-5 px-4 py-2.5 rounded-2xl border-[3px] border-[#22c55e] bg-[#22c55e]/10 text-[#4ade80] font-black text-2xl tracking-wider rotate-12 backdrop-blur-sm"
          style={{
            transform: `scale(${0.88 + yesOpacity * 0.15})`,
            boxShadow: `0 0 ${32 * yesOpacity}px rgba(34,197,94,0.55)`,
          }}
        >
          ✓ YES
        </div>
      </div>

      <div
        className="absolute inset-0 z-20 pointer-events-none transition-opacity duration-100"
        style={{
          opacity: noOpacity,
          background: `linear-gradient(225deg, rgba(239,68,68,${0.4 * noOpacity}) 0%, transparent 50%)`,
        }}
      >
        <div
          className="absolute top-7 left-5 px-4 py-2.5 rounded-2xl border-[3px] border-[#ef4444] bg-[#ef4444]/10 text-[#f87171] font-black text-2xl tracking-wider -rotate-12 backdrop-blur-sm"
          style={{
            transform: `scale(${0.88 + noOpacity * 0.15})`,
            boxShadow: `0 0 ${32 * noOpacity}px rgba(239,68,68,0.55)`,
          }}
        >
          ✗ NO
        </div>
      </div>

      <div className="relative h-[66%] min-h-[220px] w-full shrink-0">
        <Poster
          title={item.title}
          genre={item.genre}
          imageUrl={item.image_url}
          className="absolute inset-0"
          imgClassName="w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `linear-gradient(180deg, rgba(0,0,0,0.5) 0%, transparent 22%, transparent 52%, #0f0f0f 100%)`,
          }}
        />
        <div
          className="absolute top-0 left-0 right-0 h-1"
          style={{
            background: `linear-gradient(90deg, transparent, #${accent}, transparent)`,
          }}
        />
        <span
          className="chip absolute top-3.5 left-3.5 z-10"
          style={{
            borderColor: `#${accent}88`,
            boxShadow: `0 0 20px #${accent}33`,
          }}
        >
          {item.genre}
        </span>
        <span className="absolute top-3.5 right-3.5 z-10 px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums bg-black/55 text-white border border-white/15 backdrop-blur-md">
          {item.year}
        </span>
      </div>

      <div className="flex-1 flex flex-col justify-center px-5 py-4 min-h-0 bg-gradient-to-b from-[#0f0f0f] to-[#0a0a0a] border-t border-white/[0.04]">
        <h2 className="text-[1.25rem] font-bold text-[#f9fafb] mb-2 line-clamp-2 leading-snug tracking-tight">
          {item.title}
        </h2>
        <p className="text-[13px] text-[#a1a1aa] line-clamp-3 leading-relaxed">
          {item.description}
        </p>
      </div>
    </div>
  );
}
