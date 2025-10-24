import { PrismaClient } from '@prisma/client';
import { beforeAll, afterEach, afterAll, beforeEach } from '@jest/globals';

// Global test setup
let prisma: PrismaClient;

// Setup before all tests in a file
beforeAll(async () => {
  console.log('🔧 Setting up test file...');
  
  // Initialize Prisma client for testing
  prisma = new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/test'
      }
    }
  });
  
  // Connect to test database
  await prisma.$connect();
  
  console.log('✅ Test file setup complete');
});

// Setup before each test
beforeEach(async () => {
  // Reset any mocks
  jest.clearAllMocks();
  
  // Set test environment
  process.env.NODE_ENV = 'test';
  process.env.LOG_LEVEL = 'error';
});

// Cleanup after each test
afterEach(async () => {
  // Clean test data after each test
  await cleanupTestData();
  
  // Reset environment variables
  delete process.env.TEST_USER_ID;
  delete process.env.TEST_AUTH_TOKEN;
});

// Cleanup after all tests in a file
afterAll(async () => {
  console.log('🧹 Cleaning up test file...');
  
  // Disconnect from database
  if (prisma) {
    await prisma.$disconnect();
  }
  
  console.log('✅ Test file cleanup complete');
});

// Clean test data function
async function cleanupTestData() {
  try {
    // Clean up test data in reverse order of dependencies
    await prisma?.order?.deleteMany({
      where: {
        // Add conditions to identify test data
        OR: [
          { email: { contains: 'test' } },
          { email: { contains: '@test.com' } }
        ]
      }
    });
    
    await prisma?.user?.deleteMany({
      where: {
        OR: [
          { email: { contains: 'test' } },
          { email: { contains: '@test.com' } }
        ]
      }
    });
    
    await prisma?.auth?.deleteMany({
      where: {
        OR: [
          { email: { contains: 'test' } },
          { email: { contains: '@test.com' } }
        ]
      }
    });
    
  } catch (error) {
    // Don't throw error to avoid masking test failures
    console.log('⚠️  Failed to cleanup test data:', error);
  }
}

// Export Prisma client for use in tests
export { prisma };

// Export cleanup function
export { cleanupTestData };
