module.exports = {
  PORT: process.env.PORT || 3001,
  JWT_SECRET: process.env.JWT_SECRET || 'numeo-qa-challenge-secret-key',
  TOKEN_EXPIRY: '1h',

  // Flakiness simulation settings
  FLAKY_ENABLED: process.env.FLAKY_ENABLED !== 'false',
  FLAKY_DELAY_MAX_MS: parseInt(process.env.FLAKY_DELAY_MAX_MS || '2000', 10),
  FLAKY_FAILURE_RATE: parseFloat(process.env.FLAKY_FAILURE_RATE || '0.1'),
};
