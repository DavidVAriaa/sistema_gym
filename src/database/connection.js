const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const { app } = require('electron');

// Get the user data directory for the electron app to store the DB
// When running in dev mode without electron app context, use project root
const userDataPath = app ? app.getPath('userData') : path.join(__dirname, '../../');
const dbPath = path.join(userDataPath, 'sistemagym.sqlite');

let db = null;

function connect() {
  if (db) return db;

  console.log('Connecting to database at:', dbPath);
  
  db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('Error connecting to SQLite database:', err.message);
    } else {
      console.log('Connected to the SQLite database.');
      // Enable foreign keys
      db.run('PRAGMA foreign_keys = ON;');
    }
  });

  return db;
}

function getDb() {
  if (!db) {
    return connect();
  }
  return db;
}

function close() {
  if (db) {
    db.close((err) => {
      if (err) {
        console.error('Error closing database', err.message);
      } else {
        console.log('Database connection closed.');
        db = null;
      }
    });
  }
}

module.exports = {
  connect,
  getDb,
  close,
  dbPath
};
