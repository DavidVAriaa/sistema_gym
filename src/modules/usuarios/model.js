const { getDb } = require('../../database/connection');

// Usually passwords would be hashed. We are doing plain text for MVP simplicity 
// based on the requirements, but typically you'd use bcrypt here.
async function getUserByUsername(username) {
  return new Promise((resolve, reject) => {
    const db = getDb();
    db.get('SELECT * FROM usuarios WHERE usuario = ?', [username], (err, row) => {
      if (err) reject(err);
      resolve(row);
    });
  });
}

module.exports = {
  getUserByUsername
};
