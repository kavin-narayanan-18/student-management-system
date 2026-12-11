/**
 * Express application (no network listener here, so it is easy to test).
 * server.js is responsible for connecting to MySQL and calling app.listen().
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const { pool } = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// ----- CORS: allow only the configured frontend origin(s) -----
const rawOrigins = process.env.CORS_ORIGIN || '*';
const allowedOrigins = rawOrigins === '*' ? '*' : rawOrigins.split(',').map((o) => o.trim().replace(/\/$/, ''));
app.use(cors({ origin: allowedOrigins }));

app.use(express.json({ limit: '100kb' }));

// ----- Health check: confirms the API is up AND the database answers -----
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ success: true, status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ success: false, status: 'error', database: 'disconnected' });
  }
});

app.use('/api/students', studentRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
