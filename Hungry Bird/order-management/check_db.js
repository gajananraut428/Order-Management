require('dotenv').config();
const pool = require('./db');

(async () => {
  try {
    console.log('Testing DB connection...');
    const [rows] = await pool.query('SELECT 1 as ok');
    console.log('DB response:', rows);
    await pool.end();
    console.log('DB connection test succeeded.');
  } catch (err) {
    console.error('DB connection test failed:');
    console.error(err);
    process.exit(1);
  }
})();
