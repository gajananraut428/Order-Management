const mysql = require('mysql2/promise');
const fs = require('fs').promises;

async function initDatabase() {
  let connection;
  try {
    // Connect without specifying database
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });

    // Read the SQL file
    const sql = await fs.readFile('./db_init.sql', 'utf8');

    // Execute the SQL
    await connection.execute(sql);

    console.log('Database and tables created successfully.');
  } catch (error) {
    console.error('Error initializing database:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initDatabase();
