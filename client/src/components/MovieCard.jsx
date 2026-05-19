import Poster from './Poster';
import { GENRE_COLORS } from '../utils/poster';

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export default function MovieCard({ item, dragX = 0, isTop = true }) {
  const progress = clamp(Math.abs(dragX) / 100, 0, 1);
  const yesOpacity = dragX > 0 ? progress : 0;
  const noOpacity = dragX < 0 ? progress : 0;
  const accent = GENRE_COLORS[item.genre] || '333333';

  return (
    <article
      className={`movie-card relative w-full h-full flex flex-col overflow-hidden rounded-2xl bg-[#121212] border border-[#2a2a2a] ${
        isTop ? 'movie-card-top' : 'movie-card-behind'
      }`}
    >
      <div className="relative flex-[1.15] min-h-[140px] w-full overflow-hidden bg-[#0a0a0a]">
        <Poster
          title={item.title}
          genre={item.genre}
          imageUrl={item.image_url}
          className="absolute inset-0"
          imgClassName="w-full h-full object-cover object-top"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, transparent 28%, rgba(0,0,0,0.15) 55%, #121212 100%)',
          }}
        />
        <div
          className="absolute top-0 inset-x-0 h-0.5 opacity-90"
          style={{ background: `#${accent}` }}
        />

        <span
          className="chip-solid absolute top-3 left-3 z-10"
          style={{ borderColor: `#${accent}` }}
        >
          {item.genre}
        </span>
        <span className="chip-solid absolute top-3 right-3 z-10 tabular-nums">
          {item.year}
        </span>

        {isTop && (
          <>
            <div
              className="swipe-stamp swipe-stamp-yes"
              style={{ opacity: yesOpacity }}
              aria-hidden
            >
              YES
            </div>
            <div
              className="swipe-stamp swipe-stamp-no"
              style={{ opacity: noOpacity }}
              aria-hidden
            >
              NO
            </div>
          </>
        )}
      </div>

      <div className="flex flex-col justify-center px-4 py-3.5 shrink-0 border-t border-[#2a2a2a] bg-[#121212]">
        <h2 className="text-[1.125rem] font-bold text-white leading-snug line-clamp-2">
          {item.title}
        </h2>
        <p className="mt-1.5 text-[13px] text-[#b4b4b4] line-clamp-2 leading-relaxed">
          {item.description}
        </p>
      </div>
    </article>
  );
}
