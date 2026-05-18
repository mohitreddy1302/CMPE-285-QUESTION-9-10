/**
 * Fetches TMDB poster URLs for all movies. Requires TMDB_API_KEY in server/.env
 * Run: node server/build-poster-cache.js
 */
const fs = require('fs');
const path = require('path');

try {
  require('dotenv').config({ path: path.join(__dirname, '.env') });
} catch {
  // dotenv optional
}

const TMDB_IDS = require('./tmdb-ids');

const API_KEY = process.env.TMDB_API_KEY;
const CACHE_PATH = path.join(__dirname, 'poster-cache.json');
const BASE = 'https://image.tmdb.org/t/p/w500';

async function fetchPosterUrl(tmdbId) {
  const url = `https://api.themoviedb.org/3/movie/${tmdbId}?api_key=${API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB ${tmdbId}: ${res.status}`);
  const data = await res.json();
  if (!data.poster_path) return null;
  return `${BASE}${data.poster_path}`;
}

async function main() {
  if (!API_KEY) {
    console.error(
      'Set TMDB_API_KEY in server/.env (free at https://www.themoviedb.org/settings/api)'
    );
    process.exit(1);
  }

  const cache = {};
  const entries = Object.entries(TMDB_IDS);
  let ok = 0;

  for (const [slug, tmdbId] of entries) {
    try {
      const imageUrl = await fetchPosterUrl(tmdbId);
      if (imageUrl) {
        cache[slug] = imageUrl;
        ok++;
        process.stdout.write('.');
      } else {
        process.stdout.write('x');
      }
    } catch (err) {
      process.stdout.write('!');
      console.error(`\n${slug}: ${err.message}`);
    }
    await new Promise((r) => setTimeout(r, 260));
  }

  fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2));
  console.log(`\nWrote ${ok}/${entries.length} posters to poster-cache.json`);
}

main();
