import { useMemo, useState } from 'react';
import {
  getGenreGradient,
  getInitials,
  resolvePosterUrl,
} from '../utils/poster';

export default function Poster({
  title,
  genre,
  imageUrl,
  className = '',
  imgClassName = 'w-full h-full object-cover',
  size = 'card',
}) {
  const [failed, setFailed] = useState(false);
  const item = useMemo(
    () => ({ title, genre, image_url: imageUrl }),
    [title, genre, imageUrl]
  );

  const dimensions =
    size === 'thumb'
      ? { w: 120, h: 160 }
      : size === 'list'
        ? { w: 120, h: 180 }
        : { w: 780, h: 1170 };

  const src = resolvePosterUrl(
    item,
    dimensions.w,
    dimensions.h,
    size === 'list' ? 'list' : 'card'
  );
  const initials = getInitials(title);
  const gradient = getGenreGradient(genre);

  if (failed) {
    return (
      <div
        className={`poster-frame flex flex-col items-center justify-center overflow-hidden ${className}`}
        style={{ background: gradient }}
        aria-hidden
      >
        <span className="text-3xl font-black text-white/95 tracking-tight">
          {initials}
        </span>
        <span className="mt-2 text-[10px] uppercase tracking-widest text-white/60 font-semibold">
          {genre}
        </span>
      </div>
    );
  }

  return (
    <div className={`poster-frame ${className}`}>
      <img
        src={src}
        alt={title}
        className={`poster-img ${imgClassName}`}
        loading={size === 'card' ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    </div>
  );
}
