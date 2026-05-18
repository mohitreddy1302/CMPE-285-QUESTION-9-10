const db = require('./db');

const result = db.prepare('DELETE FROM votes').run();
console.log(`Cleared ${result.changes} vote(s). Everyone starts fresh.`);
db.close();
