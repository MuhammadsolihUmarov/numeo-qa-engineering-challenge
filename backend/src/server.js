const express = require('express');
const cors = require('cors');
const config = require('./config');
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const store = require('./store');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const log = {
      timestamp: new Date().toISOString(),
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      duration_ms: duration,
    };
    console.log(JSON.stringify(log));
  });
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Reset endpoint (for testing only)
app.post('/api/test/reset', (req, res) => {
  store.reset();
  res.json({ message: 'Store reset successfully' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err, req, res, _next) => {
  console.error(JSON.stringify({
    timestamp: new Date().toISOString(),
    error: err.message,
    stack: err.stack,
  }));
  res.status(500).json({ error: 'Internal server error' });
});

const server = app.listen(config.PORT, () => {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    message: `Server started on port ${config.PORT}`,
    flaky: config.FLAKY_ENABLED,
  }));
});

module.exports = { app, server };
