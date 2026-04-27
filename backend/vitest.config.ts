import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./tests/setup.ts'],
    env: {
      DATABASE_URL_TEST:
        'postgresql://gopass_user:gopass_password@localhost:5433/gopass_db',
    },
    testTimeout: 30000,
    hookTimeout: 30000,
    // Run test files sequentially to avoid DB conflicts between suites
    fileParallelism: false,
  },
});
