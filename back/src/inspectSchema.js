import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = await mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.PORT,
});

const [tables] = await pool.query('SHOW TABLES');
console.log('TABLES:');
for (const row of tables) {
  const tableName = Object.values(row)[0];
  console.log('---', tableName);
  const [cols] = await pool.query(`SHOW COLUMNS FROM \`${tableName}\``);
  cols.forEach((col) => console.log(col.Field, col.Type, col.Key, col.Extra));
}

await pool.end();
