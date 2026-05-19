export const GENRE_COLORS = {
  Action: 'e84e1e',
  Comedy: 'f5a623',
  Drama: '4a90d9',
  Horror: '2c2c2c',
  'Sci-Fi': '1a237e',
  Romance: 'e91e8c',
  Thriller: '33691e',
  Animation: 'ff6f00',
};

/** Prefer sharper TMDB sizes for the display context. */
export function enhancePosterUrl(url, size = 'card') {
  if (!url || !url.includes('image.tmdb.org')) return url;
  const target = size === 'list' ? 'w342' : 'w780';
  return url.replace(/\/t\/p\/w\d+\//, `/t/p/${target}/`);
}

export function getPosterUrl(title, genre, width = 400, height = 600) {
  const hex = GENRE_COLORS[genre] || '333333';
  const label = title.length > 28 ? `${title.slice(0, 25)}…` : title;
  const text = encodeURIComponent(label);
  return `https://placehold.co/${width}x${height}/${hex}/ffffff/png?text=${text}&font=montserrat`;
}

export function isUsablePosterUrl(url) {
  if (!url) return false;
  if (url.includes('via.placeholder.com') || url.includes('placehold.co')) {
    return false;
  }
  return (
    url.includes('image.tmdb.org') ||
    url.includes('wikimedia.org') ||
    url.includes('wikipedia.org')
  );
}

export function resolvePosterUrl(item, width = 400, height = 600, size = 'card') {
  const url = item?.image_url || '';
  if (isUsablePosterUrl(url)) return enhancePosterUrl(url, size);
  return getPosterUrl(item.title, item.genre, width, height);
}

export function getInitials(title) {
  const words = title.replace(/[^a-zA-Z0-9\s]/g, '').trim().split(/\s+/);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

export function getGenreGradient(genre) {
  const hex = GENRE_COLORS[genre] || '333333';
  return `linear-gradient(145deg, #${hex} 0%, #${hex}99 45%, #0a0a0a 100%)`;
}
