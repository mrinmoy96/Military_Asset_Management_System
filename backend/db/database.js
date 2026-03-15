const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'mams.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error('DB connection error:', err);
    else console.log('Connected to SQLite database');
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

module.exports = db;