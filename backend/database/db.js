const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'dripprints',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  max: 100, // Increased for handling many parallel uploads
  idleTimeoutMillis: 3600000, // 60 minutes - keep connections alive during long uploads
  connectionTimeoutMillis: 30000, // 30 seconds to acquire connection
});

// Test connection
pool.on('connect', () => {
  console.log('✅ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('❌ Unexpected database error:', err);
  process.exit(-1);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};

