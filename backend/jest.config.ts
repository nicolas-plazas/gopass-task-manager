import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  rootDir: '.',
  // Must run before any module import to override DATABASE_URL
  setupFiles: ['./tests/setup.ts'],
  testMatch: ['<rootDir>/tests/**/*.spec.ts', '<rootDir>/tests/**/*.test.ts'],
  moduleNameMapper: {
    '^@domain/(.*)$': '<rootDir>/src/domain/$1',
    '^@infrastructure/(.*)$': '<rootDir>/src/infrastructure/$1',
    '^@interfaces/(.*)$': '<rootDir>/src/interfaces/$1',
  },
  collectCoverageFrom: [
    'src/domain/use-cases/**/*.ts',
    'src/interfaces/http/**/*.ts',
    '!src/**/*.d.ts',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  clearMocks: true,
  verbose: true,
  // Integration tests can be slow — allow 30 s per test
  testTimeout: 30_000,
  // Run all test files sequentially so beforeEach DB cleanups don't collide
  maxWorkers: 1,
};

export default config;
