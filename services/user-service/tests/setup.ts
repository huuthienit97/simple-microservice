// Test setup file
import { jest } from '@jest/globals';

// Global test setup
beforeAll(() => {
  // Setup global test environment
  process.env.NODE_ENV = 'test';
  process.env.PORT = '6001';
  process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/user-service-test';
});

afterAll(() => {
  // Cleanup global test environment
  jest.clearAllMocks();
});

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};
