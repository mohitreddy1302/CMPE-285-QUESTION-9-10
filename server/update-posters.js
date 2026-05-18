/**
 * Updates image_url for all movies from poster-tmdb-urls (does not clear votes).
 * Run: node server/update-posters.js
 */
const db = require('./db');
const POSTER_TMDB = require('./poster-tmdb-urls');
const { isRealPoster } = require('./lib/resolve-poster');

const update = db.prepare('UPDATE items SET image_url = ? WHERE id = ?');
const rows = db.prepare('SELECT id, title, image_url FROM items').all();

let updated = 0;
for (const row of rows) {
  const url = POSTER_TMDB[row.id];
  if (!url || !isRealPoster(url)) {
    console.warn(`Missing TMDB poster: ${row.id} (${row.title})`);
    continue;
  }
  if (row.image_url !== url) {
    update.run(url, row.id);
    updated++;
  }
}

console.log(`Updated ${updated}/${rows.length} poster URLs.`);
db.close();
