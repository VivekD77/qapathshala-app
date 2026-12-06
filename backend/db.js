const mysql = require('mysql2/promise');

const host = (process.env.DB_HOST || '').trim();
const useSsl =
  String(process.env.DB_SSL || '').trim().toLowerCase() === 'true' ||
  host.includes('tidbcloud.com');

module.exports = mysql.createPool({
  host,
  port: Number(String(process.env.DB_PORT || '').trim()) || 3306,
  user: (process.env.DB_USER || '').trim(),
  password: process.env.DB_PASSWORD,
  database: (process.env.DB_NAME || '').trim(),
  ssl: useSsl ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
  waitForConnections: true,
  connectionLimit: 5
});
