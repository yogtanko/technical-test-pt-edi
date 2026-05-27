const { Pool } = require('pg');
require('dotenv').config();

let pool = null;

if (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('[YOUR-PASSWORD]')) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false // Required for secure Supabase connections
    }
  });
  console.log('PostgreSQL Pool initialized.');
} else {
  console.warn('WARNING: DATABASE_URL is not set or still contains placeholders. Database connectivity will not work.');
}

module.exports = pool;
