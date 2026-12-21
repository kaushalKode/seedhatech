import { createPool } from 'mysql2/promise';

const pool = createPool(process.env.DATABASE_URL);

// Test the connection
pool.query('SELECT 1')
  .then(() => console.log('Connected to MySQL'))
  .catch(err => console.error('Connection error:', err));

export default pool;