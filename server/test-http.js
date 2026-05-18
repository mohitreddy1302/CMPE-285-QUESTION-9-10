/**
 * HTTP integration test for Express routes.
 * Run: node server/test-http.js
 * Requires: seeded DB (npm run seed).
 */
const assert = require('assert');
const http = require('http');
const db = require('./db');
const { createApp } = require('./app');

const itemRow = db
  .prepare(
    `
  SELECT i.id FROM items i
  LEFT JOIN votes v ON v.item_id = i.id
  GROUP BY i.id
  HAVING COUNT(v.id) = 0
  LIMIT 1
`
  )
  .get();
const itemId = itemRow?.id || db.prepare('SELECT id FROM items LIMIT 1').get()?.id;
if (!itemId) {
  console.error('No items in DB — run npm run seed first');
  process.exit(1);
}

const sessionId = `http-test-${Date.now()}`;

function request(port, method, path, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers: body
          ? {
              'Content-Type': 'application/json',
              'Content-Length': Buffer.byteLength(payload),
            }
          : {},
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          let json = null;
          try {
            json = data ? JSON.parse(data) : null;
          } catch {
            json = data;
          }
          resolve({ status: res.statusCode, body: json });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function run() {
  const app = createApp({ clientOrigin: '*' });
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;

  try {
    const allItems = await request(port, 'GET', '/items');
    assert.strictEqual(allItems.status, 200);
    assert.ok(Array.isArray(allItems.body));
    assert.ok(allItems.body.length >= 100);

    const badVote = await request(port, 'POST', '/vote', {
      itemId: 'not-real',
      choice: 'maybe',
      sessionId: '',
    });
    assert.strictEqual(badVote.status, 400);

    const voteYes = await request(port, 'POST', '/vote', {
      itemId,
      choice: 'yes',
      sessionId,
    });
    assert.strictEqual(voteYes.status, 200);
    assert.strictEqual(voteYes.body.success, true);

    const voteNo = await request(port, 'POST', '/vote', {
      itemId,
      choice: 'no',
      sessionId,
    });
    assert.strictEqual(voteNo.status, 200);

    const sessionVotes = await request(
      port,
      'GET',
      `/votes?sessionId=${encodeURIComponent(sessionId)}`
    );
    assert.strictEqual(sessionVotes.status, 200);
    assert.strictEqual(sessionVotes.body.length, 1);
    assert.strictEqual(sessionVotes.body[0].choice, 'no');

    const remaining = await request(
      port,
      'GET',
      `/items?sessionId=${encodeURIComponent(sessionId)}`
    );
    assert.strictEqual(remaining.status, 200);
    assert.ok(!remaining.body.some((row) => row.id === itemId));

    const results = await request(port, 'GET', '/results');
    assert.strictEqual(results.status, 200);
    const row = results.body.find((r) => r.id === itemId);
    assert.ok(row);
    assert.strictEqual(row.total, 1);
    assert.strictEqual(row.no_count, 1);

    const cleared = await request(port, 'DELETE', '/session', { sessionId });
    assert.strictEqual(cleared.status, 200);
    assert.ok(cleared.body.deleted >= 1);

    console.log('HTTP integration test passed.');
  } finally {
    db.prepare('DELETE FROM votes WHERE session_id = ?').run(sessionId);
    await new Promise((resolve) => server.close(resolve));
    db.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
