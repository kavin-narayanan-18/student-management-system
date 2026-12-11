/**
 * Entry point: verify the database is reachable, then start listening.
 * Hosting platforms (Render, Railway) inject PORT automatically.
 */
require('dotenv').config();
const app = require('./src/app');
const { pool, checkConnection } = require('./src/config/db');

const PORT = Number(process.env.PORT) || 5000;
let server;

async function start() {
  try {
    await checkConnection();
    console.log('MySQL connection established');
  } catch (err) {
    console.error('Could not connect to MySQL:', err.message);
    process.exit(1);
  }

  server = app.listen(PORT, () => console.log(`API listening on port ${PORT}`));
}

/** Stop accepting requests, release DB connections, then exit. */
async function shutdown(signal) {
  console.log(`${signal} received - shutting down`);
  if (server) server.close();
  await pool.end();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start();
