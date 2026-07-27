
const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  
  console.warn(
    '[db] DATABASE_URL is not set. Login, API keys, and profiles will not work until it is configured.'
  );
}

const isLocalDb = /localhost|127\.0\.0\.1/.test(connectionString || '');

const pool = connectionString
  ? new Pool({
      connectionString,
      ssl:
        isLocalDb || process.env.PGSSL === 'disable'
          ? false
          : { rejectUnauthorized: false },
    })
  : null;

async function query(text, params) {
  if (!pool) {
    throw new Error('DATABASE_URL is not configured');
  }
  return pool.query(text, params);
}

module.exports = { pool, query };
