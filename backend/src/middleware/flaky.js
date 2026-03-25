const config = require('../config');

/**
 * Middleware that simulates real-world flakiness:
 * - Random response delays (0–2s)
 * - Occasional 500 errors (~10% of requests)
 *
 * Controlled via environment variables so tests can disable it.
 */
function flakyMiddleware(req, res, next) {
  if (!config.FLAKY_ENABLED) {
    return next();
  }

  const delay = Math.random() * config.FLAKY_DELAY_MAX_MS;

  setTimeout(() => {
    if (Math.random() < config.FLAKY_FAILURE_RATE) {
      return res.status(500).json({
        error: 'Internal server error',
        message: 'Simulated transient failure — please retry',
        retryable: true,
      });
    }
    next();
  }, delay);
}

module.exports = { flakyMiddleware };
