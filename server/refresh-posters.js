/**
 * Re-fetch posters for movies still using placeholders (does not clear votes).
 */
const db = require('./db');
const { resolvePosterUrl, isRealPoster } = require('./lib/resolve-poster');

async function main() {
  const rows = db
    .prepare(
      `SELECT id, title, year, genre, image_url FROM items
       WHERE image_url LIKE '%placehold.co%' OR image_url LIKE '%via.placeholder%'`
    )
    .all();

  console.log(`Refreshing ${rows.length} placeholder posters…`);

  const update = db.prepare(
    'UPDATE items SET image_url = ? WHERE id = ?'
  );

  let fixed = 0;
  for (const row of rows) {
    const url = await resolvePosterUrl(
      { slug: row.id, title: row.title, genre: row.genre, year: row.year },
      { tmdbApiKey: process.env.TMDB_API_KEY }
    );
    update.run(url, row.id);
    if (isRealPoster(url)) {
      fixed++;
      console.log(`✓ ${row.title}`);
    } else {
      console.log(`· ${row.title} (still placeholder)`);
    }
    await new Promise((r) => setTimeout(r, 200));
  }

  console.log(`\nUpdated ${fixed}/${rows.length} to real posters.`);
  db.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
