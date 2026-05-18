const express = require('express');
const cors = require('cors');
const db = require('./db');

function createApp(options = {}) {
  const app = express();
  const clientOrigin = options.clientOrigin || process.env.CLIENT_ORIGIN || 'http://localhost:5173';

  app.use(
    cors({
      origin: clientOrigin,
    })
  );
  app.use(express.json());

  function parseSessionId(value) {
    return typeof value === 'string' ? value.trim() : '';
  }

  app.get('/votes', (req, res) => {
    const sessionId = parseSessionId(req.query.sessionId);
    if (!sessionId) {
      return res.status(400).json({ error: 'sessionId query parameter is required' });
    }

    const votes = db
      .prepare(
        `
    SELECT
      i.id AS itemId,
      v.choice,
      i.title,
      i.year,
      i.genre,
      i.image_url,
      v.created_at AS votedAt
    FROM votes v
    INNER JOIN items i ON i.id = v.item_id
    WHERE v.session_id = ?
    ORDER BY v.created_at DESC
  `
      )
      .all(sessionId);

    res.json(votes);
  });

  app.get('/items', (req, res) => {
    const sessionId = parseSessionId(req.query.sessionId);

    if (sessionId) {
      const items = db
        .prepare(
          `
      SELECT i.id, i.title, i.description, i.image_url, i.year, i.genre
      FROM items i
      WHERE NOT EXISTS (
        SELECT 1 FROM votes v
        WHERE v.item_id = i.id AND v.session_id = ?
      )
      ORDER BY i.title
    `
        )
        .all(sessionId);
      return res.json(items);
    }

    const items = db
      .prepare(
        'SELECT id, title, description, image_url, year, genre FROM items ORDER BY title'
      )
      .all();
    res.json(items);
  });

  app.post('/vote', (req, res) => {
    const { itemId, choice, sessionId } = req.body || {};

    if (choice !== 'yes' && choice !== 'no') {
      return res.status(400).json({ error: 'choice must be "yes" or "no"' });
    }

    if (typeof sessionId !== 'string' || sessionId.trim() === '') {
      return res.status(400).json({ error: 'sessionId must be a non-empty string' });
    }

    if (!itemId || typeof itemId !== 'string') {
      return res.status(400).json({ error: 'itemId is required' });
    }

    const item = db.prepare('SELECT id FROM items WHERE id = ?').get(itemId);
    if (!item) {
      return res.status(400).json({ error: 'itemId does not exist' });
    }

    db.prepare(
      `
    INSERT INTO votes (item_id, session_id, choice)
    VALUES (?, ?, ?)
    ON CONFLICT(item_id, session_id) DO UPDATE SET
      choice = excluded.choice,
      created_at = CURRENT_TIMESTAMP
  `
    ).run(itemId, sessionId.trim(), choice);

    res.json({ success: true });
  });

  app.delete('/session', (req, res) => {
    const sessionId = parseSessionId(req.body?.sessionId);

    if (!sessionId) {
      return res.status(400).json({ error: 'sessionId must be a non-empty string' });
    }

    const result = db.prepare('DELETE FROM votes WHERE session_id = ?').run(sessionId);

    res.json({ success: true, deleted: result.changes });
  });

  app.get('/results', (req, res) => {
    const results = db
      .prepare(
        `
    SELECT
      i.id,
      i.title,
      i.image_url,
      i.description,
      i.year,
      i.genre,
      COALESCE(SUM(CASE WHEN v.choice = 'yes' THEN 1 ELSE 0 END), 0) AS yes_count,
      COALESCE(SUM(CASE WHEN v.choice = 'no' THEN 1 ELSE 0 END), 0) AS no_count,
      COALESCE(COUNT(v.id), 0) AS total
    FROM items i
    LEFT JOIN votes v ON v.item_id = i.id
    GROUP BY i.id
    ORDER BY yes_count DESC
  `
      )
      .all();
    res.json(results);
  });

  return app;
}

module.exports = { createApp };
