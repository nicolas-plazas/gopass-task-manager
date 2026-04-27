/**
 * Runs before any module is imported in tests.
 * Overrides env vars so the app boots against the test database
 * and uses fast bcrypt rounds.
 */
process.env['NODE_ENV'] = 'test';
process.env['DATABASE_URL'] =
  process.env['DATABASE_URL_TEST'] ??
  'postgresql://gopass_user:gopass_password@localhost:5433/gopass_db';
process.env['JWT_SECRET'] = 'test-jwt-secret-minimum-sixteen-ch';
process.env['JWT_REFRESH_SECRET'] = 'test-refresh-secret-minimum-16ch';
process.env['JWT_EXPIRES_IN'] = '1h';
process.env['JWT_REFRESH_EXPIRES_IN'] = '7d';
process.env['CORS_ORIGIN'] = 'http://localhost:5173';
process.env['BCRYPT_ROUNDS'] = '8'; // minimum allowed, faster than default 10
process.env['PORT'] = '4001';
