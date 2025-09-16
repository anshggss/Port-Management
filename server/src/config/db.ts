import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

export const pool = new Pool({
  user: process.env.DB_USER || 'admin55',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'port_management',
  password: process.env.DB_PASSWORD || 'portmanagement123',
  port: parseInt(process.env.DB_PORT || '5432'),
});

// Test the database connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Error connecting to the database:', err);
  } else {
    console.log('Successfully connected to the database');
  }
});