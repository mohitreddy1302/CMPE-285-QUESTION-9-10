const fs = require('fs');
const path = require('path');
const TMDB_IDS = require('../tmdb-ids');
const WIKI_OVERRIDES = require('../poster-overrides');
const POSTER_TMDB = require('../poster-tmdb-urls');
const POSTER_URLS = require('../poster-urls');

const CACHE_PATH = path.join(__dirname, '../poster-cache.json');
const TMDB_BASE = 'https://image.tmdb.org/t/p/w500';
const WIKI_UA = 'MovieMatchup/1.0 (educational; contact: local-dev)';

const GENRE_COLORS = {
  Action: 'e84e1e',
  Comedy: 'f5a623',
  Drama: '4a90d9',
  Horror: '2c2c2c',
  'Sci-Fi': '1a237e',
  Romance: 'e91e8c',
  Thriller: '33691e',
  Animation: 'ff6f00',
};

let memoryCache = null;

function loadCache() {
  if (memoryCache) return memoryCache;
  try {
    memoryCache = JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
  } catch {
    memoryCache = {};
  }
  return memoryCache;
}

function saveCache(cache) {
  memoryCache = cache;
  fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2));
}

function placeholderUrl(title, genre) {
  const hex = GENRE_COLORS[genre] || '333333';
  const label = title.length > 28 ? `${title.slice(0, 25)}…` : title;
  return `https://placehold.co/400x600/${hex}/ffffff/png?text=${encodeURIComponent(label)}&font=montserrat`;
}

function isRealPoster(url) {
  return (
    url &&
    (url.includes('image.tmdb.org') || url.includes('wikimedia.org')) &&
    !url.includes('placehold.co')
  );
}

function wikiVariants(title, year) {
  const base = title.replace(/ /g, '_');
  return [
    base,
    `${base}_(${year}_film)`,
    `${base}_(film)`,
    `${base}_(${year}_movie)`,
  ];
}

async function fetchWikiSummary(pageTitle) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(pageTitle)}`;
  const res = await fetch(url, { headers: { 'User-Agent': WIKI_UA } });
  if (!res.ok) return null;
  const data = await res.json();
  const src = data.thumbnail?.source;
  if (!src) return null;
  return src.replace(/\/(\d+)px-/, '/500px-');
}

async function fetchFromWikipedia(title, year, slug) {
  if (slug && WIKI_OVERRIDES[slug]) {
    const override = await fetchWikiSummary(WIKI_OVERRIDES[slug]);
    if (override) return override;
  }

  for (const variant of wikiVariants(title, year)) {
    const poster = await fetchWikiSummary(variant);
    if (poster) return poster;
  }

  const searchUrl =
    `https://en.wikipedia.org/w/api.php?action=query&generator=search` +
    `&gsrsearch=${encodeURIComponent(`${title} ${year} film`)}` +
    `&gsrlimit=3&prop=pageimages&piprop=thumbnail&pithumbsize=500&format=json`;

  const res = await fetch(searchUrl, { headers: { 'User-Agent': WIKI_UA } });
  if (!res.ok) return null;
  const data = await res.json();
  const pages = data.query?.pages;
  if (!pages) return null;
  for (const page of Object.values(pages)) {
    const src = page.thumbnail?.source;
    if (src) return src.replace(/\/(\d+)px-/, '/500px-');
  }
  return null;
}

async function fetchFromTmdbId(tmdbId, apiKey) {
  const url = `https://api.themoviedb.org/3/movie/${tmdbId}?api_key=${apiKey}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json();
  if (!data.poster_path) return null;
  return `${TMDB_BASE}${data.poster_path}`;
}

async function fetchFromTmdbSearch(title, year, apiKey) {
  const url =
    `https://api.themoviedb.org/3/search/movie?api_key=${apiKey}` +
    `&query=${encodeURIComponent(title)}&year=${year}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json();
  const hit = data.results?.[0];
  if (!hit?.poster_path) return null;
  return `${TMDB_BASE}${hit.poster_path}`;
}

async function resolvePosterUrl({ slug, title, genre, year }, options = {}) {
  if (POSTER_TMDB[slug]) return POSTER_TMDB[slug];
  if (POSTER_URLS[slug]) return POSTER_URLS[slug];

  const cache = loadCache();
  if (isRealPoster(cache[slug])) return cache[slug];

  const apiKey = options.tmdbApiKey || process.env.TMDB_API_KEY;
  const tmdbId = TMDB_IDS[slug];

  if (apiKey) {
    const byId = tmdbId ? await fetchFromTmdbId(tmdbId, apiKey) : null;
    const tmdb = byId || (await fetchFromTmdbSearch(title, year, apiKey));
    if (tmdb) {
      cache[slug] = tmdb;
      saveCache(cache);
      return tmdb;
    }
  }

  const wiki = await fetchFromWikipedia(title, year, slug);
  if (wiki) {
    cache[slug] = wiki;
    saveCache(cache);
    return wiki;
  }

  return placeholderUrl(title, genre);
}

module.exports = {
  resolvePosterUrl,
  loadCache,
  placeholderUrl,
  isRealPoster,
};
