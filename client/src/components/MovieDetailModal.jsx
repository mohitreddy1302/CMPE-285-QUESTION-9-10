import { useEffect } from 'react';
import Poster from './Poster';
import { GENRE_COLORS } from '../utils/poster';

export default function MovieDetailModal({ item, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  if (!item) return null;

  const yesPct =
    item.total > 0 ? Math.round((item.yes_count / item.total) * 100) : 0;
  const noPct = 100 - yesPct;
  const accent = GENRE_COLORS[item.genre] || '333333';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-detail-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        aria-label="Close details"
        onClick={onClose}
      />
      <div className="relative w-full max-w-[430px] max-h-[92dvh] overflow-y-auto scroll-panel rounded-t-2xl sm:rounded-2xl bg-[#0f0f0f] border border-[#2a2a2a] shadow-2xl">
        <div className="relative h-56 sm:h-64 shrink-0">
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
              background:
                'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, transparent 40%, #0f0f0f 100%)',
            }}
          />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/55 border border-white/15 text-[#f9fafb] text-lg backdrop-blur-md"
            aria-label="Close"
          >
            ×
          </button>
          <span
            className="chip absolute bottom-3 left-3"
            style={{ borderColor: `#${accent}88` }}
          >
            {item.genre}
          </span>
        </div>

        <div className="px-5 py-4 space-y-4">
          <div>
            <h2
              id="movie-detail-title"
              className="text-xl font-bold text-[#f9fafb] leading-snug"
            >
              {item.title}
            </h2>
            <p className="text-sm text-[#9ca3af] mt-1">{item.year}</p>
          </div>

          <p className="text-sm text-[#a1a1aa] leading-relaxed">{item.description}</p>

          {item.total > 0 && (
            <div className="panel-card p-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6b7280]">
                Global results
              </p>
              <div className="flex justify-between text-sm font-semibold tabular-nums">
                <span className="text-[#4ade80]">{yesPct}% yes</span>
                <span className="text-[#f87171]">{noPct}% no</span>
              </div>
              <div className="h-2.5 rounded-full overflow-hidden flex bg-[#252525] ring-1 ring-white/[0.04]">
                {yesPct > 0 && (
                  <div className="bg-[#22c55e] h-full" style={{ width: `${yesPct}%` }} />
                )}
                {noPct > 0 && (
                  <div className="bg-[#ef4444] h-full" style={{ width: `${noPct}%` }} />
                )}
              </div>
              <p className="text-xs text-[#6b7280]">
                {item.total} total vote{item.total !== 1 ? 's' : ''} · {item.yes_count} yes ·{' '}
                {item.no_count} no
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
