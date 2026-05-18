/**
 * SQLite persistence smoke test (no HTTP).
 * Run: node server/test-api.js
 * Requires: seeded DB (npm run seed).
 */
const assert = require('assert');
const db = require('./db');

const sessionId = `test-${Date.now()}`;
const itemId = db.prepare('SELECT id FROM items LIMIT 1').get()?.id;

if (!itemId) {
  console.error('No items in DB — run npm run seed first');
  process.exit(1);
}

const insertVote = db.prepare(
  `INSERT INTO votes (item_id, session_id, choice) VALUES (?, ?, ?)
   ON CONFLICT(item_id, session_id) DO UPDATE SET choice = excluded.choice`
);

insertVote.run(itemId, sessionId, 'yes');

const votes = db
  .prepare(
    `SELECT i.id AS itemId, v.choice FROM votes v
     INNER JOIN items i ON i.id = v.item_id
     WHERE v.session_id = ?`
  )
  .all(sessionId);

assert.strictEqual(votes.length, 1);
assert.strictEqual(votes[0].itemId, itemId);
assert.strictEqual(votes[0].choice, 'yes');

insertVote.run(itemId, sessionId, 'no');
const updated = db
  .prepare('SELECT choice FROM votes WHERE item_id = ? AND session_id = ?')
  .get(itemId, sessionId);
assert.strictEqual(updated.choice, 'no');

db.prepare('DELETE FROM votes WHERE session_id = ?').run(sessionId);

console.log('SQLite persistence smoke test passed.');
db.close();
